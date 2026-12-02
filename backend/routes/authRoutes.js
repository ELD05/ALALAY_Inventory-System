"use strict";
const express = require("express");
const { login } = require("../controllers/authController");

const router = express.Router();

// /api/login
router.post("/login", login);

module.exports = router;
