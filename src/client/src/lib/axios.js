import axios from "axios";

// helperto check if JWT is expired
const isTokenExpired = (token) => {
	if (!token) return true;

	try {
		console.log("HAAAAAAAAAAAAAA");
		const payload = JSON.parse(atob(token.split(".")[1]));
		console.log(payload);
		console.log(
			"Expires in minutes:",
			(payload.exp * 1000 - Date.now()) / 60000
		);
		// convert ms
		const expiration = payload.exp * 1000;
		console.log("expire: ", expiration);
		return Date.now() >= expiration;
	} catch (error) {
		return true;
	}
};

// node (admin / new features) : JWT
export const axiosNode = axios.create({
	baseURL: "/api/node",
});

// Interceptor: auto use Token JWT klo ada, check expiration sebelum request
axiosNode.interceptors.request.use((config) => {
	const token = localStorage.getItem("admin_token"); // JWT disimpan di localStorage

	if (token) {
		// check if token expired before sending request
		if (isTokenExpired(token)) {
			localStorage.removeItem("admin_token");
			localStorage.removeItem("admin_user");
			window.location.href = "/admin/login";
			return Promise.reject(new Error("Token expired"));
		}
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
			localStorage.removeItem("admin_token");
			localStorage.removeItem("admin_user");
			window.location.href = "/admin/login";
		}
		return Promise.reject(error);
	}
);
