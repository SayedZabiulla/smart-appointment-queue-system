
import mongoose from "mongoose";

const queueSchema = new mongoose.Schema(
  {
    appointment: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Appointment",
      required: true,
      unique: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    service: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Service",
      required: true,
    },

    queueDate: {
      type: String,
      required: true,
      match: /^\d{4}-\d{2}-\d{2}$/,
    },

    queueNumber: {
      type: Number,
      required: true,
      min: 1,
    },

    status: {
      type: String,
      enum: [
        "waiting",
        "serving",
        "completed",
        "skipped",
        "cancelled",
      ],
      default: "waiting",
    },
  },
  {
    timestamps: true,
  }
);

queueSchema.index(
  {
    service: 1,
    queueDate: 1,
    queueNumber: 1,
  },
  {
    unique: true,
  }
);

queueSchema.index({
  service: 1,
  queueDate: 1,
  status: 1,
});


queueSchema.index(
  {
    service: 1,
    queueDate: 1,
  },
  {
    unique: true,
    partialFilterExpression: {
      status: "serving",
    },
  }
);


const Queue = mongoose.model("Queue", queueSchema);

export default Queue;
