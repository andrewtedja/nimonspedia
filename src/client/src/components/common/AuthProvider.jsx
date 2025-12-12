import React from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { axiosPhp } from "@/lib/axios";
import { AuthContext } from "@/contexts/AuthContext";

export const AuthProvider = ({ children }) => {
	const queryClient = useQueryClient();

	const getUserProfile = async () => {
		const { data } = await axiosPhp.get("/auth/self");
		return data;
	};
	const {
		data: user,
		isLoading,
		_isError,
		_refetch,
	} = useQuery({
		queryKey: ["authUser"],
		queryFn: async () => {
			try {
				const regularUser = await getUserProfile();
				return regularUser.data;
			} catch (err) {
				console.log(err);
				return null;
			}
		},
		retry: false,
		refetchOnWindowFocus: false,
		staleTime: 1000 * 60 * 5, // cache user data selama 5 menit
	});

	const logout = async () => {
		try {
			await axiosPhp.post("/auth/logout");
			queryClient.setQueryData(["authUser"], null);
			queryClient.invalidateQueries(["authUser"]);
		} catch (err) {
			console.error("Logout error:", err);
		}
	};

	const value = {
		user,
		isLoading,
		isAuthenticated: !!user,
		logout,
	};

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
