import { Schema, model } from "mongoose";
import ImageSchema from "../schemas/Image.ts";
import AddressSchema from "../schemas/Address.ts";

// Nested schema for Name
const NameSchema = new Schema({
    first: {
        type: String,
        required: true,
    },
    middle: {
        type: String,
        required: false,
        default: "",
    },
    last: {
        type: String,
        required: true,
    },
});

const UserSchema = new Schema({
    name: {
        type: NameSchema,
        required: true,
    },
    phone: {
        type: String,
        required: true,
        unique: true, // Assuming phone should be unique
    },
    email: {
        type: String,
        required: true,
        unique: true, // Email should definitely be unique
    },
    password: {
        type: String,
        required: true,
        select: false, // Exclude password from query results by default
    },
    image: {
        type: ImageSchema,
        required: true,
    },
    address: {
        type: AddressSchema,
        required: true,
    },
    isAdmin: {
        type: Boolean,
        default: false,
    },
    isBusiness: {
        type: Boolean,
        default: false,
    },
}, { timestamps: true });

const User = model("User", UserSchema);

export default User;
