import mongoose from "mongoose";
import { config } from "../config/app-config";

export const connectToDatabase = async () => {
    try {
        const connection = await mongoose.connect("mongodb+srv://raheeem:ra7333emsala777@cluster0.tmaziim.mongodb.net/mearn?retryWrites=true&w=majority");
        console.log(`MongoDB connected: ${connection.connection.host}`);
    } catch (error: unknown) {
        if (error instanceof Error) {
            console.log(`Error connecting to MongoDB: ${error.message}`);
        } else {
            console.log("Unknown error while connecting to MongoDB");
        }
    }
};
