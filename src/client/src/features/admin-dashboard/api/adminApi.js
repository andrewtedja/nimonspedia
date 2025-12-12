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
		const res = await axiosNode.put(`admin/users/${userId}/flags`, { flags });
		return res.data.data;
	},

	getGlobalFlags: async () => {
		const res = await axiosNode.get("/admin/global-flags");
		return res.data.data;
	},

	updateGlobalFlag: async (featureName, isEnabled, reason) => {
		const res = await axiosNode.patch(`/admin/global-flags/${featureName}`, {
			is_enabled: isEnabled,
			reason: reason,
		});
		return res.data.data;
	},
};
