import { dbConnect } from "../config/db.config";
import CategoryModel from "../models/category.model";
import dotenv from "dotenv";

const categories = [
  { name: "Plumbing", slug: "plumbing", icon: "🔧" },
  { name: "Electrical", slug: "electrical", icon: "⚡" },
  { name: "Computer Repair", slug: "computer-repair", icon: "💻" },
  { name: "AC Servicing", slug: "ac-servicing", icon: "❄️" },
  { name: "Cleaning", slug: "cleaning", icon: "🧹" },
  { name: "Appliance Repair", slug: "appliance-repair", icon: "🔌" },
];

(async () => {
  dotenv.config();
  await dbConnect();
  for (const c of categories) {
    await CategoryModel.updateOne(
      { slug: c.slug },
      { $set: c },
      { upsert: true },
    );
  }
  console.log("✅ Categories seeded");
  process.exit(0);
})();
