import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAdminAuth } from "@/contexts/AdminAuthContext";
import { axiosNode } from "../../lib/axios";
import { useAuthRedirect } from "../../hooks/useAuthRedirect";

export default function AdminLoginPage() {
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [error, setError] = useState("");
	const [loading, setLoading] = useState(false);

	const { login, isAuthenticated } = useAdminAuth();
	useAuthRedirect(isAuthenticated, "/admin/dashboard");

	const navigate = useNavigate();

	const handleSubmit = async (e) => {
		e.preventDefault();
		setError("");
		setLoading(true);

		try {
			const response = await axiosNode.post("/admin/login", {
				email,
				password,
			});

			const data = response.data;

			// be return {success: true, data: {token, user}}
			login(data.data.token, data.data.user);
			navigate("/admin/dashboard");
		} catch (err) {
			setEmail("");
			setPassword("");
			if (err.response?.data?.message) {
				setError(err.response.data.message);
			} else if (err.response?.status === 502) {
				setError("Server is currently unavailable. Please try again later.");
			} else if (err.response?.status === 500) {
				setError("An error occurred on the server. Please try again.");
			} else {
				setError("Unable to connect to server. Please check your connection.");
			}
		} finally {
			setLoading(false);
		}
	};

	return (
		<div className="min-h-screen flex items-center justify-center bg-white">
			<div className="max-w-md w-full bg-white rounded-xl shadow-lg p-8 border border-gray-100">
				<h2 className="text-3xl font-bold text-center mb-6 text-[#03AC0E]">
					Admin Login
				</h2>

				{error && (
					<div className="bg-red-50 border border-red-300 text-red-700 px-4 py-3 rounded mb-4 text-sm">
						{error}
					</div>
				)}

				<form onSubmit={handleSubmit} className="space-y-4">
					<div>
						<label
							htmlFor="email"
							className="block text-sm font-semibold text-gray-700 mb-1"
						>
							Email
						</label>
						<input
							id="email"
							type="email"
							name="admin_email"
							autoComplete="off"
							value={email}
							onChange={(e) => setEmail(e.target.value)}
							required
							className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#03AC0E] focus:ring-1 focus:ring-[#03AC0E]"
							placeholder="admin@example.com"
						/>
					</div>

					<div>
						<label
							htmlFor="password"
							name="admin_password"
							className="block text-sm font-semibold text-gray-700 mb-1"
						>
							Password
						</label>
						<input
							id="password"
							type="password"
							value={password}
							onChange={(e) => setPassword(e.target.value)}
							required
							className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:border-[#03AC0E] focus:ring-1 focus:ring-[#03AC0E]"
							placeholder="Enter your password"
						/>
					</div>

					<button
						type="submit"
						disabled={loading}
						className="w-full bg-[#03AC0E] text-white py-2.5 px-4 rounded-lg hover:bg-[#02940C] focus:outline-none focus:ring-2 focus:ring-[#03AC0E]/50 disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
					>
						{loading ? "Logging in..." : "Login"}
					</button>
				</form>

				<div className="mt-6 text-sm text-gray-600 text-center">
					<p className="font-semibold mb-1">Test credentials:</p>
					<p className="font-mono text-gray-700">
						admin@example.com / Admin123@
					</p>
				</div>

				<div className="mt-4 pt-4 border-t border-gray-200 text-center">
					<p className="text-sm text-gray-500">
						Bukan admin?{" "}
						<a
							href="/login"
							className="text-[#03AC0E] hover:text-[#02940C] font-semibold hover:underline"
						>
							Login sebagai Pembeli/Penjual
						</a>
					</p>
				</div>
			</div>
		</div>
	);
}
