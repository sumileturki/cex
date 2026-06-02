import { prisma } from "db";

export async function updateOrder(
  orderId: string,
  remaining: number,
  status: "OPEN" | "PARTIALLY_FILLED" | "FILLED" | "CANCELLED",
  tx?: any
) {
  const db = tx || prisma;
  return db.order.update({
    where: { id: orderId },
    data: {
      remaining,
      status,
    },
  });
}
