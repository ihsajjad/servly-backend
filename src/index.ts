/**
 * Title: Servly Index File
 * Description: This file serves as the entry point for the Node.js Express application. It initializes the server and sets up routing and middleware.
 * Project Name : Servly Backend
 * Author: MD Iftekher Hossen Sajjad
 * website: https://ihsajjad.dev
 * Date: 22/12/2026
 */

import bodyParser from "body-parser";
import cors from "cors";
import dotenv from "dotenv";
import "dotenv/config";
import express from "express";
import helmet from "helmet";
import path from "path";
import cookieParser from "cookie-parser";

/* ROUTE IMPORTS*/
import { userRoutes } from "./routes/user.routes";
import { providerRoutes } from "./routes/provider.routes";
import { globalRoutes } from "./routes/global.routes";
import { connectCloudinary } from "./config/cloudinary.config";
import { dbConnect } from "./config/db.config";

/* CONFIGURATIONS*/
dotenv.config();
const app = express();

/* 1. DISABLE ETAG HERE */
app.disable("etag");

/* MIDDLEWARE */
app.use(cookieParser()); // must be BEFORE the routes
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true }));
app.use(helmet());
app.use(helmet.crossOriginResourcePolicy({ policy: "cross-origin" }));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true, limit: "50mb" }));

const allowedOrigins = [
  process.env.BASE_CLIENT as string,
  process.env.Local_Host as string,
];

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.static(path.join(__dirname, "public")));

app.use((req, res, next) => {
  res.header("Vary", "Origin");
  next();
});

dbConnect(); // CONNECT DB
connectCloudinary(); //CONNECT CLOUDINARY

/* ROUTES */
app.use("/api/user", userRoutes);
app.use("/api/provider", providerRoutes);
app.use("/api/global", globalRoutes);

/* SERVER */
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server is running on port : ${port}`));
