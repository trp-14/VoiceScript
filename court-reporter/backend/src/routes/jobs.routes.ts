import { Router } from "express";
import {
  listJobs,
  getJob,
  createJob,
  updateJob,
  deleteJob,
  assignReporter,
  assignEditor,
  updateStatus,
  getPayment,
} from "../controllers/jobs.controller";
import { validate } from "../middleware/validate";
import { createJobSchema, updateJobSchema } from "../schemas";

const router = Router();

router.get("/", listJobs);
router.get("/:id", getJob);
router.post("/", validate(createJobSchema), createJob);
router.put("/:id", validate(updateJobSchema), updateJob);
router.delete("/:id", deleteJob);
router.post("/:id/assign-reporter", assignReporter);
router.post("/:id/assign-editor", assignEditor);
router.patch("/:id/status", updateStatus);
router.get("/:id/payment", getPayment);

export default router;
