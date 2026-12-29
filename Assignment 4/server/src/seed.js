import dotenv from "dotenv";
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import Product from "./models/Product.js";
import { seedProducts } from "./data/seedData.js";

dotenv.config();

async function seed() {
  await connectDB();

  for (const item of seedProducts) {
    await Product.findOneAndUpdate(
      { slug: item.slug },
      { $set: item },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );
  }

  const total = await Product.countDocuments();
  console.log(`Seed complete. Total products in database: ${total}`);
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error("Seed failed:", err.message);
  process.exit(1);
});
