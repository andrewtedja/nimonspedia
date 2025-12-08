import { useEffect } from "react";

export default function Toast({ message, type = "success", onClose, duration = 3000 }) {
	useEffect(() => {
		if (duration > 0) {
			const timer = setTimeout(onClose, duration);
			return () => clearTimeout(timer);
		}
	}, [duration, onClose]);

	const bgColor = type === "success" ? "bg-green-500" : "bg-red-500";

	return (
		<div className="fixed bottom-4 right-4 z-50 animate-slide-up">
			<div className={`${bgColor} text-white px-6 py-3 rounded shadow-lg flex items-center gap-3`}>
				<span>{message}</span>
				<button
					onClick={onClose}
					className="text-white hover:text-gray-200 font-bold"
				>
					×
				</button>
			</div>
		</div>
	);
}
