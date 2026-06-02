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
