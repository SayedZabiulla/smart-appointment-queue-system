
import { z } from "zod";

const dateSchema = z.string().regex(
  /^\d{4}-\d{2}-\d{2}$/,
  "Date must be in YYYY-MM-DD format"
).refine((value) => {
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value;
}, "Invalid calendar date");

export const registerSchema = z.object({
  name: z.string().trim().min(2).max(60),
  email: z.string().trim().email().max(254),
  password: z.string().min(8).max(72),
  phone: z.string().trim().max(20).optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

export const serviceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().max(500).optional(),
  duration: z.number().int().min(5).max(480),
});

export const appointmentSchema = z.object({
  service: z.string().regex(/^[a-f\d]{24}$/i),
  appointmentDate: dateSchema,
  timeSlot: z.string().regex(
    /^([01]\d|2[0-3]):[0-5]\d$/,
    "Time must be in HH:mm format"
  ),
  notes: z.string().max(500).optional(),
});

export const appointmentStatusSchema = z.object({
  status: z.enum(["confirmed", "rejected"]),
});