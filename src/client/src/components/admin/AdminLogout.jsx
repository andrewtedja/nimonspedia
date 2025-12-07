import { useAdminAuth } from "../../contexts/AdminAuthContext";
import { useNavigate } from "react-router-dom";

const AdminLogoutButton = () => {
	const { isAuthenticated, logout, adminUser } = useAdminAuth();
	const navigate = useNavigate();

	if (!isAuthenticated) {
		return null;
	}

	const handleLogout = () => {
		logout();
		navigate("/admin/login");
	};

	return (
		<div className="flex items-center">
			<button
				onClick={handleLogout}
				className="bg-red-600/90 cursor-pointer text-white px-4 py-2 rounded-xl shadow-sm hover:bg-red-500 hover:shadow-md active:scale-95 transition-all duration-200"
			>
				Logout
			</button>
		</div>
	);
};

export default AdminLogoutButton;
