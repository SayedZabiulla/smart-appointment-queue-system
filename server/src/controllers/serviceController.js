
import Service from "../models/Service.js";
import AppError from "../utils/AppError.js";
import asyncHandler from "../utils/asyncHandler.js";

export const createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body);

  res.status(201).json({
    success: true,
    message: "Service created successfully",
    service,
  });
});

export const getServices = asyncHandler(async (req, res) => {
  const filter = req.user?.role === "admin"
    ? {}
    : { isActive: true };

  const services = await Service.find(filter).sort({
    createdAt: -1,
  });

  res.status(200).json({
    success: true,
    count: services.length,
    services,
  });
});

export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    req.body,
    {
      new: true,
      runValidators: true,
    }
  );

  if (!service) {
    throw new AppError("Service not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Service updated successfully",
    service,
  });
});

export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByIdAndUpdate(
    req.params.id,
    { isActive: false },
    { new: true }
  );

  if (!service) {
    throw new AppError("Service not found", 404);
  }

  res.status(200).json({
    success: true,
    message: "Service deactivated successfully",
  });
});