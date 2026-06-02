import express from "express"
import { authMiddleware } from "../middleware/auth.middleware";
import { deposit, getBalance } from "../controller/balance.controller";

const router = express.Router();

router.get("/balance", authMiddleware, getBalance);
router.post("/balance", authMiddleware, deposit);


export default router;