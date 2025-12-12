import { useAuth } from "@/hooks/useAuth";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { useState, useRef, useEffect } from "react";
import { useToast } from "@/hooks/useToast";
import Toast from "@/components/ui/Toast";

import { axiosPhp } from "@/lib/axios";
import { useQueryClient, useQuery } from "@tanstack/react-query";

function Navbar() {
	const { user, isAuthenticated, logout } = useAuth();
	const {
		admin,
		isAuthenticated: isAdminAuthenticated,
		logout: adminLogout,
	} = useAdminAuth();
	const [searchQuery, setSearchQuery] = useState("");
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
	const [topupModalOpen, setTopupModalOpen] = useState(false);
	const [topupAmount, setTopupAmount] = useState("");
	const dropdownRef = useRef(null);

	const queryClient = useQueryClient();

	const { toast, showToast, hideToast } = useToast();

    // Fetch feature flags
    const { data: featureFlags } = useQuery({
        queryKey: ["featureFlags"],
        queryFn: async () => {
             const res = await axiosPhp.get("/features");
             return res.data?.data;
        },
        retry: 1,
    });

	const handleSearch = (e) => {
		e.preventDefault();
		if (searchQuery.trim()) {
			window.location.href = `/?search=${encodeURIComponent(searchQuery)}`;
		}
	};

	const handleLogout = async () => {
		if (isAdminAuthenticated) {
			adminLogout();
			window.location.href = "/admin/login";
		} else {
			await logout();
			window.location.href = "/login";
		}
	};

	const handleTopup = async () => {
		try {
			const amount = Number(topupAmount);

			if (amount < 1000) {
				showToast("Minimal top up Rp 1.000", "error");
				return;
			}

			const formData = new FormData();
			formData.append("value", amount);

			const res = await axiosPhp.post("/profile/balance", formData);

			if (res.data.success) {
				// Refresh user data to get updated balance
				queryClient.invalidateQueries(["authUser"]);

				// Show success message
				showToast(
					`Berhasil top up Rp ${amount.toLocaleString("id-ID")}`,
					"success"
				);

				// Close modal and reset amount
				setTopupModalOpen(false);
				setTopupAmount("");
			} else {
				showToast(res.data.message || "Gagal melakukan top up", "error");
			}
		} catch (error) {
			showToast("Terjadi kesalahan saat top up", "error");
		}
	};

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setDropdownOpen(false);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	// modular func
	const handleAdminAuthRoute = (e, target) => {
		if (isAdminAuthenticated) {
			e.preventDefault();
			window.location.href = "/admin/dashboard";
		} else window.location.href = target;
	};

	return (
		<>
			<nav className="bg-white text-black shadow-md sticky top-0 z-50">
				<div className="mx-auto px-4 max-w-6xl">
					<div className="flex items-center justify-between h-16">
						<div className="flex items-center justify-between w-full lg:hidden">
							{/* Logo kiri */}
							<a
								href="/"
								className="text-xl font-bold text-green-600 hover:text-green-700"
							>
								{user?.role === "SELLER" ? "Nimonspedia Seller" : "Nimonspedia"}
							</a>

							{/* Hamburger kanan */}
							<button
								onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
								className="p-2 hover:bg-gray-100 rounded-lg"
							>
								<svg
									className="w-6 h-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
								>
									{mobileMenuOpen ? (
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M6 18L18 6M6 6l12 12"
										/>
									) : (
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M4 6h16M4 12h16M4 18h16"
										/>
									)}
								</svg>
							</button>
						</div>

						<form
							onSubmit={handleSearch}
							className="flex-1 max-w-xl mx-8 hidden lg:flex"
						>
							<div className="relative w-full">
								<input
									type="text"
									value={searchQuery}
									onChange={(e) => setSearchQuery(e.target.value)}
									placeholder="Cari produk..."
									className="w-full px-4 py-2 pr-10 rounded-lg border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
								/>
								<button
									type="submit"
									className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500 hover:text-green-600"
								>
									<svg
										className="w-5 h-5"
										fill="none"
										stroke="currentColor"
										viewBox="0 0 24 24"
									>
										<path
											strokeLinecap="round"
											strokeLinejoin="round"
											strokeWidth={2}
											d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
										/>
									</svg>
								</button>
							</div>
						</form>

						{/* Desktop Menu */}
						<div className="hidden lg:flex items-center gap-6">
                            {featureFlags?.auction?.is_enabled !== false && (
							    <a
							    	href="/auction"
							    	className="text-sm font-semibold hover:text-green-700"
							    >
							    	Lelang
							    </a>
                            )}

							{isAuthenticated && user ? (
								<>
									{featureFlags?.chat?.is_enabled !== false && (
                                        <a href="/chat" className="hover:text-green-700">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
                                            </svg>
                                        </a>
                                    )}

									{user.role === "BUYER" && featureFlags?.checkout?.is_enabled !== false && (
										<a href="/cart" className="hover:text-green-700">
											<svg
												className="w-5 h-5"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
												/>
											</svg>
										</a>
									)}

									<button className="hover:text-green-700 relative">
										<svg
											className="w-6 h-6"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"
											/>
										</svg>
									</button>

									{user.role === "BUYER" && (
										<button
											onClick={() => setTopupModalOpen(true)}
											className="flex items-center gap-2 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg hover:bg-green-100 transition-colors"
										>
											<svg
												className="w-5 h-5"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
												/>
											</svg>
											<span className="text-sm font-semibold">
												Rp {user.balance?.toLocaleString("id-ID") || "0"}
											</span>
										</button>
									)}

									<div className="relative" ref={dropdownRef}>
										<button
											type="button"
											onClick={(e) => {
												e.preventDefault();
												setDropdownOpen(!dropdownOpen);
											}}
											className="flex items-center gap-2 hover:opacity-80"
										>
											<div className="w-8 h-8 bg-green-600 text-white rounded-full flex items-center justify-center font-bold">
												{user.name?.charAt(0).toUpperCase() || "U"}
											</div>
											<span className="text-sm font-medium">{user.name}</span>
											<svg
												className="w-4 h-4"
												fill="none"
												stroke="currentColor"
												viewBox="0 0 24 24"
											>
												<path
													strokeLinecap="round"
													strokeLinejoin="round"
													strokeWidth={2}
													d="M19 9l-7 7-7-7"
												/>
											</svg>
										</button>

										{dropdownOpen && (
											<div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
												{user.role === "SELLER" && (
													<>
														<a
															href="/seller/dashboard"
															className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
														>
															Seller Dashboard
														</a>
														<hr className="my-1" />
													</>
												)}

												{user.role === "BUYER" && (
													<>
														<a
															href="/profile"
															className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
														>
															Profile
														</a>
                                                        {featureFlags?.checkout?.is_enabled !== false && (
														<a
															href="/orders"
															className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
														>
															Pembelian
														</a>
                                                        )}
														<hr className="my-1" />
													</>
												)}

												<button
													onClick={handleLogout}
													className="w-full text-left block px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
												>
													Logout
												</button>
											</div>
										)}
									</div>
								</>
							) : (
								<>
									<a
										href="/login"
										onClick={(e) => handleAdminAuthRoute(e, "/login")}
										className="hover:opacity-80 px-4 py-2 rounded-lg bg-green-600 text-white font-semibold"
									>
										Login
									</a>
									<a
										href="/register"
										onClick={(e) => handleAdminAuthRoute(e, "/register")}
										className="hover:opacity-80 px-4 py-2 rounded-lg border-2 border-green-600 font-semibold"
									>
										Register
									</a>
								</>
							)}
						</div>
					</div>
				</div>

				{/* Mobile Dropdown */}
				{mobileMenuOpen && (
					<div className="lg:hidden border-t border-gray-200 bg-white">
						<div className="px-4 py-3 space-y-3">
							{/* Search bar for mobile */}
							<form onSubmit={handleSearch}>
								<div className="relative">
									<input
										type="text"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										placeholder="Cari produk..."
										className="w-full px-4 py-2 pr-10 rounded-lg border border-gray-300 text-gray-800 focus:outline-none focus:ring-2 focus:ring-green-500"
									/>
									<button
										type="submit"
										className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-500"
									>
										<svg
											className="w-5 h-5"
											fill="none"
											stroke="currentColor"
											viewBox="0 0 24 24"
										>
											<path
												strokeLinecap="round"
												strokeLinejoin="round"
												strokeWidth={2}
												d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
											/>
										</svg>
									</button>
								</div>
							</form>

                            {featureFlags?.auction?.is_enabled !== false && (
							    <a
							    	href="/auction"
							    	className="block py-2 text-sm font-semibold hover:text-green-700"
							    >
							    	Lelang
							    </a>
                            )}

							{isAuthenticated && user ? (
								<>
									{user.role?.toLowerCase() === "seller" && (
										<>
											<a
												href="/seller/dashboard"
												className="block py-2 text-sm font-semibold hover:text-green-700"
											>
												Seller Dashboard
											</a>
											<hr className="my-1" />
										</>
									)}

                                    {featureFlags?.chat?.is_enabled !== false && (
                                        <a href="/chat" className="flex items-center gap-2 py-2 hover:text-green-700">
                                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-5">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" />
                                            </svg>
                                            <span className="text-sm font-semibold">Chat</span>
                                        </a>
                                    )}

									{user.role === "BUYER" && (
										<>
                                            {featureFlags?.checkout?.is_enabled !== false && (
											<a
												href="/cart"
												className="flex items-center gap-2 py-2 hover:text-green-700"
											>
												<svg
													className="w-5 h-5"
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														strokeLinecap="round"
														strokeLinejoin="round"
														strokeWidth={2}
														d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"
													/>
												</svg>
												<span className="text-sm font-semibold">Keranjang</span>
											</a>
                                            )}
											<button
												onClick={() => {
													setTopupModalOpen(true);
													setMobileMenuOpen(false);
												}}
												className="w-full flex items-center justify-between gap-2 bg-green-50 border border-green-200 px-3 py-2 rounded-lg"
											>
												<div className="flex items-center gap-2">
													<svg
														className="w-5 h-5"
														fill="none"
														stroke="currentColor"
														viewBox="0 0 24 24"
													>
														<path
															strokeLinecap="round"
															strokeLinejoin="round"
															strokeWidth={2}
															d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
														/>
													</svg>
													<span className="text-sm font-semibold">Saldo</span>
												</div>
												<span className="text-sm font-semibold">
													Rp {user.balance?.toLocaleString("id-ID") || "0"}
												</span>
											</button>
											<a
												href="/profile"
												className="block py-2 text-sm hover:text-green-700"
											>
												Profile
											</a>
                                            {featureFlags?.checkout?.is_enabled !== false && (
											<a
												href="/orders"
												className="block py-2 text-sm hover:text-green-700"
											>
												Pembelian
											</a>
                                            )}
										</>
									)}
									<button
										onClick={handleLogout}
										className="w-full text-left py-2 text-sm text-red-600 hover:text-red-700 font-semibold"
									>
										Logout
									</button>
								</>
							) : (
								<>
									<a
										href="/login"
										onClick={(e) => handleAdminAuthRoute(e, "/login")}
										className="block w-full text-center py-2 rounded-lg bg-green-600 text-white font-semibold"
									>
										Login
									</a>
									<a
										href="/register"
										onClick={(e) => handleAdminAuthRoute(e, "/register")}
										className="block w-full text-center py-2 rounded-lg border-2 border-green-600 font-semibold"
									>
										Register
									</a>
								</>
							)}
						</div>
					</div>
				)}
			</nav>

			{/* Modal buat top up */}
			{topupModalOpen && user?.role === "BUYER" && (
				<div
					className="fixed inset-0 bg-black/80 bg-opacity-50 flex items-center justify-center z-50"
					onClick={() => setTopupModalOpen(false)}
				>
					<div
						className="bg-white rounded-xl p-6 max-w-md w-full mx-4"
						onClick={(e) => e.stopPropagation()}
					>
						<div className="flex justify-between items-center mb-4">
							<h2 className="text-xl font-bold text-gray-900">Top Up Saldo</h2>
							<button
								onClick={() => setTopupModalOpen(false)}
								className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
							>
								×
							</button>
						</div>

						<label className="block text-sm font-semibold text-gray-700 mb-2">
							Masukkan nominal top up
						</label>
						<div className="relative mb-4">
							<span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-600 font-semibold">
								Rp
							</span>
							<input
								type="number"
								value={topupAmount}
								onChange={(e) => setTopupAmount(e.target.value)}
								placeholder="0"
								min="1000"
								className="w-full pl-12 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
							/>
						</div>

						<button
							onClick={handleTopup}
							disabled={!topupAmount || Number(topupAmount) < 1000}
							className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
						>
							Konfirmasi
						</button>
					</div>
				</div>
			)}

			{toast && (
				<Toast message={toast.message} type={toast.type} onClose={hideToast} />
			)}
		</>
	);
}

export default Navbar;
