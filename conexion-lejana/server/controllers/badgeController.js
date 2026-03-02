import Couple from "../models/Couple.js";
import User from "../models/User.js";

export const getBadges = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.json([]);
    }
    const couple = await Couple.findById(user.coupleId).populate("badges");
    res.json(couple.badges || []);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
