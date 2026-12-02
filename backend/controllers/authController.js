"use strict";
const User = require("../models/User");

async function verifyAdmin(username, password) {
  if (
    typeof username !== "string" ||
    username.trim() !== "admin" ||
    typeof password !== "string" ||
    !password
  ) {
    return false;
  }

  const admin = await User.findOne({ username: "admin" }).select("+password");
  return Boolean(admin && (await admin.checkPassword(password)));
}

exports.login = async (req, res, next) => {
  try {
    const { username, password } = req.body || {};

    if (
      !username ||
      !password ||
      typeof username !== "string" ||
      typeof password !== "string"
    ) {
      return res
        .status(400)
        .json({ success: false, message: "Username and password are required" });
    }

    const user = await User.findOne({ username: username.trim() }).select(
      "+password",
    );
    if (!user || !(await user.checkPassword(password))) {
      return res
        .status(401)
        .json({ success: false, message: "Invalid username or password" });
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      user: { username: user.username },
    });
  } catch (err) {
    next(err);
  }
};

exports.register = async (req, res, next) => {
  try {
    const { username, password, confirmPassword } = req.body || {};

    if (!username || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Username and password are required" });
    }
    if (typeof username !== "string" || typeof password !== "string") {
      return res
        .status(400)
        .json({ success: false, message: "Invalid registration details" });
    }
    if (username.trim().toLowerCase() === "admin") {
      return res
        .status(409)
        .json({ success: false, message: "That username is reserved" });
    }
    if (password.length < 6) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 6 characters" });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return res
        .status(400)
        .json({ success: false, message: "Passwords do not match" });
    }

    const existingUser = await User.findOne({ username: username.trim() });
    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "That username is already taken" });
    }

    const user = await User.create({ username: username.trim(), password });
    res.status(201).json({
      success: true,
      message: "Registration successful",
      user: { username: user.username },
    });
  } catch (err) {
    next(err);
  }
};

exports.listAccounts = async (req, res, next) => {
  try {
    const { adminUsername, adminPassword } = req.body || {};
    if (!(await verifyAdmin(adminUsername, adminPassword))) {
      return res
        .status(401)
        .json({ success: false, message: "Admin credentials are invalid" });
    }

    const accounts = await User.find()
      .select("username createdAt")
      .sort({ username: 1 })
      .lean();

    res.status(200).json({
      success: true,
      accounts: accounts.map((account) => ({
        id: account._id.toString(),
        username: account.username,
        createdAt: account.createdAt,
      })),
    });
  } catch (err) {
    next(err);
  }
};

exports.deleteAccount = async (req, res, next) => {
  try {
    const { adminUsername, adminPassword } = req.body || {};
    if (!(await verifyAdmin(adminUsername, adminPassword))) {
      return res
        .status(401)
        .json({ success: false, message: "Admin credentials are invalid" });
    }

    const account = await User.findById(req.params.id);
    if (!account) {
      return res
        .status(404)
        .json({ success: false, message: "User account not found" });
    }
    if (account.username.toLowerCase() === "admin") {
      return res
        .status(400)
        .json({ success: false, message: "The admin account cannot be deleted" });
    }

    await account.deleteOne();
    res
      .status(200)
      .json({ success: true, message: "User account deleted successfully" });
  } catch (err) {
    next(err);
  }
};

exports.updateAccount = async (req, res, next) => {
  try {
    const { adminUsername, adminPassword, username, newPassword } =
      req.body || {};
    if (!(await verifyAdmin(adminUsername, adminPassword))) {
      return res
        .status(401)
        .json({ success: false, message: "Admin credentials are invalid" });
    }
    if (typeof username !== "string" || !username.trim()) {
      return res
        .status(400)
        .json({ success: false, message: "A username is required" });
    }
    if (
      newPassword !== undefined &&
      (typeof newPassword !== "string" ||
        (newPassword.length > 0 && newPassword.length < 6))
    ) {
      return res.status(400).json({
        success: false,
        message: "A new password must be at least 6 characters",
      });
    }
    if (username.trim().toLowerCase() === "admin") {
      return res
        .status(409)
        .json({ success: false, message: "That username is reserved" });
    }

    const account = await User.findById(req.params.id);
    if (!account) {
      return res
        .status(404)
        .json({ success: false, message: "User account not found" });
    }
    if (account.username.toLowerCase() === "admin") {
      return res
        .status(400)
        .json({ success: false, message: "The admin account cannot be edited" });
    }

    const existingAccount = await User.findOne({
      username: username.trim(),
      _id: { $ne: account._id },
    });
    if (existingAccount) {
      return res
        .status(409)
        .json({ success: false, message: "That username is already taken" });
    }

    account.username = username.trim();
    if (newPassword) account.password = newPassword;
    await account.save();

    res.status(200).json({
      success: true,
      message: "User account updated successfully",
      user: { id: account.id, username: account.username },
    });
  } catch (err) {
    next(err);
  }
};
