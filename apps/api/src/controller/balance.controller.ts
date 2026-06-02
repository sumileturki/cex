import type { Request, Response } from "express";
import { depositUserBalance, getUserBalances } from "../services/balance.service";

export const getBalance = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }

    const balances = await getUserBalances(userId);

    return res.status(200).json({
      success: true,
      balances,
    });
  } catch (error: any) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


export const deposit = async (req:Request, res: Response) => {
  try {
    const userId = req.user?.id;
    const { amount , asset} = req.body

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized",
      });
    }
    const balance = await depositUserBalance(userId, asset, amount );

    return res.status(200).json({
        message: "BAlace added",
        success:true,
        balance,
    })
  } catch (error) {}
};
