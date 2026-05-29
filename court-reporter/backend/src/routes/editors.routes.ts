import { Router } from "express";
import {
  listEditors,
  createEditor,
  updateEditor,
  deleteEditor,
} from "../controllers/editors.controller";
import { validate } from "../middleware/validate";
import { createEditorSchema, updateEditorSchema } from "../schemas";

const router = Router();

router.get("/", listEditors);
router.post("/", validate(createEditorSchema), createEditor);
router.put("/:id", validate(updateEditorSchema), updateEditor);
router.delete("/:id", deleteEditor);

export default router;
