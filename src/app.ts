import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import {errorMiddleware} from "./shared/middlewares/error.middleware";
import apiRouter from "./api.router";

const app = express();

app.use(express.json());
app.use(cookieParser())

app.use(cors({
    origin: ["https://127.0.0.1:5000", "https://localhost:5000"],
    credentials: true
}))

app.use('/api', apiRouter);

app.use(errorMiddleware)

export default app;