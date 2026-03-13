import Couple from "../models/Couple.js";
import CoupleRequest from "../models/CoupleRequest.js";
import User from "../models/User.js";
import { createNotification } from "../utils/notificationService.js";

export const requestCouple = async (req, res) => {
  try {
    const { toUserId } = req.body;
    const fromUserId = req.user._id;

    if (!toUserId) {
      return res.status(400).json({ message: "toUserId requerido" });
    }
    if (fromUserId.toString() === toUserId) {
      return res.status(400).json({ message: "No puedes enviarte solicitud a ti mismo" });
    }

    const fromUser = await User.findById(fromUserId);
    if (fromUser.coupleId) {
      return res.status(400).json({ message: "Ya perteneces a una pareja" });
    }

    const toUser = await User.findById(toUserId);
    if (!toUser) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }
    if (toUser.coupleId) {
      return res.status(400).json({ message: "Ese usuario ya tiene pareja" });
    }

    const existing = await CoupleRequest.findOne({
      fromUserId,
      toUserId,
      status: "pending"
    });
    if (existing) {
      return res.status(400).json({ message: "Ya enviaste una solicitud pendiente" });
    }

    const request = await CoupleRequest.create({
      fromUserId,
      toUserId,
      status: "pending"
    });

    await createNotification(toUserId, "couple_request", `${fromUser.name} te envió una solicitud de pareja`);

    res.status(201).json(request);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const acceptCouple = async (req, res) => {
  try {
    const { requestId } = req.body;
    const userId = req.user._id;

    const request = await CoupleRequest.findById(requestId).populate("fromUserId");
    if (!request || request.status !== "pending") {
      return res.status(404).json({ message: "Solicitud no encontrada o ya procesada" });
    }
    if (request.toUserId.toString() !== userId.toString()) {
      return res.status(403).json({ message: "No puedes aceptar esta solicitud" });
    }

    const fromUser = await User.findById(request.fromUserId);
    const toUser = await User.findById(request.toUserId);

    if (fromUser.coupleId || toUser.coupleId) {
      return res.status(400).json({ message: "Uno de los usuarios ya tiene pareja" });
    }

    const couple = await Couple.create({
      user1: request.fromUserId,
      user2: request.toUserId,
      anniversaryDate: new Date()
    });

    fromUser.coupleId = couple._id;
    toUser.coupleId = couple._id;
    await fromUser.save();
    await toUser.save();

    request.status = "accepted";
    await request.save();

    await createNotification(request.fromUserId, "couple_accepted", `${toUser.name} aceptó tu solicitud de pareja`);

    res.json(couple);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getPendingRequests = async (req, res) => {
  try {
    const requests = await CoupleRequest.find({
      toUserId: req.user._id,
      status: "pending"
    }).populate("fromUserId", "name email avatar city");
    res.json(requests);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getMyCouple = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: "coupleId",
      populate: [
        { path: "user1", select: "name email avatar city" },
        { path: "user2", select: "name email avatar city" }
      ]
    });
    if (!user.coupleId) {
      return res.status(404).json({ message: "No tienes pareja" });
    }
    res.json(user.coupleId);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
