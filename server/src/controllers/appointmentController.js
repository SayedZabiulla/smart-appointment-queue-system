
import Appointment from "../models/Appointment.js";
import Service from "../models/Service.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";
import {
  confirmAppointmentAndCreateQueue,
} from "./queueController.js";

export const createAppointment = asyncHandler(async (req, res) => {
  const {
    service,
    appointmentDate,
    timeSlot,
    notes,
  } = req.body;

  const selectedService = await Service.findOne({
    _id: service,
    isActive: true,
  });

  if (!selectedService) {
    throw new AppError("Service not found or unavailable", 404);
  }

  const date = new Date(
    `${appointmentDate}T00:00:00.000Z`
  );

  const today = new Date().toISOString().slice(0, 10);

  if (appointmentDate < today) {
    throw new AppError("Cannot book an appointment in the past", 400);
  }

  const existingAppointment = await Appointment.findOne({
    service,
    appointmentDate: date,
    timeSlot,
    status: { $in: ["pending", "confirmed"] },
  });

  if (existingAppointment) {
    throw new AppError("This appointment slot is already booked", 409);
  }

  const appointment = await Appointment.create({
    customer: req.user._id,
    service,
    appointmentDate: date,
    timeSlot,
    notes: notes || "",
  });

  res.status(201).json({
    success: true,
    message: "Appointment booked successfully",
    appointment,
  });
});

export const getMyAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find({
    customer: req.user._id,
  })
    .populate("service", "name duration")
    .sort({ appointmentDate: -1, timeSlot: -1 });

  res.status(200).json({
    success: true,
    count: appointments.length,
    appointments,
  });
});

export const getAllAppointments = asyncHandler(async (req, res) => {
  const appointments = await Appointment.find()
    .populate("customer", "name email phone")
    .populate("service", "name duration")
    .sort({ appointmentDate: 1, timeSlot: 1 });

  res.status(200).json({
    success: true,
    count: appointments.length,
    appointments,
  });
});


export const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;

  const appointment = await Appointment.findById(req.params.id);

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  if (appointment.status !== "pending") {
    throw new AppError(
      "Only pending appointments can be updated",
      400
    );
  }

  if (status === "confirmed") {
    await confirmAppointmentAndCreateQueue(appointment);
  }

  appointment.status = status;
  await appointment.save();

  res.status(200).json({
    success: true,
    message: status === "confirmed"
      ? "Appointment confirmed and queue number assigned"
      : "Appointment rejected successfully",
    appointment,
  });
});

export const cancelMyAppointment = asyncHandler(async (req, res) => {
  const appointment = await Appointment.findOne({
    _id: req.params.id,
    customer: req.user._id,
  });

  if (!appointment) {
    throw new AppError("Appointment not found", 404);
  }

  if (!["pending", "confirmed"].includes(appointment.status)) {
    throw new AppError("This appointment cannot be cancelled", 400);
  }

  if (appointment.status === "confirmed") {
    throw new AppError(
      "Confirmed appointments must be cancelled by an administrator",
      403
    );
  }

  appointment.status = "cancelled";
  await appointment.save();

  res.status(200).json({
    success: true,
    message: "Appointment cancelled successfully",
  });
});