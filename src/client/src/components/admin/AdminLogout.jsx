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
				className="bg-red-slate-50 border-black border w-full cursor-pointer text-black hover:text-red-400 hover:border-red-400 px-4 py-2 rounded-md  active:scale-95 transition-all"
			>
				Logout
			</button>
		</div>
	);
};

export default AdminLogoutButton;
