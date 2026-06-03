import { prisma } from "db";
import { settleTrade } from "./settleTrade";
import { updateOrder } from "./updateOrder";

export async function handleTradeMatch(params: {
  buyerOrderId: string;
  sellerOrderId: string;
  buyerId: string;
  sellerId: string;
  market: string;
  price: number;
  quantity: number;
  buyerRemaining: number;
  buyerStatus: "OPEN" | "PARTIALLY_FILLED" | "FILLED" | "CANCELLED";
  sellerRemaining: number;
  sellerStatus: "OPEN" | "PARTIALLY_FILLED" | "FILLED" | "CANCELLED";
}) {
  const marketRecord = await prisma.market.findUnique({
    where: { symbol: params.market },
  });

  if (!marketRecord) {
    throw new Error(`Market ${params.market} not found during match persistence`);
  }

  return prisma.$transaction(async (tx) => {

    await tx.trade.create({
      data: {
        buyerId: params.buyerId,
        sellerId: params.sellerId,
        market: params.market,
        price: params.price,
        quantity: params.quantity,
      },
    });


    await settleTrade(
      params.buyerId,
      params.sellerId,
      marketRecord.baseAsset,
      marketRecord.quoteAsset,
      params.price,
      params.quantity,
      tx
    );


    await updateOrder(
      params.buyerOrderId,
      params.buyerRemaining,
      params.buyerStatus,
      tx
    );

    await updateOrder(
      params.sellerOrderId,
      params.sellerRemaining,
      params.sellerStatus,
      tx
    );
  });
}
