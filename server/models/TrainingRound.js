import mongoose from 'mongoose';

const trainingRoundSchema = new mongoose.Schema(
  {
    disease: { type: String, required: true, index: true },
    round: { type: Number, required: true },
    config: {
      epochs: Number,
      learningRate: Number,
      dpEnabled: Boolean,
      noiseMultiplier: Number,
      clipNorm: Number,
    },
    participants: [
      {
        hospital: String,
        samples: Number,
        localAccuracy: Number,
        localLoss: Number,
        updateNorm: Number,
        clipped: Boolean,
        updateHash: String,
      },
    ],
    global: { accuracy: Number, loss: Number, precision: Number, recall: Number, f1: Number },
    epsilon: Number, // privacy cost of this round (null when DP is off)
    cumulativeEpsilon: Number,
    modelHash: String,
    blockIndex: Number,
    durationMs: Number,
  },
  { timestamps: true }
);

export default mongoose.model('TrainingRound', trainingRoundSchema);
