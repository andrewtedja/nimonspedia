import axios from "axios";
// node (admin / new features) : JWT
export const axiosNode = axios.create({
	baseURL: "/api/node",
});

// Interceptor: auto use Token JWT klo ada
axiosNode.interceptors.request.use((config) => {
	const token = localStorage.getItem("admin_token"); // JWT disimpan di localStorage
	if (token) {
		config.headers.Authorization = `Bearer ${token}`;
	}
	return config;
});

// PHP (legacy) : session/cookie
export const axiosPhp = axios.create({
	baseURL: "/api",
	withCredentials: true, // send cookie PHPSESSID
});

// Global Response Interceptor
axiosNode.interceptors.response.use(
	(response) => response,
	(error) => {
		if (error.response?.status === 401) {
			// Auto logout on 401
			localStorage.removeItem('admin_token');
			localStorage.removeItem('admin_user');
			window.location.href = "/admin/login";
		}
		return Promise.reject(error);
	}
);
