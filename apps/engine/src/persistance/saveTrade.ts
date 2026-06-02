import { prisma } from "db";

export async function saveTrade(
  trade: {
    buyerId: string;
    sellerId: string;
    market: string;
    price: number;
    quantity: number;
  }
) {

  return prisma.trade.create({
    data: {
      buyerId: trade.buyerId,
      sellerId: trade.sellerId,
      market: trade.market,
      price: trade.price,
      quantity: trade.quantity
    }
  });

}