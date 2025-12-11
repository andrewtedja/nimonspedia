import { useAuth } from "@/hooks/useAuth";
import { useState, useRef, useEffect } from "react";

function Navbar() {
	const { user, isAuthenticated, logout } = useAuth();
	const [searchQuery, setSearchQuery] = useState("");
	const [dropdownOpen, setDropdownOpen] = useState(false);
	const dropdownRef = useRef(null);

	const handleSearch = (e) => {
		e.preventDefault();
		if (searchQuery.trim()) {
			window.location.href = `/products?search=${encodeURIComponent(
				searchQuery
			)}`;
		}
	};

	const handleLogout = async () => {
		await logout();
		window.location.href = "/login";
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

	return (
		<nav className="bg-white text-black shadow-md sticky top-0 z-50">
			<div className="container mx-auto px-4">
				<div className="flex items-center justify-between h-16">
					<a
						href="/"
						className="text-2xl font-bold text-green-600 hover:text-green-700"
					>
						Nimonspedia
					</a>

					<form onSubmit={handleSearch} className="flex-1 max-w-xl mx-8">
						<div className="relative">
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

					<div className="flex items-center gap-6">
						<a
							href="/auction"
							className="text-sm font-semibold hover:text-green-700"
						>
							Lelang
						</a>

						{isAuthenticated && user ? (
							<>
								{user.role === "BUYER" && (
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
									<div className="flex items-center gap-2 bg-green-50 border border-green-200 px-3 py-1.5 rounded-lg">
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
									</div>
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
											{user.role === "BUYER" && (
												<>
													<a
														href="/profile"
														className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
													>
														Profile
													</a>
													<a
														href="/orders"
														className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
													>
														Pembelian
													</a>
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
									className="hover:opacity-80 px-4 py-2 rounded-lg bg-green-600 text-white font-semibold"
								>
									Login
								</a>
								<a
									href="/register"
									className="hover:opacity-80 px-4 py-2 rounded-lg border-2 border-green-600 font-semibold"
								>
									Register
								</a>
							</>
						)}
					</div>
				</div>
			</div>
		</nav>
	);
}

export default Navbar;
