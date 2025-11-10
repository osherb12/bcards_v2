import { Schema } from "mongoose";

const ImageSchema = new Schema({
    url: {
        type: String,
        required: true,
    },
    alt: {
        type: String,
        required: true,
    },
});

export default ImageSchema;