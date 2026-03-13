import SurpriseMessage from "../models/SurpriseMessage.js";
import Couple from "../models/Couple.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notificationService.js";
import { checkAndAssignBadges } from "../utils/badgeService.js";

export const getSurprises = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja" });
    }
    const surprises = await SurpriseMessage.find({
      coupleId: user.coupleId,
      $or: [{ senderId: req.user._id }, { receiverId: req.user._id }]
    })
      .populate("senderId", "name avatar")
      .populate("receiverId", "name avatar")
      .sort({ unlockDate: 1 });
    res.json(surprises);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createSurprise = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user.coupleId) {
      return res.status(400).json({ message: "Necesitas tener pareja" });
    }
    const couple = await Couple.findById(user.coupleId);
    const receiverId = couple.user1.toString() === req.user._id.toString() ? couple.user2 : couple.user1;
    const surprise = await SurpriseMessage.create({
      ...req.body,
      coupleId: user.coupleId,
      senderId: req.user._id,
      receiverId
    });
    await checkAndAssignBadges(user.coupleId);
    res.status(201).json(surprise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const openSurprise = async (req, res) => {
  try {
    const surprise = await SurpriseMessage.findById(req.params.id);
    if (!surprise) return res.status(404).json({ message: "Mensaje sorpresa no encontrado" });
    if (surprise.receiverId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Solo el destinatario puede abrirlo" });
    }
    if (surprise.opened) {
      return res.status(400).json({ message: "Ya fue abierto" });
    }
    const now = new Date();
    const unlockDate = new Date(surprise.unlockDate);
    if (now < unlockDate) {
      return res.status(400).json({ message: "Aún no puedes abrir este mensaje. Fecha de desbloqueo: " + unlockDate.toLocaleDateString() });
    }
    surprise.opened = true;
    await surprise.save();
    await checkAndAssignBadges(surprise.coupleId);
    await createNotification(surprise.senderId, "surprise_opened", "Tu mensaje sorpresa fue abierto");
    res.json(surprise);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
