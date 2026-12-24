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
import { v2 as cloudinary } from "cloudinary";

/* ROUTE IMPORTS*/
import mongoose from "mongoose";
import { userRoutes } from "./routes/user.routes";
import { providerRoutes } from "./routes/provider.routes";
import { uploadFileToCloudinary } from "./controllers/global.controllers";
import { upload } from "./lib/utils";
import { validateToken } from "./middlewares/validateToken.middleware";
import { globalRoutes } from "./routes/global.routes";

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

// MONGOOSE CONNECTION
mongoose
  .connect(process.env.MONGODB_URI as string, { dbName: process.env.DB_NAME })
  .then(() => console.log(`DB is connected ${process.env.DB_NAME}`))
  .catch((err) =>
    console.error(`${process.env.DB_NAME} connection error:`, err),
  );

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_SECRET_KEY,
});

/* ROUTES */
app.use("/api/user", userRoutes);
app.use("/api/provider", providerRoutes);
app.use("/api/global", globalRoutes);

/* SERVER */
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`Server is running on port : ${port}`));
