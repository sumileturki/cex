import { prisma } from "db";
import express from "express"
import cookieParser from "cookie-parser";

import authRoute from "./src/routes/auth.route"
const app = express();

app.use(express.json());
app.use(cookieParser());
// app.use()

app.use("/api/auth", authRoute);


app.listen(3000, ()=>{
    console.log("Server is listening at 3000");
    
})