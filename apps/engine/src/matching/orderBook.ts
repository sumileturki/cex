export type Order = {
  orderId: string;

  userId: string;

  market: string;

  side: "BUY" | "SELL";

  type: "LIMIT" | "MARKET";

  price?: number;

  quantity: number;

  remaining: number;

  status:
    | "OPEN"
    | "PARTIALLY_FILLED"
    | "FILLED"
    | "CANCELLED";

  createdAt: Date;
};

export type OrderBook = {
  bids: Order[];
  asks: Order[];
};

export const orderBooks: Record<
  string,
  OrderBook
> = {};

export function  getOrderBook(
  market: string
): OrderBook {

  if (!orderBooks[market]) {

    orderBooks[market] = {
      bids: [],
      asks: []
    };

  }

  return orderBooks[market];
}
