// services/Users.js
import User from "../models/User.ts";
import { type IUserDocument, type IUserRegistration, type IUserResponseDTO } from "../types/types.ts"; 
import bcrypt from "bcrypt"; // Used for hashing and comparison

/**
 * Creates a new user in the database, hashing the password before saving.
 * @param userData The user registration DTO from the client.
 * @returns The newly created user DTO without the password.
 */
export const createUser = async (userData: IUserRegistration): Promise<IUserResponseDTO> => {
    // Note: Mongoose unique index will handle the primary conflict, but this manual check 
    // and custom error throw allows the controller to map to a specific 409 status code.
    const existingUser = await User.findOne({ email: userData.email });
    if (existingUser) {
        // This structure is caught by the controller's handleError for a 409 Conflict
        throw { code: 11000, message: "User with this email already exists." }; 
    }

    // 1. Hash the password before saving
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(userData.password, salt);

    // 2. Create and save the user
    const user = new User({
        ...userData,
        password: hashedPassword, // Store the hashed password
    });
    
    const savedUser = await user.save();
    
    // Convert to a plain object and safely exclude password for the response
    const { password, ...publicUser } = savedUser.toObject();
    
    return publicUser as IUserResponseDTO;
};

export const validateUser = async (email: string, inputPassword: string): Promise<IUserDocument | null> => {
    // 1. Find the user, explicitly including the password hash
    // We intentionally don't put the IUserDocument generic here to let Mongoose use its own looser type
    const user = await User.findOne({ email }).select('+password'); 

    if (!user) {
        return null; // User not found
    }

    // 2. Compare the plaintext password with the stored hash
    // We assume comparePasswords is correctly implemented and imported
    const isMatch = await comparePasswords(inputPassword, user.password);

    if (!isMatch) {
        return null; // Passwords do not match
    }
    
    // 3. Apply the type assertion to the returned document to satisfy the function signature.
    // This tells TypeScript, "Trust me, this document meets the IUserDocument requirements."
    return user as IUserDocument; 
};

/**
 * Compares an input password with a stored hash.
 * @param inputPassword The plaintext password from the login request.
 * @param storedHash The hashed password from the database.
 * @returns True if passwords match, false otherwise.
 */
export const comparePasswords = async (inputPassword: string, storedHash: string): Promise<boolean> => {
    return bcrypt.compare(inputPassword, storedHash);
}

// --- CRUD Operations ---

/**
 * Finds all users, excluding their passwords.
 */
export const findAllUsers = async (): Promise<IUserResponseDTO[]> => {
    // .select('-password') excludes the password field. .lean() returns plain JS objects.
    const users = await User.find().select('-password').lean();
    return users as IUserResponseDTO[];
};

/**
 * Finds a user by ID, excluding the password.
 */
export const findUserById = async (id: string): Promise<IUserResponseDTO | null> => {
    const user = await User.findById(id).select('-password').lean();
    return user as IUserResponseDTO | null;
};

/**
 * Finds a user by email, INCLUDING the password for internal checks (like 'validateUser').
 */
export const findUserByEmail = async (email: string): Promise<IUserDocument | null> => {
    // 1. Execute the query
    // By not using a generic type argument on User.findOne, TypeScript uses the
    // inferred Mongoose Document type, which includes 'string | null' for optional fields.
    const userDocument = await User.findOne({ email }).select('+password');

    // 2. Assert the result at the end. This is safer than asserting the whole promise.
    // The strict return type (IUserDocument) is necessary because 'userDocument' 
    // itself is a complex Mongoose type that includes methods like .save(), etc.
    return userDocument as (IUserDocument | null);
};

/**
 * Updates a user, EXPLICITLY hashing the password if it's included in the data, 
 * and excluding the password in the returned object.
 */
export const updateUser = async (id: string, userData: Partial<IUserRegistration>): Promise<IUserResponseDTO | null> => {
    // 1. Check for a new password and hash it if present
    if (userData.password) {
        const salt = await bcrypt.genSalt(10);
        userData.password = await bcrypt.hash(userData.password, salt);
    }
    
    // 2. Update the user, returning the new document, excluding the password
    const updatedUser = await User.findByIdAndUpdate(id, userData, { 
        new: true, // Return the new document
        runValidators: true // Run schema validators on the update
    }).select('-password').lean();

    return updatedUser as IUserResponseDTO | null;
};

/**
 * Deletes a user, excluding the password in the returned object.
 */
export const deleteUser = async (id: string): Promise<IUserResponseDTO | null> => {
    const deletedUser = await User.findByIdAndDelete(id).select('-password').lean();
    return deletedUser as IUserResponseDTO | null;
};