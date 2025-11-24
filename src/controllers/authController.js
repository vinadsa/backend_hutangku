const bcrypt = require("bcrypt");
const {
  findUserByEmail,
  createUser,
} = require("../models/userModel");

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone_number: user.phone_number,
    created_at: user.created_at,
  };
}

async function register(req, res, next) {
  try {
    const { name, email, password, phone_number: phoneNumber } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Nama, email, dan password wajib diisi",
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: "Password minimal 6 karakter",
      });
    }

    const existing = await findUserByEmail(email);
    if (existing) {
      return res.status(409).json({ message: "Email sudah terdaftar" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newUser = await createUser({
      name: name.trim(),
      email: email.trim(),
      phoneNumber: phoneNumber || null,
      passwordHash,
    });

    return res.status(201).json({
      message: "Registrasi berhasil",
      data: sanitizeUser(newUser),
      instructions:
        "Gunakan header X-User-Id dengan nilai id user ini untuk mengakses endpoint lain",
    });
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email dan password wajib diisi" });
    }

    const user = await findUserByEmail(email.trim());
    if (!user) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: "Email atau password salah" });
    }

    return res.status(200).json({
      message: "Login berhasil",
      data: sanitizeUser(user),
      instructions:
        "Gunakan header X-User-Id dengan nilai id user ini untuk mengakses endpoint lain",
    });
  } catch (error) {
    return next(error);
  }
}

module.exports = {
  register,
  login,
};
