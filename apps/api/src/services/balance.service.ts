import { prisma } from "db";

export const getUserBalances = async (userID: string) => {
  const balances = await prisma.balance.findMany({
    where: {
      userId: userID,
    },
    select: {
      asset: true,
      available: true,
      locked: true,
    },
  });

  return balances;
};

export const depositUserBalance = async (
  userId: string,
  asset: string,
  amount: number,
) => {
    const balance = await prisma.balance.upsert({
    where: {
      userId_asset: {
        userId,
        asset,
      },
    },
    update: {
      available: {
        increment: amount,
      },
    },
    create: {
      userId,
      asset,
      available: amount,
      locked: 0,
    },
  });

  return balance;

};

export const lockBalance = async (
  userId: string,
  asset: string,
  amount: number,
) => {
  return prisma.$transaction(async (tx) => {
    const balance = await tx.balance.findUnique({
      where: {
        userId_asset: {
          userId,
          asset,
        },
      },
    });

    if (!balance) {
      throw new Error(`Balance not found for asset ${asset}`);
    }

    if (balance.available < amount) {
      throw new Error(`Insufficient balance. Required: ${amount} ${asset}`);
    }

    return tx.balance.update({
      where: {
        userId_asset: {
          userId,
          asset,
        },
      },
      data: {
        available: {
          decrement: amount,
        },
        locked: {
          increment: amount,
        },
      },
    });
  });
};
