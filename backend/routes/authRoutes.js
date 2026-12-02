"use strict";
const express = require("express");
const {
  login,
  register,
  listAccounts,
  deleteAccount,
  updateAccount,
} = require("../controllers/authController");

const router = express.Router();

// /api/login
router.post("/login", login);
router.post("/register", register);
router.post("/admin/accounts", listAccounts);
router.delete("/admin/accounts/:id", deleteAccount);
router.put("/admin/accounts/:id", updateAccount);

module.exports = router;
