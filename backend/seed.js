"use strict";
require("dotenv").config();
const fs = require("fs");
const path = require("path");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const Product = require("./models/Product");
const User = require("./models/User");

const readJson = (file) =>
  JSON.parse(fs.readFileSync(path.join(__dirname, file), "utf8"));

async function seed() {
  await connectDB();

  // Drop the old numeric "id"; MongoDB gives each record its own _id
  const products = readJson("products.json").map(({ id, ...rest }) => rest);
  const users = readJson("users.json");

  await Product.deleteMany({});
  await User.deleteMany({});

  await Product.insertMany(products);
  await User.create(users); // create() runs the password-hashing hook

  console.log(`Seeded ${products.length} products and ${users.length} users.`);
}

seed()
  .catch((err) => {
    console.error("Seeding failed:", err.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
