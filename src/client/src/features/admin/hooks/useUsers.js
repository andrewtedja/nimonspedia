import { useQuery } from "@tanstack/react-query";
import { adminApi } from "../../admin-dashboard/api/adminApi";

export const useUsers = (search, role, page, limit) => {
	return useQuery({
		queryKey: ["admin-users", search, role, page, limit],
		queryFn: () => adminApi.getUsers({ search, role, page, limit }),
	});
};
