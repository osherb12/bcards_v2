import { Schema, model } from "mongoose";
import ImageSchema from "../schemas/Image.ts";
import AddressSchema from "../schemas/Address.ts";

const CardSchema = new Schema({
    title: {
        type: String,
        required: true,
    },
    subtitle: {
        type: String,
        required: true,
    },
    description: {
        type: String,
        required: true,
    },
    phone: {
        type: String,
        required: true,
    },
    email: {
        type: String,
        required: true,
    },
    web: {
        type: String,
        required: false,
        default: "",
    },
    image: {
        type: ImageSchema,
        required: true,
    },
    address: {
        type: AddressSchema,
        required: true,
    },
    bizNumber: {
        type: Number,
        required: true,
        unique: true, // Business number should be unique
    },
    likes: {
        type: [String], // Storing as an array of user IDs (as strings)
        required: false,
        default: [],
    },
    // It's good practice to link a card to the user who created it
    userId: {
        type: Schema.Types.ObjectId,
        ref: "User", // This creates a reference to the User model
        required: true,
    },
}, { timestamps: true });

const Card = model("Card", CardSchema);

export default Card;
