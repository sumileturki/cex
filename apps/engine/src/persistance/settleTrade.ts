import { prisma } from "db";

export async function settleTrade(
  buyerId: string,
  sellerId: string,
  baseAsset: string,
  quoteAsset: string,
  price: number,
  quantity: number,
  tx?: any
) {
  const db = tx || prisma;
  const totalCost = price * quantity;



  await db.balance.update({
    where: {
      userId_asset: {
        userId: buyerId,
        asset: quoteAsset,
      },
    },
    data: {
      locked: {
        decrement: totalCost,
      },
    },
  });

  await db.balance.upsert({
    where: {
      userId_asset: {
        userId: buyerId,
        asset: baseAsset,
      },
    },
    update: {
      available: {
        increment: quantity,
      },
    },
    create: {
      userId: buyerId,
      asset: baseAsset,
      available: quantity,
      locked: 0,
    },
  });


  await db.balance.update({
    where: {
      userId_asset: {
        userId: sellerId,
        asset: baseAsset,
      },
    },
    data: {
      locked: {
        decrement: quantity,
      },
    },
  });

  await db.balance.upsert({
    where: {
      userId_asset: {
        userId: sellerId,
        asset: quoteAsset,
      },
    },
    update: {
      available: {
        increment: totalCost,
      },
    },
    create: {
      userId: sellerId,
      asset: quoteAsset,
      available: totalCost,
      locked: 0,
    },
  });
}
