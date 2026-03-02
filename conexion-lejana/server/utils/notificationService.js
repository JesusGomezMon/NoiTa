import Notification from "../models/Notification.js";

/**
 * Crea una notificación en BD
 * Para push real se integraría Firebase Cloud Messaging
 */
export const createNotification = async (userId, type, message) => {
  const notification = await Notification.create({
    userId,
    type,
    message
  });
  // TODO: Enviar push con Firebase si el usuario tiene pushToken
  return notification;
};
