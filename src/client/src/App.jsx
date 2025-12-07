import { Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

import Navbar from "@/components/layout/Navbar";

import TestPage from "@/pages/TestPage";
import TestHealthPage from "@/pages/TestHealthPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";

function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<AdminAuthProvider>
				<div className="h-screen bg-gray">
					<Navbar />
					<Routes>
						<Route path="/test" element={<TestHealthPage />} />
						<Route path="/test2" element={<TestPage />} />
						{/* Admin Routes */}
						<Route path="/admin/login" element={<AdminLoginPage />} />
						<Route
							path="/admin/dashboard"
							element={
								<ProtectedRoute>
									<div className="p-8">
										<h1 className="text-2xl font-bold">Admin Dashboard</h1>
										<p className="mt-4">Welcome</p>
									</div>
								</ProtectedRoute>
							}
						/>
					</Routes>
				</div>
			</AdminAuthProvider>
		</QueryClientProvider>
	);
}

export default App;
