import { useState, useEffect } from "react";
import { axiosNode } from "@/lib/axios";
import { useQuery } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/AdminLayout";
import { UserFlagsModal } from "@/components/admin/UserFlagsModal";
import { useUsers } from "../../features/admin/hooks/useUsers";
import Toast from "@/components/ui/Toast";
import { useToast } from "@/hooks/useToast";

export default function UserManagementPage() {
	const [searchInput, setSearchInput] = useState("");
	const [search, setSearch] = useState("");
	const [roleFilter, setRoleFilter] = useState("");
	const [page, setPage] = useState(1);
	const [selectedUser, setSelectedUser] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const limit = 8;

	const { toast, showToast, hideToast } = useToast();

	// debounce 300ms
	useEffect(() => {
		const timer = setTimeout(() => {
			setSearch(searchInput);
			setPage(1);
		}, 300);
		return () => clearTimeout(timer);
	}, [searchInput]);

	// pagination, filter, dll
	const { data, isLoading, error, refetch } = useUsers(
		search,
		roleFilter,
		page,
		limit
	);
	const handleOpenModal = (user) => {
		setSelectedUser(user);
		setIsModalOpen(true);
	};

	const formatDate = (d) =>
		new Date(d).toLocaleDateString("id-ID", {
			day: "2-digit",
			month: "short",
			year: "numeric",
		});

	const filters = [
		{ label: "All", value: "" },
		{ label: "Buyer", value: "BUYER" },
		{ label: "Seller", value: "SELLER" },
	];

	return (
		<AdminLayout>
			<div className="p-6 md:p-8">
				<div className="mb-6">
					<h1 className="text-2xl font-bold">User Management</h1>
					<p className="text-sm text-slate-500 mt-1">
						Manage users and their feature access
					</p>
				</div>

				<div className="bg-white rounded border">
					<div className="p-4 border-b">
						<div className="flex flex-col lg:flex-row gap-3">
							<input
								type="text"
								placeholder="Search by name or email..."
								value={searchInput}
								onChange={(e) => setSearchInput(e.target.value)}
								className="
                                    flex-1 px-4 py-2 rounded-md
                                    bg-white
                                    border border-neutral-300
                                    transition-all
                                    outline-none
                                "
							/>

							<div className="flex gap-2">
								{filters.map(({ label, value }) => (
									<button
										key={value}
										onClick={() => {
											setRoleFilter(value);
											setPage(1);
										}}
										className={`px-4 py-2 rounded text-sm font-medium ${
											roleFilter === value
												? "bg-[#03AC0E] text-white"
												: "bg-slate-100 hover:bg-slate-200"
										}`}
									>
										{label}
									</button>
								))}
							</div>
						</div>
					</div>

					<div className="overflow-x-auto">
						{isLoading ? (
							<div className="p-12 text-center text-slate-500">
								<div className="inline-block w-8 h-8 border-4 border-slate-200 border-t-[#03AC0E] rounded-full animate-spin"></div>
								<p className="mt-3">Loading...</p>
							</div>
						) : error ? (
							<div className="p-12 text-center text-red-500">
								Failed to load users
							</div>
						) : (
							<>
								<table className="w-full text-sm">
									<thead className="bg-slate-50 border-b">
										<tr>
											<th className="px-4 py-3 text-left font-semibold text-slate-600">
												ID
											</th>
											<th className="px-4 py-3 text-left font-semibold text-slate-600">
												Name
											</th>
											<th className="hidden md:table-cell px-4 py-3 text-left font-semibold text-slate-600">
												Email
											</th>
											<th className="hidden lg:table-cell px-4 py-3 text-left font-semibold text-slate-600">
												Role
											</th>
											<th className="hidden lg:table-cell px-4 py-3 text-left font-semibold text-slate-600">
												Balance
											</th>
											<th className="hidden xl:table-cell px-4 py-3 text-left font-semibold text-slate-600">
												Joined
											</th>
											<th className="px-4 py-3 text-left font-semibold text-slate-600">
												Actions
											</th>
										</tr>
									</thead>
									<tbody className="divide-y">
										{data?.users.map((user) => (
											<tr key={user.user_id} className="hover:bg-slate-50">
												<td className="px-4 py-3 font-medium">
													{user.user_id}
												</td>
												<td className="px-4 py-3">
													<div className="font-semibold">{user.name}</div>
													<div className="md:hidden text-xs text-slate-500 mt-1">
														{user.email}
													</div>
													<div className="lg:hidden text-xs text-slate-500 mt-1">
														{user.role} • Rp {user.balance.toLocaleString()}
													</div>
												</td>
												<td className="hidden md:table-cell px-4 py-3 text-slate-600">
													{user.email}
												</td>
												<td className="hidden lg:table-cell px-4 py-3">
													<span
														className={`px-2 py-1 rounded text-xs font-medium ${
															user.role === "ADMIN"
																? "bg-purple-100 text-purple-700"
																: user.role === "SELLER"
																? "bg-blue-100 text-blue-700"
																: "bg-slate-100 text-slate-700"
														}`}
													>
														{user.role}
													</span>
												</td>
												<td className="hidden lg:table-cell px-4 py-3 font-medium">
													Rp {user.balance.toLocaleString()}
												</td>
												<td className="hidden xl:table-cell px-4 py-3 text-slate-600">
													{formatDate(user.created_at)}
												</td>
												<td className="px-4 py-3">
													<button
														onClick={() => handleOpenModal(user)}
														className="px-4 py-2 bg-[#03AC0E] hover:bg-[#02940C] text-white text-sm font-medium rounded"
													>
														Kelola Flags
													</button>
												</td>
											</tr>
										))}
									</tbody>
								</table>

								{data?.users.length === 0 && (
									<div className="p-12 text-center text-slate-500">
										No users found
									</div>
								)}
							</>
						)}
					</div>

					{data && data.users.length > 0 && (
						<div className="px-4 py-3 border-t bg-slate-50 flex flex-col md:flex-row md:items-center md:justify-between gap-3 text-sm">
							<div>
								Showing{" "}
								<span className="font-semibold">{(page - 1) * limit + 1}</span>{" "}
								to{" "}
								<span className="font-semibold">
									{Math.min(page * limit, data.pagination.total)}
								</span>{" "}
								of{" "}
								<span className="font-semibold">{data.pagination.total}</span>{" "}
								users
							</div>
							<div className="flex gap-2">
								<button
									onClick={() => setPage((p) => p - 1)}
									disabled={!data.pagination.hasPrev}
									className="px-4 py-2 border rounded font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
								>
									Previous
								</button>
								<button
									onClick={() => setPage((p) => p + 1)}
									disabled={!data.pagination.hasNext}
									className="px-4 py-2 border rounded font-medium hover:bg-slate-100 disabled:opacity-50 disabled:cursor-not-allowed"
								>
									Next
								</button>
							</div>
						</div>
					)}
				</div>
			</div>

			<UserFlagsModal
				isOpen={isModalOpen}
				onClose={() => setIsModalOpen(false)}
				user={selectedUser}
				onSuccess={() => {
					showToast("Feature flags updated successfully", "success");
					refetch();
				}}
			/>
			{toast && (
				<Toast message={toast.message} type={toast.type} onClose={hideToast} />
			)}
		</AdminLayout>
	);
}
