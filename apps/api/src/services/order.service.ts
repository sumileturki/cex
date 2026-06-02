import { orderQueue } from "../queues/order.queue";

interface Order{
    userId:String,
    market:String,
    side: String,
    type: String,
    price:Number,
    quantity:Number

}
export const createOrder = async(order:Order)=>{

     const job =
    await orderQueue.add(
      "CREATE_ORDER",
      order
    );

  return {
    jobId: job.id,
    status: "QUEUED"

  };

} 