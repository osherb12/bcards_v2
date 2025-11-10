//middleware/auth.ts
import { type Response, type NextFunction } from "express";
import jwt from "jsonwebtoken";
import { type ITokenPayload, type IAuthRequest } from "../types/types.ts";

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error("FATAL ERROR: JWT_SECRET is not defined. Please set the JWT_SECRET environment variable.");
    process.exit(1);
} 

/**
 * Middleware to verify JWT and attach user payload to the request.
 * @param req The extended Express Request object.
 * @param res The Express Response object.
 * @param next The Express Next function.
 */
const auth = (req: IAuthRequest, res: Response, next: NextFunction) => {
    // 1. Get the token from the header
    // Expected format: Authorization: Bearer <token>
    const tokenHeader = req.header('Authorization');

    if (!tokenHeader) {
        return res.status(401).json({ message: "Access Denied. No token provided." });
    }

    // Extract the token part (Bearer <token>)
    const token = tokenHeader.startsWith('Bearer ') ? tokenHeader.slice(7) : tokenHeader;

    if (!token) {
        return res.status(401).json({ message: "Access Denied. Invalid token format." });
    }

    try {
        // 2. Verify the token
        const decoded = jwt.verify(token, JWT_SECRET) as ITokenPayload;
        
        // 3. Attach the decoded payload to the request object
        req.user = decoded; 
        
        // 4. Proceed to the next middleware or route handler
        next();

    } catch (ex) {
        // This catches token errors like 'JsonWebTokenError' (invalid signature) 
        // or 'TokenExpiredError' (expired token)
        console.error("JWT Verification failed:", ex);
        res.status(401).json({ message: "Invalid token." });
    }
};

export default auth;