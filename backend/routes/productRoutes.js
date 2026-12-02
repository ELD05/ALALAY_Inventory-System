"use strict";
const express = require("express");
const {
  getProducts,
  getProduct,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/productController");

const router = express.Router();

// /api/products
router.route("/").get(getProducts).post(createProduct);

// /api/products/:id
router.route("/:id").get(getProduct).put(updateProduct).delete(deleteProduct);

module.exports = router;
