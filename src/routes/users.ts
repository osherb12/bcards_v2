// routes/userRoutes.ts

import { Router } from "express";
import * as userController from "../controllers/UserController.ts";
import auth from "../middleware/auth.ts"; // Import the authentication middleware
import validationMiddleware from "../middleware/validation.ts"; // Import the Joi validation middleware
import { 
    registerSchema, 
    updateSchema, 
    loginSchema // Assuming you created a loginSchema for better input validation
} from "../validation/userValidation.ts"; // Import Joi schemas

const router = Router();

// --- PUBLIC ROUTES (No Auth Required) ---

// POST /auth/login - Login
// Add validationMiddleware with loginSchema to validate email and password format
router.post("/login", validationMiddleware(loginSchema), userController.login); 

// POST /users/ - Register User
// Add validationMiddleware with registerSchema to validate all required registration fields
router.post("/", validationMiddleware(registerSchema), userController.registerUser);


// --- PROTECTED ROUTES (Require Auth Middleware) ---

// GET /users - Get all users (Admin only)
// Requires only authentication (authorization check is in the controller)
router.get("/", auth, userController.getAllUsers); 

// GET /users/:id - Get user by ID (Owner or Admin)
router.get("/:id", auth, userController.getUserById); 

// PUT /users/:id - Update user (Full update)
// Apply auth, then validationMiddleware for robust input validation
router.put("/:id", auth, validationMiddleware(registerSchema), userController.putUser); 

// PATCH /users/:id - Patch user (Partial update)
// Apply auth, then validationMiddleware for robust input validation
router.patch("/:id", auth, validationMiddleware(updateSchema), userController.patchUser); 

// PATCH /users/:id/business - Toggle isBusiness flag (self only)
router.patch("/:id/business", auth, userController.toggleBusiness);

// DELETE /users/:id - Delete user (Owner or Admin)
router.delete("/:id", auth, userController.deleteUser); 

export default router;
