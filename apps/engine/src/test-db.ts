import { prisma } from "db";

async function inspectMarkets() {
  try {
    const markets = await prisma.market.findMany();
    console.log("MARKETS:", JSON.stringify(markets, null, 2));
  } catch (err) {
    console.error("Error inspecting database:", err);
  }
}

inspectMarkets();
