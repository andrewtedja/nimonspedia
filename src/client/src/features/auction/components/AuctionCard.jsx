import React from "react";
import { useNavigate } from "react-router-dom";
import AuctionTimer from "./AuctionTimer";

// Helper format rupiah
const formatRupiah = (number) => {
	return new Intl.NumberFormat("id-ID", {
		style: "currency",
		currency: "IDR",
		minimumFractionDigits: 0,
	}).format(number);
};

const AuctionCard = ({ auction, onStatusChange }) => {
	const navigate = useNavigate();

	return (
		<div
			className="group bg-white rounded-xl overflow-hidden border p-1 border-gray-200 hover:border-green-400 hover:shadow-lg transition-all cursor-pointer active:scale-95"
			onClick={() => navigate("/auction/" + auction.auction_id)}
		>
			<div className="relative aspect-square overflow-hidden bg-gray-50">
				<img
					src={auction.product.main_image_path || "assets/placeholder.jpg"}
					alt={auction.product.product_name}
					className="w-full h-full object-cover group-hover:scale-115 transition-transform duration-500"
					onError={(e) => {
						e.currentTarget.src = "assets/placeholder.jpg";
					}}
				/>
				{auction.status === "active" && (
					<div className="absolute top-3 left-3 bg-red-600 text-white px-3 py-1.5 rounded-lg shadow-lg flex items-center gap-1 animate-pulse">
						<span className="w-2 h-2 bg-white rounded-full"></span>
						<span className="text-xs font-bold">LIVE</span>
					</div>
				)}
			</div>

			<div className="p-4">
				<div className="mb-3">
					<AuctionTimer
						startTime={auction.start_time}
						endTime={auction.end_time}
						status={auction.status}
						onTimeUp={onStatusChange}
					/>
				</div>

				<h3 className="font-semibold text-gray-900 line-clamp-2 mb-1">
					{auction.product.product_name}
				</h3>

				<div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
					<span className="material-icons text-xs">Store:</span>
					<span className="truncate">{auction.product.store.store_name}</span>
				</div>

				<div className="border-t border-gray-300 pt-2">
					<p className="text-[10px] text-gray-500 mb-1">
						{auction.status === "active"
							? "Bid Tertinggi saat ini"
							: "Harga Awal"}
					</p>
					<p className="text-md font-bold text-green-600">
						{formatRupiah(
							auction.status === "active"
								? auction.current_price
								: auction.starting_price
						)}
					</p>
					<div className="flex items-center gap-1 mt-2 text-xs text-gray-500">
						<svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
							<path d="M10 2a1 1 0 011 1v1.323l3.954 1.582 1.599-.8a1 1 0 01.894 1.79l-1.233.616 1.738 5.42a1 1 0 01-.285 1.05A3.989 3.989 0 0115 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.715-5.349L11 6.477V16h2a1 1 0 110 2H7a1 1 0 110-2h2V6.477L6.237 7.582l1.715 5.349a1 1 0 01-.285 1.05A3.989 3.989 0 015 15a3.989 3.989 0 01-2.667-1.019 1 1 0 01-.285-1.05l1.738-5.42-1.233-.617a1 1 0 01.894-1.788l1.599.799L9 4.323V3a1 1 0 011-1z" />
						</svg>
						<span>{auction.bidders} Penawaran</span>
					</div>
				</div>
			</div>
		</div>
	);
};

export default AuctionCard;
