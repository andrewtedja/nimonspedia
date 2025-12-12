import { Routes, Route } from "react-router-dom";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

import Navbar from "@/components/layout/Navbar";

import TestPage from "@/pages/TestPage";
import TestHealthPage from "@/pages/TestHealthPage";
import ChatPage from "@/pages/ChatPage";
import AdminLoginPage from "./pages/admin/AdminLoginPage";
import UserManagementPage from "./pages/admin/UserManagementPage";
import GlobalSettingsPage from "./pages/admin/GlobalSettingsPage";
import { ProtectedRoute } from "./components/admin/ProtectedRoute";
import { AdminAuthProvider } from "./contexts/AdminAuthContext";
import { SocketProvider } from "@/components/common/SocketProvider";
import { AuthProvider } from "@/components/common/AuthProvider";

import AuctionListPage from "@/pages/auction/AuctionListPage";
import AuctionDetailPage from "./pages/auction/AuctionDetailPage";

function App() {
	return (
		<QueryClientProvider client={queryClient}>
			<SocketProvider>
				<AdminAuthProvider>
					<AuthProvider>
						<Routes>
							<Route path="/admin/login" element={<AdminLoginPage />} />
							<Route
								path="/admin/dashboard"
								element={
									<ProtectedRoute>
										<UserManagementPage />
									</ProtectedRoute>
								}
							/>
							<Route
								path="/admin/settings"
								element={
									<ProtectedRoute>
										<GlobalSettingsPage />
									</ProtectedRoute>
								}
							/>

							<Route
								path="/*"
								element={
									<div className="min-h-screen bg-gray-50">
										<Navbar />
										<Routes>
											<Route path="/test" element={<TestHealthPage />} />
											<Route path="/test2" element={<TestPage />} />
											<Route path="/chat" element={<ChatPage />} />
											<Route path="/auction" element={<AuctionListPage />} />
											<Route path="/auction/:id" element={<AuctionDetailPage />} />
										</Routes>
									</div>
								}
							/>
						</Routes>
					</AuthProvider>
				</AdminAuthProvider>
			</SocketProvider>
		</QueryClientProvider>
	);
}

export default App;
