import webpush from "web-push";
import * as pushRepository from "../repositories/pushRepository.js";
import pushConfig from "../config/push.js";

webpush.setVapidDetails(pushConfig.vapid.subject, pushConfig.vapid.publicKey, pushConfig.vapid.privateKey);

export const getVapidPublicKey = () => {
  return pushConfig.vapid.publicKey;
};

export const sendNotification = async (subscription, payload) => {
  try {
    const subscriptionObject = {
      endpoint: subscription.endpoint,
      keys: {
        p256dh: subscription.p256dh_key,
        auth: subscription.auth_key,
      },
    };

    const result = await webpush.sendNotification(subscriptionObject, JSON.stringify(payload));

    return result;
  } catch (error) {
    if (error.statusCode === 410 || error.statusCode === 404) {
      console.log(`Removing invalid subscription: ${subscription.endpoint}`);
      await pushRepository.deleteSubscriptionByEndpoint(subscription.endpoint);
    }
    throw error;
  }
};

export const notifyUser = async (userId, payload) => {
  try {
    const subscriptions = await pushRepository.getSubscriptionsByUserId(userId);

    if (!subscriptions || subscriptions.length === 0) {
      console.log(`No subscriptions found for user ${userId}`);
      return { sent: 0, failed: 0 };
    }

    let sent = 0;
    let failed = 0;

    for (const subscription of subscriptions) {
      try {
        await sendNotification(subscription, payload);
        sent++;
      } catch (error) {
        console.error(`Failed to send notification to ${subscription.endpoint}:`, error.message);
        failed++;
      }
    }

    return { sent, failed, total: subscriptions.length };
  } catch (error) {
    console.error("Error notifying user:", error);
    throw error;
  }
};

export default {
  getVapidPublicKey,
  sendNotification,
  notifyUser,
};
