import { createContext, useContext, useState, useEffect } from "react";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
	const [admin, setAdmin] = useState(null);
	const [token, setToken] = useState(null);
	const [loading, setLoading] = useState(true);

	useEffect(() => {
		const storedToken = localStorage.getItem("admin_token");
		const storedAdmin = localStorage.getItem("admin_user");

		if (storedToken && storedAdmin) {
			setToken(storedToken);
			setAdmin(JSON.parse(storedAdmin));
		}
		setLoading(false);
	}, []);

	const login = (token, user) => {
		localStorage.setItem("admin_token", token);
		localStorage.setItem("admin_user", JSON.stringify(user));
		setToken(token);
		setAdmin(user);
	};

	const logout = () => {
		localStorage.removeItem("admin_token");
		localStorage.removeItem("admin_user");
		setToken(null);
		setAdmin(null);
	};

	const value = {
		admin,
		token,
		login,
		logout,
		isAuthenticated: !!token,
		loading,
	};

	return (
		<AdminAuthContext.Provider value={value}>
			{children}
		</AdminAuthContext.Provider>
	);
};

export const useAdminAuth = () => {
	const context = useContext(AdminAuthContext);
	if (!context) {
		throw new Error("useAdminAuth must be used within AdminAuthProvider");
	}
	return context;
};
