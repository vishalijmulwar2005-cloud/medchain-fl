import mongoose from 'mongoose';

// Records stay at their home hospital. Only a pseudonymous ID is ever shown outside it.
const patientSchema = new mongoose.Schema(
  {
    pseudoId: { type: String, required: true, unique: true },
    hospital: { type: String, required: true, index: true }, // hospital code
    // All measurements for this patient (see fl/diseases.js for the list).
    features: { type: mongoose.Schema.Types.Mixed, required: true },
    // Outcome per disease: 1 = has / develops the condition.
    labels: {
      heart: { type: Number, enum: [0, 1] },
      diabetes: { type: Number, enum: [0, 1] },
      stroke: { type: Number, enum: [0, 1] },
      kidney: { type: Number, enum: [0, 1] },
    },
    split: { type: String, enum: ['train', 'test'], default: 'train' },
    consent: {
      research: { type: Boolean, default: true }, // allow use in federated training
      sharedWith: { type: [String], default: [] }, // hospital codes allowed to view the record
    },
  },
  { timestamps: true }
);

export default mongoose.model('Patient', patientSchema);
