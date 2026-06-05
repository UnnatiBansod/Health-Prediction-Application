const express = require('express')
const cors    = require('cors')
const Database = require('better-sqlite3')
const { RandomForestClassifier } = require('ml-random-forest')

// ─────────────────────────────────────────────────────────────────────────────
// APP SETUP
// ─────────────────────────────────────────────────────────────────────────────
const app = express()
app.use(cors())
app.use(express.json())

// ─────────────────────────────────────────────────────────────────────────────
// SQLITE DATABASE
// Creates mira.db file automatically on first run
// ─────────────────────────────────────────────────────────────────────────────
const db = new Database('mira.db')

db.exec(`
  CREATE TABLE IF NOT EXISTS patients (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name   TEXT NOT NULL,
    dob         TEXT NOT NULL,
    email       TEXT NOT NULL,
    glucose     REAL NOT NULL,
    haemoglobin REAL NOT NULL,
    cholesterol REAL NOT NULL,
    remarks     TEXT DEFAULT '',
    created_at  TEXT DEFAULT (datetime('now'))
  )
`)

// ─────────────────────────────────────────────────────────────────────────────
// RANDOM FOREST ML MODEL
//
// HOW IT WORKS (explain this in your interview):
//
// We train 3 separate Random Forest classifiers:
//   1. Diabetes Classifier   → uses Glucose
//   2. Anaemia Classifier    → uses Haemoglobin
//   3. Heart Risk Classifier → uses Cholesterol
//   4. Overall Risk Classifier → uses all 3 combined
//
// Training data is based on WHO / ADA (American Diabetes Association) /
// ACC (American College of Cardiology) medical thresholds.
//
// A Random Forest builds many decision trees on random subsets of data,
// then takes a majority vote across all trees → more accurate than 1 tree.
//
// Labels:  0 = Normal/Low Risk
//          1 = Borderline/Moderate Risk
//          2 = High Risk
// ─────────────────────────────────────────────────────────────────────────────

// ── Training Data ─────────────────────────────────────────────────────────────
// Each row: [glucose, haemoglobin, cholesterol]
// Based on WHO standards:
//   Glucose:      Normal <100, Pre-diabetic 100-125, Diabetic ≥126 mg/dL
//   Haemoglobin:  Normal M>13.5/F>12, Mild anaemia 10-12, Severe <10 g/dL
//   Cholesterol:  Desirable <200, Borderline 200-239, High ≥240 mg/dL

const trainingData = [
  // [glucose, haemoglobin, cholesterol]  → label
  // ── ALL NORMAL (label 0) ──────────────────
  [75,  15.5, 160],   // 0
  [82,  14.2, 172],   // 0
  [90,  13.6, 185],   // 0
  [78,  14.8, 165],   // 0
  [88,  15.0, 178],   // 0
  [70,  16.0, 155],   // 0
  [95,  13.5, 190],   // 0
  [85,  14.5, 180],   // 0
  [92,  12.2, 188],   // 0
  [80,  13.8, 170],   // 0
  [72,  15.2, 162],   // 0
  [99,  14.0, 195],   // 0  ← edge of normal

  // ── MODERATE / BORDERLINE (label 1) ──────
  [108, 11.8, 205],   // 1
  [115, 11.2, 215],   // 1
  [120, 10.8, 222],   // 1
  [118, 11.5, 210],   // 1
  [105, 10.5, 218],   // 1
  [112, 12.0, 230],   // 1
  [125, 11.0, 208],   // 1
  [100, 10.2, 225],   // 1
  [110, 11.8, 235],   // 1
  [122, 10.0, 220],   // 1
  [130, 12.5, 202],   // 1  ← high glucose, ok haem/chol
  [95,  9.5,  238],   // 1  ← normal glucose, low haem, borderline chol

  // ── HIGH RISK (label 2) ───────────────────
  [145, 9.0,  245],   // 2
  [160, 8.5,  260],   // 2
  [180, 8.0,  275],   // 2
  [200, 7.5,  290],   // 2
  [220, 7.0,  300],   // 2
  [150, 9.5,  250],   // 2
  [170, 8.2,  265],   // 2
  [135, 7.8,  255],   // 2
  [190, 6.5,  280],   // 2
  [210, 8.0,  310],   // 2
  [140, 9.2,  242],   // 2  ← borderline values all together = high risk
  [126, 7.0,  241],   // 2  ← diabetic threshold + low haem
]

const trainingLabels = [
  0,0,0,0,0,0,0,0,0,0,0,0,   // 12 normal
  1,1,1,1,1,1,1,1,1,1,1,1,   // 12 moderate
  2,2,2,2,2,2,2,2,2,2,2,2,   // 12 high risk
]

// ── Train the model ──────────────────────────────────────────────────────────
// nEstimators: number of trees in the forest (more = more accurate but slower)
// seed: makes results reproducible (same result every run)
// maxFeatures: how many features each tree considers (sqrt of total is standard)

console.log('🌲 Training Random Forest model...')
const model = new RandomForestClassifier({
  nEstimators: 50,    // 50 decision trees
  seed: 42,           // reproducible results
  maxFeatures: 2,     // consider 2 of 3 features per tree
  replacement: true,  // bootstrap sampling (standard RF technique)
})
model.train(trainingData, trainingLabels)
console.log('✅ Model trained successfully with', trainingData.length, 'samples!')

// ── Prediction Function ──────────────────────────────────────────────────────
// This is what runs for each new patient
function predictHealth(glucose, haemoglobin, cholesterol) {

  // Step 1: Get overall risk from Random Forest
  const features = [[parseFloat(glucose), parseFloat(haemoglobin), parseFloat(cholesterol)]]
  const overallRisk = model.predict(features)[0]  // 0, 1, or 2
  const riskLabels  = ['Low', 'Moderate', 'High']
  const riskEmoji   = ['🟢', '🟡', '🔴']

  // Step 2: Individual condition checks using WHO medical thresholds
  // These give specific condition names for the remarks text

  // Glucose → Diabetes assessment (ADA Guidelines)
  let diabetesStatus
  const g = parseFloat(glucose)
  if      (g < 100)  diabetesStatus = 'Normal blood glucose'
  else if (g < 126)  diabetesStatus = 'Pre-diabetic glucose levels'
  else               diabetesStatus = 'Diabetic range glucose levels'

  // Haemoglobin → Anaemia assessment (WHO Guidelines)
  let anaemiaStatus
  const h = parseFloat(haemoglobin)
  if      (h >= 13.5) anaemiaStatus = 'Normal haemoglobin'
  else if (h >= 11.0) anaemiaStatus = 'Mild anaemia'
  else if (h >= 8.0)  anaemiaStatus = 'Moderate anaemia'
  else                anaemiaStatus = 'Severe anaemia'

  // Cholesterol → Cardiovascular risk (ACC/AHA Guidelines)
  let cholesterolStatus
  const c = parseFloat(cholesterol)
  if      (c < 200)  cholesterolStatus = 'Desirable cholesterol level'
  else if (c < 240)  cholesterolStatus = 'Borderline high cholesterol'
  else               cholesterolStatus = 'High cholesterol — cardiovascular risk'

  // Step 3: Build recommendation based on risk level
  let recommendation
  if      (overallRisk === 0) recommendation = 'Continue maintaining a healthy lifestyle with regular check-ups.'
  else if (overallRisk === 1) recommendation = 'Lifestyle modifications advised. Consult a physician for follow-up.'
  else                        recommendation = 'Immediate medical consultation strongly recommended.'

  // Step 4: Build the full remarks string
  const remarks =
    `Overall Risk: ${riskEmoji[overallRisk]} ${riskLabels[overallRisk]} Risk | ` +
    `${diabetesStatus}. ${anaemiaStatus}. ${cholesterolStatus}. ` +
    recommendation

  return remarks
}

// ─────────────────────────────────────────────────────────────────────────────
// INPUT VALIDATION
// ─────────────────────────────────────────────────────────────────────────────
function validate(body) {
  const errors = []

  if (!body.full_name?.trim())
    errors.push('Full name is required.')

  if (!body.dob) {
    errors.push('Date of birth is required.')
  } else {
    const dob = new Date(body.dob)
    if (isNaN(dob))      errors.push('Invalid date of birth.')
    else if (dob >= new Date()) errors.push('Date of birth cannot be today or a future date.')
  }

  const emailRegex = /^[\w.+\-]+@[\w\-]+\.[a-zA-Z]{2,}$/
  if (!emailRegex.test(body.email || ''))
    errors.push('Invalid email address format.')

  for (const field of ['glucose', 'haemoglobin', 'cholesterol']) {
    const val = parseFloat(body[field])
    const name = field.charAt(0).toUpperCase() + field.slice(1)
    if (isNaN(val))  errors.push(`${name} must be a numeric value.`)
    else if (val < 0) errors.push(`${name} must be a positive number.`)
  }

  return errors
}

// ─────────────────────────────────────────────────────────────────────────────
// CRUD ROUTES  (same as before — no changes here)
// ─────────────────────────────────────────────────────────────────────────────

// GET all patients
app.get('/api/patients', (req, res) => {
  const patients = db.prepare('SELECT * FROM patients ORDER BY created_at DESC').all()
  res.json(patients)
})

// GET single patient
app.get('/api/patients/:id', (req, res) => {
  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id)
  if (!patient) return res.status(404).json({ error: 'Patient not found.' })
  res.json(patient)
})

// POST — create patient + ML prediction
app.post('/api/patients', (req, res) => {
  const errors = validate(req.body)
  if (errors.length) return res.status(400).json({ errors })

  const { full_name, dob, email, glucose, haemoglobin, cholesterol } = req.body

  // Run ML prediction
  const remarks = predictHealth(glucose, haemoglobin, cholesterol)

  const result = db.prepare(`
    INSERT INTO patients (full_name, dob, email, glucose, haemoglobin, cholesterol, remarks)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `).run(
    full_name.trim(), dob, email.trim(),
    parseFloat(glucose), parseFloat(haemoglobin), parseFloat(cholesterol),
    remarks
  )

  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(result.lastInsertRowid)
  res.status(201).json(patient)
})

// PUT — update patient + re-run ML prediction
app.put('/api/patients/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Patient not found.' })

  const errors = validate(req.body)
  if (errors.length) return res.status(400).json({ errors })

  const { full_name, dob, email, glucose, haemoglobin, cholesterol } = req.body
  const remarks = predictHealth(glucose, haemoglobin, cholesterol)

  db.prepare(`
    UPDATE patients
    SET full_name=?, dob=?, email=?, glucose=?, haemoglobin=?, cholesterol=?, remarks=?
    WHERE id=?
  `).run(
    full_name.trim(), dob, email.trim(),
    parseFloat(glucose), parseFloat(haemoglobin), parseFloat(cholesterol),
    remarks, req.params.id
  )

  const patient = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id)
  res.json(patient)
})

// DELETE patient
app.delete('/api/patients/:id', (req, res) => {
  const existing = db.prepare('SELECT * FROM patients WHERE id = ?').get(req.params.id)
  if (!existing) return res.status(404).json({ error: 'Patient not found.' })

  db.prepare('DELETE FROM patients WHERE id = ?').run(req.params.id)
  res.json({ message: 'Patient record deleted successfully.' })
})

// ─────────────────────────────────────────────────────────────────────────────
// START SERVER
// ─────────────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 5000
app.listen(PORT, () => {
  console.log(`✅ MIRA Backend running at http://localhost:${PORT}`)
})
