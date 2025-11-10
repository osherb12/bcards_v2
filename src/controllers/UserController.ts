// controllers/UserController.ts (Cleaned and Corrected)
import { type Request, type Response } from "express";
import * as userService from "../services/Users.ts"; 
import jwt from "jsonwebtoken"; 
import { type ITokenPayload, type IAuthRequest } from "../types/types.ts";
import { Types } from "mongoose";
import bcrypt from "bcrypt"; // Import bcrypt for hashing the new password
import { updateSchema } from "../validation/userValidation.ts"; // Import updateSchema

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET is not defined. Please set the JWT_SECRET environment variable.");
    process.exit(1);
} 

const handleError = (res: Response, error: any) => {
  console.error(error);
  if (error.name === "ValidationError") {
    return res.status(400).json({ message: "Validation Error", details: error.errors });
  }
  if (error.code === 11000) {
    return res.status(409).json({ message: "Conflict: User with this email or phone already exists." });
  }
  if (error.name === "CastError") {
    return res.status(400).json({ message: "Invalid ID format." });
  }
  return res.status(500).json({ message: "Internal Server Error" });
};

// POST /auth/register
export const registerUser = async (req: Request, res: Response) => {
  try {
    const userData = req.body;
    // NOTE: The service layer should handle hashing for new user creation
    const newUser = await userService.createUser(userData);
    res.status(201).json({ message: "User registered successfully", user: newUser });
  } catch (error) {
    handleError(res, error);
  }
};

// POST /auth/login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    // Assumes service.validateUser finds the user and compares the password
    const user = await userService.validateUser(email, password);

    if (!user) {
      return res.status(401).json({ message: "Invalid credentials." });
    }

    // Create JWT payload
    const tokenPayload: ITokenPayload = {
      _id: user._id.toString(),
      email: user.email,
      isAdmin: user.isAdmin || false,
      isBusiness: (user as any).isBusiness || false,
    };

    // Generate JWT token
    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: "1d" });

    // Exclude password from the response
    const { password: _, ...userResponse } = user.toObject();
    
    res.status(200).json({ message: "Login successful", token, user: userResponse });
  } catch (error) {
    handleError(res, error);
  }
};

// GET /users - Restricted to Admins
export const getAllUsers = async (req: IAuthRequest, res: Response) => {
  try {
    if (!req.user || !req.user.isAdmin) {
      return res.status(403).json({ message: "Forbidden: Admin access required." });
    }
    
    const users = await userService.findAllUsers();
    res.status(200).json(users);
  } catch (error) {
    handleError(res, error);
  }
};

// GET /users/:id - Restricted to Owner or Admin
export const getUserById = async (req: IAuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?._id;
    const isAdmin = req.user?.isAdmin;

    if (!id) {
      return res.status(400).json({ message: "User ID is required in parameters." });
    }
    
    if (id !== currentUserId && !isAdmin) {
      return res.status(403).json({ message: "Forbidden: You can only view your own profile." });
    }

    const user = await userService.findUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    handleError(res, error);
  }
};

// PUT /users/:id - Restricted to Owner or Admin
export const putUser = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?._id;
        const isAdmin = req.user?.isAdmin;

        if (!id || !currentUserId) {
            return res.status(400).json({ message: "User ID and authentication are required." });
        }

        if (id !== currentUserId && !isAdmin) {
            return res.status(403).json({ message: "Forbidden: You can only update your own profile." });
        }

        const userData = req.body;
        // For PUT, we expect a full replacement, so validate all required fields
        // The service layer will handle hashing if password is provided
        const updatedUser = await userService.updateUser(id, userData);
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(updatedUser);
    } catch (error) {
        handleError(res, error);
    }
};

// PATCH /users/:id - Restricted to Owner or Admin
export const patchUser = async (req: IAuthRequest, res: Response) => {
    try {
        const { id } = req.params;
        const currentUserId = req.user?._id;
        const isAdmin = req.user?.isAdmin;

        if (!id || !currentUserId) {
            return res.status(400).json({ message: "User ID and authentication are required." });
        }

        if (id !== currentUserId && !isAdmin) {
            return res.status(403).json({ message: "Forbidden: You can only update your own profile." });
        }

        const updateData = req.body;
        
        // Validate partial update data using Joi schema
        const { error, value } = updateSchema.validate(updateData, { abortEarly: false, allowUnknown: true });
        if (error) {
            return res.status(400).json({ message: "Validation Error", details: error.details });
        }

        // If password is being updated, hash it before passing to service
        if (value.password) {
            value.password = await bcrypt.hash(value.password, 10);
        }

        const updatedUser = await userService.updateUser(id, value);
        
        if (!updatedUser) {
            return res.status(404).json({ message: "User not found" });
        }
        res.status(200).json(updatedUser);
    } catch (error) {
        handleError(res, error);
    }
};

// PATCH /users/:id/business - Toggle isBusiness (self only)
export const toggleBusiness = async (req: IAuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const currentUserId = req.user?._id;

    if (!id || !currentUserId) {
      return res.status(400).json({ message: "User ID and authentication are required." });
    }

    if (id !== currentUserId) {
      return res.status(403).json({ message: "Forbidden: You can only toggle your own business status." });
    }

    const user = await userService.findUserById(id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const updated = await userService.updateUser(id, { isBusiness: !user.isBusiness } as any);
    if (!updated) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json(updated);
  } catch (error) {
    handleError(res, error);
  }
};

// DELETE /users/:id - Restricted to Owner or Admin
export const deleteUser = async (req: IAuthRequest, res: Response) => {
  try {
    const { id } = req.params;
    const isAdmin = req.user?.isAdmin;

    if (!id) {
      return res.status(400).json({ message: "User ID is required." });
    }

    if (!isAdmin) {
      return res.status(403).json({ message: "Forbidden: Admin access required to delete users." });
    }

    const deletedUser = await userService.deleteUser(id);
    
    if (!deletedUser) {
      return res.status(404).json({ message: "User not found" });
    }
    res.status(200).json({ message: "User deleted", user: deletedUser });
  } catch (error) {
    handleError(res, error);
  }
};
