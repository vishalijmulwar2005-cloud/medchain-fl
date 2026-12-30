import mongoose from 'mongoose';

const blockSchema = new mongoose.Schema({
  index: { type: Number, required: true, unique: true },
  timestamp: { type: Number, required: true },
  type: {
    type: String,
    enum: ['GENESIS', 'CONSENT', 'MODEL_UPDATE', 'AGGREGATION', 'ACCESS', 'NODE', 'RESET'],
    required: true,
  },
  data: { type: mongoose.Schema.Types.Mixed, required: true },
  previousHash: { type: String, required: true },
  nonce: { type: Number, required: true },
  hash: { type: String, required: true, index: true },
  // Used only by the tamper demo: a replica copy so the block can be restored.
  replica: { type: mongoose.Schema.Types.Mixed, select: false },
  tampered: { type: Boolean, default: false },
}, { minimize: false }); // keep empty objects so stored data hashes the same as mined data

export default mongoose.model('Block', blockSchema);
