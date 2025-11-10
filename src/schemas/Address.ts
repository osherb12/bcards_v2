import { Schema } from "mongoose";

const AddressSchema = new Schema({
    state: {
        type: String,
        required: false, // Based on image, 'not defined' seems to be a default
        default: "not defined",
    },
    country: {
        type: String,
        required: true,
    },
    city: {
        type: String,
        required: true,
    },
    street: {
        type: String,
        required: true,
    },
    houseNumber: {
        type: Number,
        required: true,
    },
    zip: {
        type: Number,
        required: true, // Even if 0, it's present
        default: 0,
    },
});

export default AddressSchema;