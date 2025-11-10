// middleware/validationMiddleware.ts
import { type Request, type Response, type NextFunction } from 'express';
import Joi, { type Schema } from 'joi';

const validationMiddleware = (schema: Schema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        // Options to customize validation behavior
        const options = {
            abortEarly: false, // Include all errors, not just the first one
            allowUnknown: true, // Allow fields not defined in the schema
            stripUnknown: true  // Remove fields not defined in the schema
        };
        
        // Validate the request body
        const { error, value } = schema.validate(req.body, options);

        if (error) {
            // Map validation details to a cleaner array of error messages
            const errorDetails = error.details.map(detail => ({
                field: detail.context?.label || detail.path.join('.'),
                message: detail.message.replace(/['"]/g, ''),
            }));
            
            // Send a 400 Bad Request with all validation errors
            return res.status(400).json({ 
                message: "Validation failed", 
                errors: errorDetails 
            });
        }
        
        // Replace req.body with the sanitized (and potentially type-coerced) value
        req.body = value;
        next();
    };
};


export default validationMiddleware;