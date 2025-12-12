import { useEffect } from "react";
import { useNavigate } from "react-router-dom";

// midleware for redirection
export const useAuthRedirect = (isAuthenticated, redirectTo = "/") => {
	const navigate = useNavigate();

	useEffect(() => {
		if (isAuthenticated) {
			navigate(redirectTo, { replace: true });
		}
	}, [isAuthenticated, redirectTo, navigate]);
};
