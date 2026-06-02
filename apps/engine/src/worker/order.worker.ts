import { Worker } from "bullmq";
import { connection } from "../lib/redis";
import { processOrder } from "../matching/processOrder";

new Worker(
  "orders",
  async (job) => {

    const order = {
      ...job.data,

      remaining:
        job.data.quantity,

      status: "OPEN",

      createdAt:
        new Date()
    };

    await processOrder(order);

  },
  {
    connection
  }
);