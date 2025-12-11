import db from "../config/db.js";

export const saveSubscription = async (userId, endpoint, p256dh, auth) => {
  try {
    await db.none(
      `INSERT INTO push_subscriptions (user_id, endpoint, p256dh_key, auth_key, created_at)
       VALUES ($1, $2, $3, $4, NOW())
       ON CONFLICT (endpoint) DO UPDATE SET p256dh_key = $3, auth_key = $4, created_at = NOW()`,
      [userId, endpoint, p256dh, auth]
    );
    return true;
  } catch (error) {
    console.error("Error saving push subscription:", error);
    throw error;
  }
};

export const getSubscriptionsByUserId = async (userId) => {
  try {
    const subscriptions = await db.any("SELECT * FROM push_subscriptions WHERE user_id = $1", [userId]);
    return subscriptions;
  } catch (error) {
    console.error("Error fetching subscriptions:", error);
    throw error;
  }
};

export const getSubscriptionByEndpoint = async (endpoint) => {
  try {
    const subscription = await db.oneOrNone("SELECT * FROM push_subscriptions WHERE endpoint = $1", [endpoint]);
    return subscription;
  } catch (error) {
    console.error("Error fetching subscription:", error);
    throw error;
  }
};

export const deleteSubscriptionByEndpoint = async (endpoint) => {
  try {
    await db.none("DELETE FROM push_subscriptions WHERE endpoint = $1", [endpoint]);
    return true;
  } catch (error) {
    console.error("Error deleting subscription:", error);
    throw error;
  }
};

export const deleteSubscriptionsByUserId = async (userId) => {
  try {
    await db.none("DELETE FROM push_subscriptions WHERE user_id = $1", [userId]);
    return true;
  } catch (error) {
    console.error("Error deleting user subscriptions:", error);
    throw error;
  }
};

export default {
  saveSubscription,
  getSubscriptionsByUserId,
  getSubscriptionByEndpoint,
  deleteSubscriptionByEndpoint,
  deleteSubscriptionsByUserId,
};
