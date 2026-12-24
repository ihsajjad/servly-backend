import mongoose from "mongoose";
import { UserType } from "../lib/data-types";

const UserSchema = new mongoose.Schema<UserType>(
  {
    avatar: { type: String },
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String },
    isBlocked: { type: Boolean, default: false },
    role: {
      type: String,
      enum: ["CUSTOMER", "PROVIDER", "ADMIN"],
      required: true,
    },
  },
  { timestamps: true },
);

const UserModel = mongoose.model("User", UserSchema);

export default UserModel;
