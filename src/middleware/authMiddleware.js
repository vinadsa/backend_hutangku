const { findUserById } = require("../models/userModel");

async function authMiddleware(req, res, next) {
  const userIdHeader = req.header("x-user-id");

  if (!userIdHeader) {
    return res.status(401).json({
      message: "Header X-User-Id wajib dikirim untuk akses API",
    });
  }

  const userId = Number(userIdHeader);
  if (Number.isNaN(userId)) {
    return res.status(400).json({ message: "X-User-Id harus berupa angka" });
  }

  try {
    const user = await findUserById(userId);
    if (!user) {
      return res.status(401).json({ message: "User tidak ditemukan" });
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
}

module.exports = authMiddleware;
