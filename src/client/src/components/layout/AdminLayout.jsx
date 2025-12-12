import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import AdminLogoutButton from "../admin/AdminLogout";

export function AdminLayout({ children }) {
	const { admin, logout } = useAdminAuth();
	const location = useLocation();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	const navItems = [
		{ label: "User Management", path: "/admin/dashboard" },
		{ label: "Global Settings", path: "/admin/settings" },
	];

	return (
		<div className="min-h-screen bg-linear-to-br from-neutral-50 to-neutral-100">
			<button
				onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
				className="lg:hidden fixed w-10 h-10 top-4 left-4 z-50 p-2 bg-white rounded-lg shadow-md text-md lg:text-xl hover:shadow-lg transition-shadow"
				aria-label="Toggle menu"
			>
				{isMobileMenuOpen ? "✕" : "☰"}
			</button>

			<aside
				className={`fixed left-0 top-0 h-screen w-64 bg-white shadow-lg flex flex-col z-40 transition-transform duration-300 lg:translate-x-0 ${
					isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				<div className="p-6 border-b bg-linear-to-r from-[#03AC0E] to-[#02890a]">
					<h1
						className={`text-white text-xl lg:text-2xl font-bold ${
							isMobileMenuOpen ? "text-end" : "text-start"
						}`}
					>
						NIMONSPEDIA
					</h1>
				</div>

				<div className="px-6 py-4 border-b bg-neutral-50">
					<p className="text-xs text-neutral-500 uppercase tracking-wide">
						Logged in as
					</p>
					<p className="text-sm font-semibold truncate text-neutral-900">
						{admin?.name}
					</p>
					<p className="text-xs text-neutral-500 truncate">{admin?.email}</p>
				</div>

				<nav className="flex-1 py-6 space-y-2 px-3">
					{navItems.map((item) => {
						const isActive = location.pathname === item.path;
						return (
							<Link
								key={item.path}
								to={item.path}
								onClick={() => setIsMobileMenuOpen(false)}
								className={`block px-4 py-3 rounded-lg text-sm font-medium transition-all ${
									isActive
										? "bg-[#03AC0E] text-white shadow-md"
										: "text-neutral-700 hover:bg-neutral-100 "
								}`}
							>
								{item.label}
							</Link>
						);
					})}
				</nav>

				<div className="p-4 border-t bg-neutral-50">
					<AdminLogoutButton />
				</div>
			</aside>

			{isMobileMenuOpen && (
				<div
					onClick={() => setIsMobileMenuOpen(false)}
					className="lg:hidden fixed inset-0 bg-black/40 z-30 transition-opacity"
				/>
			)}

			<main className="lg:ml-64 min-h-screen p-4">{children}</main>
		</div>
	);
}
