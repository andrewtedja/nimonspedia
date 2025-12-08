import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "../../admin-dashboard/api/adminApi";

export const useGlobalFlags = () => {
	return useQuery({
		queryKey: ["global-flags"],
		queryFn: adminApi.getGlobalFlags,
	});
};

export const useUpdateGlobalFlag = () => {
	const queryClient = useQueryClient();

	return useMutation({
		mutationFn: ({ featureName, isEnabled }) =>
			adminApi.updateGlobalFlag(featureName, isEnabled),
		onSuccess: () => {
			queryClient.invalidateQueries({ queryKey: ["global-flags"] });
		},
	});
};
