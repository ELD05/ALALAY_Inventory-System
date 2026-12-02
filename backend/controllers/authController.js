"use strict";
const User = require("../models/User");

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
