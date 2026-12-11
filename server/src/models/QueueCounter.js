
import mongoose from "mongoose";

const queueCounterSchema = new mongoose.Schema(
  {
    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    queueDate: {
      type: String,
      required: true,
    },

    sequence: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

queueCounterSchema.index(
  {
    service: 1,
    queueDate: 1,
  },
  {
    unique: true,
  }
);

const QueueCounter = mongoose.model(
  "QueueCounter",
  queueCounterSchema
);

export default QueueCounter;