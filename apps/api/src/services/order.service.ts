import { prisma } from "db";
import { orderQueue } from "../queues/order.queue";
import { lockBalance } from "./balance.service";

interface Order {
  orderId: string;
  userId: string;
  market: string;
  side: string;
  type: string;
  price?: number;
  quantity: number;
}

export const createOrder = async (order: Order) => {
  const market = await prisma.market.findUnique({
    where: {
      symbol: order.market,
    },
  });

  if (!market) {
    throw new Error("Market not found");
  }

  let assetToLock: string;
  let amountToLock: number;

  if (order.side === "BUY") {
    assetToLock = market.quoteAsset;
    if (order.type === "LIMIT") {
      if (order.price === undefined || order.price === null) {
        throw new Error("Price is required for LIMIT orders");
      }
      amountToLock = order.price * order.quantity;
    } else {
      // MARKET order
      if (order.price === undefined || order.price === null) {
        throw new Error("Price estimation is required to lock balance for MARKET buy orders");
      }
      amountToLock = order.price * order.quantity;
    }
  } else if (order.side === "SELL") {
    assetToLock = market.baseAsset;
    amountToLock = order.quantity;
  } else {
    throw new Error("Invalid order side");
  }

  await lockBalance(order.userId, assetToLock, amountToLock);

  await saveOrder(order);

  const job = await orderQueue.add("CREATE_ORDER", order);

  return {
    jobId: job.id,
    status: "QUEUED",
  };
};

export const saveOrder = async (order: Order) => {
  return prisma.order.create({
    data: {
      id: order.orderId,
      userId: order.userId,
      market: order.market,
      side: order.side as any,
      type: order.type as any,
      status: "OPEN",
      price: order.price,
      quantity: order.quantity,
      remaining: order.quantity,
    },
  });
}; 