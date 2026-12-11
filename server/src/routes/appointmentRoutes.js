
import express from "express";

import {
  createAppointment,
  getMyAppointments,
  getAllAppointments,
  updateAppointmentStatus,
  cancelMyAppointment,
} from "../controllers/appointmentController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import validate from "../middleware/validateMiddleware.js";

import {
  appointmentSchema,
  appointmentStatusSchema,
} from "../validators/schemas.js";

const router = express.Router();

router.use(protect);

router.post(
  "/",
  authorize("customer"),
  validate(appointmentSchema),
  createAppointment
);

router.get("/my", authorize("customer"), getMyAppointments);

router.get(
  "/",
  authorize("admin"),
  getAllAppointments
);

router.patch(
  "/:id/status",
  authorize("admin"),
  validate(appointmentStatusSchema),
  updateAppointmentStatus
);

router.patch(
  "/:id/cancel",
  authorize("customer"),
  cancelMyAppointment
);

export default router;