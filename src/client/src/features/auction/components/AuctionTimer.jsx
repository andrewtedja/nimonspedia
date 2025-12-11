import React, { useState, useCallback, useEffect, useEffectEvent } from "react";

const AuctionTimer = ({ startTime, endTime, status, onTimeUp }) => {
	const [timeLeft, setTimeLeft] = useState("");

	const convertDate = (dateString) => {
		if (!dateString) return null;
		const dateStr =
			typeof dateString === "string" ? dateString : dateString.date;
		if (!dateStr) return null;

		const iso = dateStr.includes("T") ? dateStr : dateStr.replace(" ", "T");
		return new Date(iso);
	};

	const startF = convertDate(startTime);
	const endF = convertDate(endTime);

	//tes
	console.log("Raw startTime:", startTime);
	console.log("Raw endTime:", endTime);
	console.log("Parsed startF:", startF);
	console.log("Parsed endF:", endF);
	console.log("Now:", new Date());

	const calculateTime = useCallback(() => {
		const now = new Date().getTime();
		const target = status === "scheduled" ? startF?.getTime() : endF?.getTime();

		// Handle invalid dates
		if (!target || isNaN(target)) {
			return "00:00:00";
		}

		const distance = target - now;

		if (distance < 0) {
			if (onTimeUp) onTimeUp();
			return "00:00:00";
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

	return (
		<div
			className={`text-xs font-bold px-2 py-1 rounded-full inline-flex items-center gap-1
      ${
				status === "active"
					? "bg-red-100 text-red-600"
					: "bg-orange-100 text-orange-600"
			}`}
		>
			<span className="material-icons text-[10px]">schedule</span>
			{status === "scheduled"
				? `Mulai dlm ${timeLeft}`
				: `Berakhir dlm ${timeLeft}`}
		</div>
	);
};

export default AuctionTimer;
