import { axiosNode, axiosPhp } from "@/lib/axios";

export const adminApi = {
	getUsers: async (params) => {
		const res = await axiosNode.get("/admin/users", { params });
		return res.data.data;
	},

	getUserFlags: async (userId) => {
		const res = await axiosNode.get(`/admin/users/${userId}/flags`);
		return res.data.data;
	},

	updatedUserFlags: async (userId, flags) => {
		const res = await axiosNode.post(`admin/users/${userId}/flags`, { flags });
		return res.data.data;
	},
};
