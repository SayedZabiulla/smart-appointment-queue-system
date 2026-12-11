
import Queue from "../models/Queue.js";
import QueueCounter from "../models/QueueCounter.js";
import Appointment from "../models/Appointment.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

const allocateQueueNumber = async (service, queueDate) => {
  try {
    const counter = await QueueCounter.findOneAndUpdate(
      { service, queueDate },
      {
        $inc: { sequence: 1 },
        $setOnInsert: { service, queueDate },
      },
      {
        new: true,
        upsert: true,
        setDefaultsOnInsert: true,
      }
    );

    return counter.sequence;
  } catch (error) {
    if (error.code !== 11000) {
      throw error;
    }

    const counter = await QueueCounter.findOneAndUpdate(
      { service, queueDate },
      { $inc: { sequence: 1 } },
      { new: true }
    );

    if (!counter) {
      throw error;
    }

    return counter.sequence;
  }
};

export const getMyQueue = asyncHandler(async (req, res) => {
  const queues = await Queue.find({
    customer: req.user._id,
  })
    .populate("service", "name")
    .populate("appointment", "appointmentDate timeSlot status")
    .sort({ queueDate: -1, queueNumber: 1 });

  const results = await Promise.all(
    queues.map(async (queue) => {
      let position = null;

      if (queue.status === "waiting") {
        position = await Queue.countDocuments({
          service: queue.service._id,
          queueDate: queue.queueDate,
          status: "waiting",
          queueNumber: { $lt: queue.queueNumber },
        }) + 1;
      }

      return {
        ...queue.toObject(),
        position,
      };
    })
  );

  res.status(200).json({
    success: true,
    count: results.length,
    queues: results,
  });
});

export const getCurrentQueue = asyncHandler(async (req, res) => {
  const { service, queueDate } = req.query;

  if (!service || !/^[a-f\d]{24}$/i.test(service)) {
    throw new AppError("A valid service ID is required", 400);
  }

  if (!queueDate || !/^\d{4}-\d{2}-\d{2}$/.test(queueDate)) {
    throw new AppError("A valid queue date is required", 400);
  }

  const queues = await Queue.find({
    service,
    queueDate,
    status: { $in: ["waiting", "serving"] },
  })
    .populate("customer", "name email phone")
    .sort({ queueNumber: 1 });

  res.status(200).json({
    success: true,
    count: queues.length,
    queues,
  });
});

export const callNextCustomer = asyncHandler(async (req, res) => {
  const { service, queueDate } = req.body;

  if (!service || !/^[a-f\d]{24}$/i.test(service)) {
    throw new AppError("A valid service ID is required", 400);
  }

  if (!queueDate || !/^\d{4}-\d{2}-\d{2}$/.test(queueDate)) {
    throw new AppError("A valid queue date is required", 400);
  }

  const currentlyServing = await Queue.findOne({
    service,
    queueDate,
    status: "serving",
  });

  if (currentlyServing) {
    throw new AppError(
      "Complete the currently serving customer first",
      409
    );
  }

  let queue;

  try {
    queue = await Queue.findOneAndUpdate(
      {
        service,
        queueDate,
        status: "waiting",
      },
      {
        $set: { status: "serving" },
      },
      {
        new: true,
        sort: { queueNumber: 1 },
      }
    ).populate("customer", "name email phone");
  } catch (error) {
    if (error.code === 11000) {
      throw new AppError(
        "Another administrator is already calling a customer",
        409
      );
    }

    throw error;
  }

  if (!queue) {
    throw new AppError("No customers are waiting in this queue", 404);
  }

  res.status(200).json({
    success: true,
    message: "Next customer called successfully",
    queue,
  });
});

export const completeQueue = asyncHandler(async (req, res) => {
  const queue = await Queue.findById(req.params.id);

  if (!queue) {
    throw new AppError("Queue entry not found", 404);
  }

  if (queue.status !== "serving") {
    throw new AppError(
      "Only the currently serving customer can be completed",
      400
    );
  }

  queue.status = "completed";
  await queue.save();

  await Appointment.findByIdAndUpdate(queue.appointment, {
    status: "completed",
  });

  res.status(200).json({
    success: true,
    message: "Customer appointment completed successfully",
    queue,
  });
});

export const skipQueue = asyncHandler(async (req, res) => {
  const queue = await Queue.findById(req.params.id);

  if (!queue) {
    throw new AppError("Queue entry not found", 404);
  }

  if (!["waiting", "serving"].includes(queue.status)) {
    throw new AppError("This queue entry cannot be skipped", 400);
  }

  queue.status = "skipped";
  await queue.save();

  res.status(200).json({
    success: true,
    message: "Customer skipped successfully",
    queue,
  });
});

export const confirmAppointmentAndCreateQueue = async (appointment) => {
  const existingQueue = await Queue.findOne({
    appointment: appointment._id,
  });

  if (existingQueue) {
    return existingQueue;
  }

  const queueDate = appointment.appointmentDate
    .toISOString()
    .slice(0, 10);

  const queueNumber = await allocateQueueNumber(
    appointment.service,
    queueDate
  );

  try {
    return await Queue.create({
      appointment: appointment._id,
      customer: appointment.customer,
      service: appointment.service,
      queueDate,
      queueNumber,
      status: "waiting",
    });
  } catch (error) {
    if (error.code === 11000) {
      const existing = await Queue.findOne({
        appointment: appointment._id,
      });

      if (existing) {
        return existing;
      }
    }

    throw error;
  }
};