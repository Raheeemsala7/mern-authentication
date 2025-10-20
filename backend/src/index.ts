import dotenv from "dotenv";
dotenv.config();
import express, { NextFunction, Request, Response } from 'express';
import { config } from './config/app-config';
import { connectToDatabase } from './database/connectionToDatabase';
import authRoutes from "./routes/auth-route"
import morgan from "morgan";
import cors from "cors";
import { AppError } from "./utils/AppError";

const app = express()

app.use(express.json()) // parsing the body for incoming requestwith json payload (data)
app.use(express.urlencoded())// parsing the body for incoming requestwith urlencoded (from the browser,) payload (data)
app.use(morgan('tiny'))// logging 
app.use(cors())




connectToDatabase();


app.use(config.BASE_PATH , authRoutes)





app.use((err: any, req: Request, res: Response, next: NextFunction) => {
  console.error("🔥 Error caught:", err);

  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      status: "error",
      message: err.message,
      errors: err.errors || null,
    });
  }

  // لو كان خطأ غير معروف
  res.status(500).json({
    status: "error",
    message: "Internal Server Error",
  });
});

app.listen(config.PORT, () => {
    console.log(`Server is running on port ${config.PORT}`);
})