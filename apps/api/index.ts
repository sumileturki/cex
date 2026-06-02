import { prisma } from "db";
import express from "express"
import cookieParser from "cookie-parser";

import authRoute from "./src/routes/auth.route"
import balanceRoute from "./src/routes/balance.route"
import orderRoute from "./src/routes/order.routes"


const app = express();

app.use(express.json());
app.use(cookieParser());
// app.use()

app.use("/api/auth", authRoute);
app.use("/api/v1", balanceRoute)
app.use("/api/v1", orderRoute)


app.listen(3000, ()=>{
    console.log("Server is listening at 3000");
    
})