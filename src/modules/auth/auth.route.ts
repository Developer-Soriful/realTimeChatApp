import express from "express";
import { register, verifyOtp, login } from "./auth.controller";

const authRoute = express.Router();

authRoute.post("/register", register);
authRoute.post("/verify-otp", verifyOtp);
authRoute.post("/login", login);

export default authRoute;
