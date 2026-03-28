import type { Request, Response } from "express";
import { Log } from "../../models/index";

export async function getLogs(req: Request, res: Response) {
  try {
    const logs = await Log.find().sort({ createdAt: -1 }).limit(100);
    res.json(logs);
  } catch (error) {
    console.error("Get logs error:", error);
    res.json([]);
  }
}
