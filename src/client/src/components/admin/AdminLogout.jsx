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
		<div className="flex items-center space-x-4">
			<button
				onClick={handleLogout}
				className="bg-red-500 cursor-pointer text-white px-3 py-1 rounded-md hover:bg-red-600 transition duration-150"
			>
				Logout
			</button>
		</div>
	);
};

export default AdminLogoutButton;
