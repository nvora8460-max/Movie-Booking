import mongoose from "mongoose";

export const connectDB = async() => {
    try{
        await mongoose.connect(process.env.MONGO_URL);
        console.log("mongodb connected");
    }catch(err){
        console.log("Error", err.message);
        process.exit(1);
    }
}