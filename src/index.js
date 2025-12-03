import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import { authRouter, appointmentRouter } from "./routes/index.js";
import cookieParser from "cookie-parser";

dotenv.config({ path: "./.env" });

const port =  process.env.PORT || 3000;
const  MONGO_URL = process.env.MONGO_URL;
const app = express();

// middlewares
app.use(express.json());
app.use(cookieParser());
app.use("/auth", authRouter);
app.use("/appointment", appointmentRouter);



async function Init(){
    try{

        await mongoose.connect(MONGO_URL);

        console.log("Connected to MongoDB");
        app.listen(port, () => {
            console.log(`App listening at http://localhost:${port}`);
        });

    }catch(err){

        console.log("Error connecting to MongoDB:", err);
        process.exit(1);        
    }
}

Init();