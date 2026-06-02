import { handleTradeMatch } from "../persistance/handleTradeMatch";
import {
  getOrderBook,
  type Order,
  type OrderBook,
} from "./orderBook";

async function processBuy(book: OrderBook, order: Order) {
  while (order.remaining > 0 && book.asks.length > 0) {
    const bestAsk = book.asks[0];

    if (!bestAsk) {
      break;
    }

    if (
      order.type === "LIMIT" &&
      bestAsk.price !== undefined &&
      order.price !== undefined &&
      bestAsk.price > order.price
    ) {
      break;
    }

    const tradedQty = Math.min(order.remaining, bestAsk.remaining);

    console.log("BUY MATCH", {
      buyer: order.userId,
      seller: bestAsk.userId,
      quantity: tradedQty
    });

    const nextBuyerRemaining = order.remaining - tradedQty;
    const nextSellerRemaining = bestAsk.remaining - tradedQty;

    const nextBuyerStatus = nextBuyerRemaining === 0 ? "FILLED" : "PARTIALLY_FILLED";
    const nextSellerStatus = nextSellerRemaining === 0 ? "FILLED" : "PARTIALLY_FILLED";

    // Atomically persist the trade, settle balances, and update order records in DB
    await handleTradeMatch({
      buyerOrderId: order.orderId,
      sellerOrderId: bestAsk.orderId,
      buyerId: order.userId,
      sellerId: bestAsk.userId,
      market: order.market,
      price: bestAsk.price!,
      quantity: tradedQty,
      buyerRemaining: nextBuyerRemaining,
      buyerStatus: nextBuyerStatus,
      sellerRemaining: nextSellerRemaining,
      sellerStatus: nextSellerStatus,
    });

    // Update in-memory state
    order.remaining = nextBuyerRemaining;
    bestAsk.remaining = nextSellerRemaining;
    order.status = nextBuyerStatus;
    bestAsk.status = nextSellerStatus;

    if (bestAsk.remaining === 0) {
      book.asks.shift();
    }
  }

  if (order.remaining > 0 && order.type === "LIMIT") {
    book.bids.push(order);
    book.bids.sort((a, b) => (b.price ?? 0) - (a.price ?? 0));
  }
}

async function processSell(book: OrderBook, order: Order) {
  while (order.remaining > 0 && book.bids.length > 0) {
    const bestBid = book.bids[0];

    if (!bestBid) {
      break;
    }

    if (
      order.type === "LIMIT" &&
      bestBid.price !== undefined &&
      order.price !== undefined &&
      bestBid.price < order.price
    ) {
      break;
    }

    const tradedQty = Math.min(order.remaining, bestBid.remaining);

    console.log("SELL MATCH", {
      buyer: bestBid.userId,
      seller: order.userId,
      quantity: tradedQty
    });

    const nextBuyerRemaining = bestBid.remaining - tradedQty;
    const nextSellerRemaining = order.remaining - tradedQty;

    const nextBuyerStatus = nextBuyerRemaining === 0 ? "FILLED" : "PARTIALLY_FILLED";
    const nextSellerStatus = nextSellerRemaining === 0 ? "FILLED" : "PARTIALLY_FILLED";

    // Atomically persist the trade, settle balances, and update order records in DB
    await handleTradeMatch({
      buyerOrderId: bestBid.orderId,
      sellerOrderId: order.orderId,
      buyerId: bestBid.userId,
      sellerId: order.userId,
      market: order.market,
      price: bestBid.price!,
      quantity: tradedQty,
      buyerRemaining: nextBuyerRemaining,
      buyerStatus: nextBuyerStatus,
      sellerRemaining: nextSellerRemaining,
      sellerStatus: nextSellerStatus,
    });

    // Update in-memory state
    order.remaining = nextSellerRemaining;
    bestBid.remaining = nextBuyerRemaining;
    order.status = nextSellerStatus;
    bestBid.status = nextBuyerStatus;

    if (bestBid.remaining === 0) {
      book.bids.shift();
    }
  }

  if (order.remaining > 0 && order.type === "LIMIT") {
    book.asks.push(order);
    book.asks.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
  }
}

export async function processOrder(order: Order) {
  console.log("ORDER RECEIVED", {
    userId: order.userId,
    side: order.side,
    market: order.market
  });

  const book = getOrderBook(order.market);

  if (order.side === "BUY") {
    await processBuy(book, order);
  } else {
    await processSell(book, order);
  }
}
