"use strict";
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Routes
app.use("/api", authRoutes); // POST /api/login
app.use("/api/products", productRoutes); // CRUD /api/products

// Error handler
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ success: false, message: "Invalid JSON in request body" });
  }
  // Mongoose validation errors (e.g. missing name, negative price)
  if (err.name === "ValidationError") {
    const message = Object.values(err.errors)[0].message;
    return res.status(400).json({ success: false, message });
  }
  // Wrong data type (e.g. price: "abc")
  if (err.name === "CastError") {
    return res
      .status(400)
      .json({ success: false, message: `Invalid value for ${err.path}` });
  }
  // Duplicate unique value (e.g. same username)
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "That value already exists" });
  }
  console.error(err);
  res.status(500).json({ success: false, message: "Server error" });
});

// Connect to MongoDB first, then start the server
connectDB()
  .then(() => {
    app.listen(PORT, () =>
      console.log(`Server running at http://localhost:${PORT}`),
    );
  })
  .catch((err) => {
    console.error("Could not connect to MongoDB:", err.message);
    process.exit(1);
  });
