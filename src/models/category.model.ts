import mongoose, { Schema, model } from "mongoose";
import { ICategory } from "../lib/data-types";

const categorySchema = new Schema<ICategory>(
  {
    name: { type: String, required: true, unique: true, trim: true },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    icon: { type: String, trim: true },
  },
  { timestamps: true },
);

export const CategoryModel = model<ICategory>("Category", categorySchema);

export default CategoryModel;
