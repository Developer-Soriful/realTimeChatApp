import { Request, Response } from "express";
import { callService } from "./call.service";

export const callController = {
  // Get call history
  getCallHistory: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.userId;
      const page = parseInt(req.query.page as string) || 1;
      const limit = parseInt(req.query.limit as string) || 20;

      const result = await callService.getCallHistory(userId, page, limit);
      res.json(result);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get ongoing call
  getOngoingCall: async (req: Request, res: Response) => {
    try {
      const userId = (req as any).user?.userId;
      const call = await callService.getOngoingCall(userId);

      if (!call) {
        return res.json({ ongoingCall: null });
      }

      res.json({ ongoingCall: call });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },

  // Get call details by ID
  getCallById: async (req: Request, res: Response) => {
    try {
      const callId = req.params.callId as string;
      const call = await callService.getCallById(callId);

      if (!call) {
        return res.status(404).json({ message: "Call not found" });
      }

      res.json(call);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  },
};
