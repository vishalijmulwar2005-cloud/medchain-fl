import mongoose from 'mongoose';

const auditSchema = new mongoose.Schema(
  {
    actor: String,
    role: String,
    action: { type: String, index: true },
    resource: String,
    status: { type: String, enum: ['success', 'denied', 'failed'], default: 'success' },
    details: mongoose.Schema.Types.Mixed,
    blockIndex: Number,
    blockHash: String,
  },
  { timestamps: true }
);

export default mongoose.model('AuditLog', auditSchema);
