"use strict";
const mongoose = require("mongoose");
const Product = require("../models/Product");

const notFound = (res) =>
  res.status(404).json({ success: false, message: "Product not found" });

const pickFields = (b = {}) => ({
  name: b.name,
  category: b.category,
  price: b.price,
  quantity: b.quantity,
});

exports.getProducts = async (req, res, next) => {
  try {
    const products = await Product.find().sort({ createdAt: 1 });
    res.status(200).json({ success: true, products });
  } catch (err) {
    next(err);
  }
};

exports.getProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res);
    res.status(200).json({ success: true, product });
  } catch (err) {
    next(err);
  }
};

exports.createProduct = async (req, res, next) => {
  try {
    const product = await Product.create(pickFields(req.body));
    res
      .status(201)
      .json({ success: true, message: "Product created", product });
  } catch (err) {
    next(err);
  }
};

exports.updateProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const product = await Product.findById(req.params.id);
    if (!product) return notFound(res);
    product.set(pickFields(req.body));
    await product.save();
    res
      .status(200)
      .json({ success: true, message: "Product updated", product });
  } catch (err) {
    next(err);
  }
};

exports.deleteProduct = async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return notFound(res);
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return notFound(res);
    res.status(200).json({ success: true, message: "Product deleted" });
  } catch (err) {
    next(err);
  }
};
