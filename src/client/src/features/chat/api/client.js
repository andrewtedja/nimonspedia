import { axiosNode } from "@/lib/axios";

export const getRooms = async () => {
  const { data } = await axiosNode.get("/chat/rooms");
  return data?.data ?? data;
};

export const createRoom = async (storeId) => {
  const { data } = await axiosNode.post("/chat/rooms", { store_id: storeId });
  return data?.data ?? data;
};

export const getMessages = async (roomId) => {
  const { data } = await axiosNode.get(`/chat/rooms/${roomId}/messages`);
  return data?.data ?? data;
};

export const sendMessageApi = async ({ roomId, messageType = "text", content, productId, file }) => {
  if (file) {
    const form = new FormData();
    form.append("file", file);
    form.append("message_type", messageType);
    if (content) form.append("content", content);
    if (productId) form.append("product_id", productId);
    const { data } = await axiosNode.post(`/chat/rooms/${roomId}/messages`, form, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data?.data ?? data;
  }

  const payload = { message_type: messageType, content };
  if (productId) payload.product_id = productId;
  const { data } = await axiosNode.post(`/chat/rooms/${roomId}/messages`, payload);
  return data?.data ?? data;
};

export const getUserFeatureFlag = async (userId, featureName = "chat_enabled") => {
  const { data } = await axiosNode.get(`/users/${userId}/flags/${featureName}`);
  return data?.data ?? data;
};

export const registerPushSubscription = async (subscription) => {
  try {
    const { data } = await axiosNode.post("/push/subscribe", { subscription });
    return data?.data ?? data;
  } catch (err) {
    return null;
  }
};
