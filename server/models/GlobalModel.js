import mongoose from 'mongoose';

const globalModelSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true }, // disease key, e.g. 'heart'
    weights: { type: [Number], required: true },
    bias: { type: Number, default: 0 },
    version: { type: Number, default: 0 },
    hash: String,
    cumulativeEpsilon: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model('GlobalModel', globalModelSchema);
