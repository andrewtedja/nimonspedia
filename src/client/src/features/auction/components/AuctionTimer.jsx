import React, { useState, useCallback, useEffect, useEffectEvent } from "react";

const AuctionTimer = ({ startTime, endTime, status, onTimeUp }) => {
	const [timeLeft, setTimeLeft] = useState("");

	const convertDate = (dateString) => {
		if (!dateString) return null;
		const dateStr =
			typeof dateString === "string" ? dateString : dateString.date;
		if (!dateStr) return null;

		const iso = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T") + "Z";
		return new Date(iso);
	};

	const startF = convertDate(startTime);
	const endF = convertDate(endTime);

	//tes
	// console.log("Raw startTime:", startTime);
	// console.log("Raw endTime:", endTime);
	// console.log("Parsed startF:", startF);
	// console.log("Parsed endF:", endF);
	// console.log("Now:", new Date());

	const calculateTime = useCallback(() => {
		const now = new Date().getTime();
		const target = status === "scheduled" ? startF?.getTime() : (endF?.getTime() || null);

		// Handle invalid dates
		if (!target) {
			return "15:00:00";
		}
		if (!target || isNaN(target)) {
			return "SELESAI";
		}

		const distance = target - now;

		if (distance < 0) {
			if (onTimeUp) onTimeUp();
			return "SELESAI";
		}

		// Format HH:MM:SS
		const hours = Math.floor(distance / (1000 * 60 * 60));
		const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
		const seconds = Math.floor((distance % (1000 * 60)) / 1000);

		return `${hours.toString().padStart(2, "0")}:${minutes
			.toString()
			.padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`;
	}, [endF, onTimeUp, startF, status]);

	const updateTime = useEffectEvent(() => {
		setTimeLeft(calculateTime());
	});

	useEffect(() => {
		updateTime();

		const interval = setInterval(() => {
			setTimeLeft(calculateTime());
		}, 1000);

		return () => clearInterval(interval);
	}, [startF, endF, status, onTimeUp, calculateTime]);

	const isFinished = timeLeft === "SELESAI";

	return (
		<div
			className={`text-xs font-bold px-3 py-1.5 rounded-lg shadow-lg backdrop-blur-sm ${
				isFinished
					? "bg-gray-500 text-white border border-gray-400"
					: status === "active"
					? "bg-red-600 text-white border border-red-500"
					: "bg-orange-500 text-white border border-orange-400"
			}`}
		>
			{isFinished ? (
				<div className="flex items-center gap-1.5">
					<span className="text-sm">✓</span>
					<span>{timeLeft}</span>
				</div>
			) : (
				<div className="flex items-center gap-1">
					<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
						<path
							fillRule="evenodd"
							d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z"
							clipRule="evenodd"
						/>
					</svg>
					<div className="flex flex-col">
						<span className="text-[10px] opacity-90">
							{status === "scheduled" ? "Dimulai dalam" : "Berakhir dalam"}
						</span>
						<span className="font-mono text-sm">{timeLeft}</span>
					</div>
				</div>
			)}
		</div>
	);
};

export default AuctionTimer;
