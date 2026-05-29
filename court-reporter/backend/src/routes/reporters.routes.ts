import { Router } from "express";
import {
  listReporters,
  createReporter,
  updateReporter,
  deleteReporter,
  toggleAvailability,
} from "../controllers/reporters.controller";
import { validate } from "../middleware/validate";
import { createReporterSchema, updateReporterSchema } from "../schemas";

const router = Router();

router.get("/", listReporters);
router.post("/", validate(createReporterSchema), createReporter);
router.put("/:id", validate(updateReporterSchema), updateReporter);
router.delete("/:id", deleteReporter);
router.patch("/:id/availability", toggleAvailability);

export default router;
