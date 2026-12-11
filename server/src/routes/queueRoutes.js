
import express from "express";

import {
  getMyQueue,
  getCurrentQueue,
  callNextCustomer,
  completeQueue,
  skipQueue,
} from "../controllers/queueController.js";

import {
  protect,
  authorize,
} from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(protect);

router.get(
  "/my",
  authorize("customer"),
  getMyQueue
);

router.get(
  "/current",
  authorize("admin"),
  getCurrentQueue
);

router.post(
  "/next",
  authorize("admin"),
  callNextCustomer
);

router.patch(
  "/:id/complete",
  authorize("admin"),
  completeQueue
);

router.patch(
  "/:id/skip",
  authorize("admin"),
  skipQueue
);

export default router;