import { Router } from "express";
import * as userController from "../controllers/UserController.ts";
import validationMiddleware from "../middleware/validation.ts";
import { loginSchema } from "../validation/userValidation.ts";

const router = Router();

// POST /auth/login - Login endpoint
router.post("/login", validationMiddleware(loginSchema), userController.login);

export default router;

