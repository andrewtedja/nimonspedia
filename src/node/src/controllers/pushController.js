import * as pushService from "../services/pushService.js";
import * as pushRepository from "../repositories/pushRepository.js";

export const getVapidPublicKey = async (req, res, next) => {
  try {
    const publicKey = pushService.getVapidPublicKey();

    if (!publicKey || publicKey.includes("your-vapid")) {
      return res.status(503).json({
        success: false,
        message: "VAPID keys are not configured. Generate keys using: npx web-push generate-vapid-keys",
      });
    }

    res.status(200).json({
      success: true,
      data: {
        publicKey,
      },
    });
  } catch (error) {
    next(error);
  }
};

export const subscribe = async (req, res, next) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No user session found",
      });
    }

    const { subscription } = req.body;

    if (!subscription || !subscription.endpoint || !subscription.keys) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription payload. Required: subscription.endpoint and subscription.keys (p256dh, auth)",
      });
    }

    const { endpoint, keys } = subscription;
    const { p256dh, auth } = keys;

    if (!p256dh || !auth) {
      return res.status(400).json({
        success: false,
        message: "Invalid subscription keys. Required: p256dh and auth",
      });
    }

    await pushRepository.saveSubscription(userId, endpoint, p256dh, auth);

    res.status(201).json({
      success: true,
      message: "Push subscription saved successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const unsubscribe = async (req, res, next) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        message: "Unauthorized: No user session found",
      });
    }

    const { endpoint } = req.body;

    if (!endpoint) {
      return res.status(400).json({
        success: false,
        message: "Missing endpoint in request body",
      });
    }

    await pushRepository.deleteSubscriptionByEndpoint(endpoint);

    res.status(200).json({
      success: true,
      message: "Push subscription removed successfully",
    });
  } catch (error) {
    next(error);
  }
};

export default {
  getVapidPublicKey,
  subscribe,
  unsubscribe,
};
