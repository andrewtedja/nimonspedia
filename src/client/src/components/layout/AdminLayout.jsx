import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import AdminLogoutButton from "../admin/AdminLogout";

export function AdminLayout({ children }) {
	const { admin, logout } = useAdminAuth();
	const navigate = useNavigate();
	const location = useLocation();
	const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

	const handleLogout = () => {
		logout();
		navigate("/admin/login");
	};

	const navItems = [
		{ label: "User Management", path: "/admin/dashboard" },
		{ label: "Global Settings", path: "/admin/settings" },
	];

	return (
		<div className="min-h-screen bg-neutral-50">
			<button
				onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
				className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded shadow text-xl"
			>
				{isMobileMenuOpen ? "×" : "☰"}
			</button>

			<aside
				className={`fixed left-0 top-0 h-screen w-64 bg-white border-r flex flex-col z-40 transition-transform lg:translate-x-0 ${
					isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"
				}`}
			>
				<div className="p-6 border-b">
					<div className="flex items-center gap-3">
						<h1 className="text-[#03AC0E] text-2xl font-bold">NIMONSPEDIA</h1>
					</div>
				</div>

				<div className="px-6 py-4 border-b bg-neutral-50">
					<p className="text-xs text-neutral-500">Logged in as</p>
					<p className="text-sm font-semibold truncate">{admin?.name}</p>
					<p className="text-xs text-neutral-500 truncate">{admin?.email}</p>
				</div>

				<nav className="flex-1 p-3 space-y-1">
					{navItems.map((item) => {
						const isActive = location.pathname === item.path;
						return (
							<Link
								key={item.path}
								to={item.path}
								onClick={() => setIsMobileMenuOpen(false)}
								className={`block px-4 py-3 rounded text-sm font-medium ${
									isActive
										? "bg-[#03AC0E]/10 text-[#03AC0E] border-l-4 border-[#03AC0E]"
										: "text-neutral-700 hover:bg-neutral-100"
								}`}
							>
								{item.label}
							</Link>
						);
					})}
				</nav>

				<div className="p-4 border-t">
					<AdminLogoutButton />
				</div>
			</aside>

			{isMobileMenuOpen && (
				<div
					onClick={() => setIsMobileMenuOpen(false)}
					className="lg:hidden fixed inset-0 bg-black/50 z-30"
				/>
			)}

			<main className="lg:ml-64 min-h-screen">{children}</main>
		</div>
	);
}
