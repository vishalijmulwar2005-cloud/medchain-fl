import mongoose from 'mongoose';

const hospitalSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    city: String,
    type: String,
    color: String,
    nodeAddress: String, // blockchain identity of this node
    active: { type: Boolean, default: true }, // participates in federated rounds
  },
  { timestamps: true }
);

export default mongoose.model('Hospital', hospitalSchema);
