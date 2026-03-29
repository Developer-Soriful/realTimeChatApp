import express from "express";
import { callController } from "./call.controller";

const callRoute = express.Router();

// Get call history

callRoute.get("/history", callController.getCallHistory);

// Get ongoing call
callRoute.get("/ongoing", callController.getOngoingCall);

// Get call by ID
callRoute.get("/:callId", callController.getCallById);

export default callRoute;
