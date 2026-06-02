import type { Request, Response } from "express";
import { createOrder } from "../services/order.service";
import { randomUUID } from "crypto";

export const addOrder = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const { market, side, type, price, quantity } = req.body;

    if (!market || !side || !type || !quantity) {
      return res.status(400).json({
        success: false,
        message: "Missing fields",
      });
    }

    const result =
      await createOrder({
        orderId:randomUUID(),
        userId,
        market,
        side,
        type,
        price,
        quantity
      });

    return res.status(200).json({
      success: true,
      ...result
    });

  } catch (error: any) {
    return res.status(400).json({
      success: false,
      message: error.message || "Failed to create order",
    });
  }
};
