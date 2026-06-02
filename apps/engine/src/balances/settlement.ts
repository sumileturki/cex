import { prisma } from "db";

export async function settleBalance(
  buyerId: string,
  sellerId: string,
  marketSymbol: string,
  quantity: number,
  price: number
) {

  const market =
    await prisma.market.findUnique({
      where: {
        symbol: marketSymbol
      }
    });

  if (!market) {
    throw new Error(
      "Market not found"
    );
  }

  const total =
    quantity * price;

  // Buyer locked quote asset

  await prisma.balance.update({
    where: {
      userId_asset: {
        userId: buyerId,
        asset: market.quoteAsset
      }
    },

    data: {
      locked: {
        decrement: total
      }
    }
  });

  // Buyer receives base asset

  await prisma.balance.upsert({
    where: {
      userId_asset: {
        userId: buyerId,
        asset: market.baseAsset
      }
    },

    update: {
      available: {
        increment: quantity
      }
    },

    create: {
      userId: buyerId,
      asset: market.baseAsset,
      available: quantity,
      locked: 0
    }
  });

  // Seller locked base asset

  await prisma.balance.update({
    where: {
      userId_asset: {
        userId: sellerId,
        asset: market.baseAsset
      }
    },

    data: {
      locked: {
        decrement: quantity
      }
    }
  });

  // Seller receives quote asset

  await prisma.balance.upsert({
    where: {
      userId_asset: {
        userId: sellerId,
        asset: market.quoteAsset
      }
    },

    update: {
      available: {
        increment: total
      }
    },

    create: {
      userId: sellerId,
      asset: market.quoteAsset,
      available: total,
      locked: 0
    }
  });

}