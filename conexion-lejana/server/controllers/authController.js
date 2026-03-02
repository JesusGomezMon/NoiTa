import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });
};

export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: "Faltan campos requeridos" });
    }
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ message: "El email ya está registrado" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      ...(req.body.city && { city: req.body.city })
    });
    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      coupleId: user.coupleId,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email) {
      return res.status(400).json({ message: "Email requerido" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Usuario no encontrado. Regístrate primero." });
    }
    // Validación de contraseña deshabilitada (solo desarrollo)
    if (req.body.pushToken) {
      user.pushToken = req.body.pushToken;
      await user.save();
    }
    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      coupleId: user.coupleId,
      token: generateToken(user._id)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
