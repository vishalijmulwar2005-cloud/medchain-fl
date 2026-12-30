// Disease registry. The federated framework is disease-independent:
// each entry here becomes its own federated model with its own rounds, ledger blocks and predictor.

// Consortium-agreed normalisation constants (mean, standard deviation) for every measurement.
export const NORM = {
  age: [50, 15],
  sex: [0.5, 0.5],
  bmi: [27, 5],
  systolicBP: [130, 20],
  cholesterol: [200, 40],
  glucose: [110, 30],
  insulin: [14, 8],
  smoker: [0.3, 0.46],
  familyHistory: [0.3, 0.46],
  hypertension: [0.35, 0.48],
  heartDisease: [0.33, 0.47],
  diabetic: [0.25, 0.43],
  creatinine: [1.1, 0.5],
  haemoglobin: [13.5, 1.8],
  albumin: [60, 80],
};

// How each measurement is shown in the UI.
export const MEASURES = {
  age: { label: 'Age', unit: 'years', type: 'number', default: 58 },
  sex: { label: 'Sex', type: 'choice', options: [[0, 'Female'], [1, 'Male']], default: 1 },
  bmi: { label: 'BMI', unit: 'kg/m²', type: 'number', default: 29.5 },
  systolicBP: { label: 'Systolic BP', unit: 'mmHg', type: 'number', default: 146 },
  cholesterol: { label: 'Cholesterol', unit: 'mg/dL', type: 'number', default: 232 },
  glucose: { label: 'Fasting glucose', unit: 'mg/dL', type: 'number', default: 124 },
  insulin: { label: 'Fasting insulin', unit: 'µU/mL', type: 'number', default: 18 },
  smoker: { label: 'Smoker', type: 'bool', default: 1 },
  familyHistory: { label: 'Family history of diabetes', type: 'bool', default: 1 },
  hypertension: { label: 'Hypertension', type: 'bool', default: 1 },
  heartDisease: { label: 'Heart disease', type: 'bool', default: 0 },
  diabetic: { label: 'Diabetic', type: 'bool', default: 1 },
  creatinine: { label: 'Serum creatinine', unit: 'mg/dL', type: 'number', default: 1.6 },
  haemoglobin: { label: 'Haemoglobin', unit: 'g/dL', type: 'number', default: 11.8 },
  albumin: { label: 'Urine albumin (ACR)', unit: 'mg/g', type: 'number', default: 140 },
};

export const DISEASES = [
  {
    key: 'heart',
    name: 'Heart disease',
    short: 'Heart',
    color: '#C2413B',
    description: 'Risk of a cardiovascular event, from age, weight, blood pressure, cholesterol, glucose and smoking.',
    features: ['age', 'bmi', 'systolicBP', 'cholesterol', 'glucose', 'smoker'],
  },
  {
    key: 'diabetes',
    name: 'Type 2 diabetes',
    short: 'Diabetes',
    color: '#2B59C3',
    description: 'Risk of type 2 diabetes, from glucose, insulin, weight, age, blood pressure and family history.',
    features: ['age', 'bmi', 'glucose', 'insulin', 'familyHistory', 'systolicBP'],
  },
  {
    key: 'stroke',
    name: 'Stroke',
    short: 'Stroke',
    color: '#8E44AD',
    description: 'Risk of stroke, from age, hypertension, existing heart disease, glucose, weight and smoking.',
    features: ['age', 'hypertension', 'heartDisease', 'glucose', 'bmi', 'smoker'],
  },
  {
    key: 'kidney',
    name: 'Chronic kidney disease',
    short: 'Kidney',
    color: '#B7791F',
    description: 'Likelihood of chronic kidney disease, from kidney blood and urine markers, blood pressure, age and diabetes.',
    features: ['age', 'systolicBP', 'creatinine', 'haemoglobin', 'albumin', 'diabetic'],
  },
];

export const DISEASE_KEYS = DISEASES.map((d) => d.key);
export const getDisease = (key) => DISEASES.find((d) => d.key === key);
