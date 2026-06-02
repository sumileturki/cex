import express from "express"
import { authMiddleware } from "../middleware/auth.middleware";
import { addOrder } from "../controller/order.controller";

const router = express.Router();

router.post("/create-order", authMiddleware, addOrder);


export default router;