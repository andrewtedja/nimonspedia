import { axiosPhp } from "@/lib/axios";

export const getRooms = async () => {
  const { data } = await axiosPhp.get("/chat/rooms");
  return data?.data ?? data;
};

export const createRoom = async (storeId) => {
  const { data } = await axiosPhp.post("/chat/rooms", { store_id: storeId });
  return data?.data ?? data;
};

export const getMessages = async (storeId, buyerId) => {
  const { data } = await axiosPhp.get(`/chat/${storeId}/${buyerId}/messages`);
  return data?.data ?? data;
};

export const sendMessageApi = async ({ storeId, buyerId, messageType = "text", content, productId, file }) => {
  if (file) {
    const form = new FormData();
    form.append("file", file);
    form.append("message_type", messageType);
    if (content) form.append("content", content);
    if (productId) form.append("product_id", productId);
    const { data } = await axiosPhp.post(`/chat/${storeId}/${buyerId}/messages`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data?.data ?? data;
  }

  const payload = { message_type: messageType, content: content || "" };
  if (productId) payload.product_id = productId;
  const { data } = await axiosPhp.post(`/chat/${storeId}/${buyerId}/messages`, payload);
  return data?.data ?? data;
};

export const markRoomRead = async (storeId, buyerId) => {
  const { data } = await axiosPhp.post(`/chat/${storeId}/${buyerId}/read`);
  return data?.data ?? data;
};

export const getUserFeatureFlag = async (userId, featureName = "chat_enabled") => {
  const { data } = await axiosPhp.get(`/users/${userId}/flags/${featureName}`);
  return data?.data ?? data;
};

export const registerPushSubscription = async (subscription) => {
  try {
    const { data } = await axiosPhp.post("/push/subscribe", { subscription });
    return data?.data ?? data;
  } catch {
    return null;
  }
};
