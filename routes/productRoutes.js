import { Router } from "express";
import ProjectController from "../controllers/ProjectController.js";
import auth from "../middleware/auth.js";
import upload from "../middleware/upload.js";

const router = Router();

router.get("/", ProjectController.GetAll);
router.get("/:id", ProjectController.GetOne);

router.post(
  "/",
  auth.authUser,
  upload.array("images"),
  ProjectController.Create
);

router.patch("/:id", auth.authUser, ProjectController.Update);
router.delete("/:id", auth.authUser, ProjectController.Delete);

export default router;
