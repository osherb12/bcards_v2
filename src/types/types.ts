import { Types } from "mongoose";
import type { Request } from "express"; // <--- ⚠️ CRITICAL FIX: Import 'Request'
 // <--- ⚠️ CRITICAL FIX: Import 'Request'

// --- Sub-types for both DTOs and Documents ---

export interface IName {
    first: string;
    middle?: string;
    last: string;
}

export interface IImage {
    url: string;
    alt: string;
}

export interface IAddress {
    state?: string;
    country: string;
    city: string;
    street: string;
    houseNumber: number;
    zip?: number; // Made optional as sometimes it might be missing or defaulted
}

// --- Main Model Interfaces (The Full Database Entity - Password is REQUIRED) ---

// This interface reflects the structure as it exists fully in the DB/Mongoose Model.
export interface IUser {
    name: IName;
    isBusiness: boolean;
    phone: string;
    email: string;
    password: string; // REQUIRED field in the Mongoose schema
    address: IAddress;
    image: IImage;
    isAdmin: boolean;
    createdAt: Date;
}

// --- Data Transfer Objects (DTOs) - What the Client Sends ---

// 1. DTO for User Registration (POST /users)
export type IUserRegistration = Omit<IUser, 'isAdmin' | 'createdAt'>;

// 2. DTO for Card Creation (POST /cards)
export interface ICardCreation {
    title: string;
    subtitle: string;
    description: string;
    phone: string;
    email: string;
    web?: string; // Optional field
    image: IImage;
    address: IAddress;
}

// --- Full Card Entity ---

export interface ICard extends ICardCreation {
    bizNumber: number; // This is a required DB field, possibly generated or verified by server
    likes: string[];
    userId: Types.ObjectId;
    createdAt: Date;
}

// --- Mongoose Document Interfaces (includes Mongoose properties) ---

// This type represents the final, clean JavaScript object returned to the controller.
export type IUserResponseDTO = Omit<IUser, 'password'> & {
    _id: Types.ObjectId | string; // Use string for easier consumption
}

// This is the full Mongoose document interface (used internally by Mongoose operations)
export interface IUserDocument extends IUser {
    _id: Types.ObjectId;
    // We keep 'toObject' here because it is part of the actual Mongoose Document object.
    toObject: () => IUserDocument; 
}

// ICardDocument remains the same as it is a full Mongoose document.
export interface ICardDocument extends ICard {
    _id: Types.ObjectId;
    toObject: () => ICardDocument;
}

export interface ITokenPayload {
    _id: string;
    email: string; 
    isAdmin: boolean;
    isBusiness?: boolean;
}

// Extended Request interface for the auth middleware
export interface IAuthRequest extends Request {
    user?: ITokenPayload; // The decoded token payload
}
