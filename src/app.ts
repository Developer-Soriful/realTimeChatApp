import morgan from "morgan";
import helmet from "helmet";
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import authRoute from "./modules/auth/auth.route";

dotenv.config();

const app = express();

app.use(cors());
app.use(helmet());
app.use(morgan("div"));
app.use(express.json());

// Routes

// Auth routes
app.use("/api/auth", authRoute);

// Test route
app.get("/", (req, res) => {
  res.send("Hello World");
});

export default app;
