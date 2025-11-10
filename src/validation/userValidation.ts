// validation/userValidation.ts
import Joi from "joi";

// Joi schema for user registration (POST /auth/register)
export const registerSchema = Joi.object({
    name: Joi.object({
        first: Joi.string().min(2).max(50).required().label("First Name"),
        last: Joi.string().min(2).max(50).required().label("Last Name"),
        middle: Joi.string().min(1).max(50).allow(null, '').optional().label("Middle Name"),
    }).required(),

    email: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).required().label("Email"),

    password: Joi.string().min(8).max(50).required().label("Password"),

    phone: Joi.string().min(10).max(15).required().label("Phone Number"),

    image: Joi.object({
        url: Joi.string().uri().required().label("Image URL"),
        alt: Joi.string().min(1).max(100).required().label("Image Alt"),
    }).required().label("Image"),

    address: Joi.object({
        state: Joi.string().allow('', null).optional().label("State"),
        country: Joi.string().min(2).max(50).required().label("Country"),
        city: Joi.string().min(2).max(50).required().label("City"),
        street: Joi.string().min(2).max(100).required().label("Street"),
        houseNumber: Joi.number().required().label("House Number"),
        zip: Joi.alternatives(Joi.string(), Joi.number()).optional().label("ZIP"),
    }).required().label("Address"),

    isBusiness: Joi.boolean().default(false).optional().label("Is Business"),
    isAdmin: Joi.boolean().default(false).optional().label("Is Admin"),
});

export const loginSchema = Joi.object({
    // Email must be a valid email format and is required
    email: Joi.string()
        .email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } })
        .required()
        .label("Email"),
    
    // Password must be a string and is required
    password: Joi.string()
        .min(8)
        .max(50)
        .required()
        .label("Password"),
});

// Joi schema for user update (PUT/PATCH /users/:id)
// All fields are optional because it's an update, but if present, they must be valid.
export const updateSchema = Joi.object({
    name: Joi.object({
        first: Joi.string().min(2).max(50).optional().label("First Name"),
        last: Joi.string().min(2).max(50).optional().label("Last Name"),
        middle: Joi.string().min(1).max(50).allow(null, '').optional().label("Middle Name"),
    }).optional(),
    
    email: Joi.string().email({ minDomainSegments: 2, tlds: { allow: ['com', 'net'] } }).optional().label("Email"),
    
    password: Joi.string().min(8).max(50).optional().label("Password"), // Only check if present
    
    phone: Joi.string().min(10).max(15).optional().label("Phone Number"),
    
    isBusiness: Joi.boolean().optional().label("Is Business"),
    
    // Don't allow changing isAdmin via a standard user update route
    isAdmin: Joi.any().strip(), 
}).min(1); // Ensure at least one field is being updated
