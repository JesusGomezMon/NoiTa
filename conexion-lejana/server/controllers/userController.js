import User from "../models/User.js";

export const searchUsers = async (req, res) => {
  try {
    const { email } = req.query;
    if (!email || email.length < 2) {
      return res.status(400).json({ message: "Proporciona al menos 2 caracteres para buscar" });
    }
    const users = await User.find({
      email: { $regex: email, $options: "i" },
      _id: { $ne: req.user._id },
      $or: [{ coupleId: { $exists: false } }, { coupleId: null }]
    })
      .select("name email city")
      .limit(10);
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
