
import express from "express";

import {
  createService,
  getServices,
  updateService,
  deleteService,
} from "../controllers/serviceController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

import validate from "../middleware/validateMiddleware.js";
import { serviceSchema } from "../validators/schemas.js";

const router = express.Router();

router.get("/", getServices);

router.post(
  "/",
  protect,
  authorize("admin"),
  validate(serviceSchema),
  createService
);

router.put(
  "/:id",
  protect,
  authorize("admin"),
  validate(serviceSchema),
  updateService
);

router.delete(
  "/:id",
  protect,
  authorize("admin"),
  deleteService
);

export default router;