import React from "react";
import { useParams } from "react-router-dom";
import { useAuctionDetail } from "@/features/auction/hooks/useAuctionDetail";
import LiveTimer from "@/features/auction/components/LiveTimer";
import BidInput from "@/features/auction/components/BidInput";
import BidHistory from "@/features/auction/components/BidHistory";
import { useAuth } from "@/hooks/useAuth";

export default function AuctionDetailPage() {
	const { id } = useParams();
	const { user } = useAuth();
	const { auction, serverOffset, isLoading, placeBid, isBidding, stopAuction } =
		useAuctionDetail(id);

	if (isLoading || !auction)
		return <div className="p-10 text-center">Loading Auction...</div>;

	const isSeller = user ? auction?.product?.seller_id === user?.user_id : false;

	const handleToStore = () => {
		console.log("babi")
		window.location.href = '/store/' + auction.product.store.store_id;
	  };

	return (
		<div className="min-h-screen bg-gray-50 py-8">
			<div className="container mx-auto max-w-6xl px-4">
				<div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
					<div className="space-y-4">
						<div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-200">
							<img
								src={
									auction.product.main_image_path || "/assets/placeholder.jpg"
								}
								alt={auction.product.product_name}
								className="w-full aspect-square object-cover"
								onError={(e) => {
									if (e.currentTarget.src.includes("placeholder.jpg")) return;
									e.currentTarget.src = "/assets/placeholder.jpg";
								}}
							/>
						</div>
						<div className="bg-white rounded-xl p-4 shadow-sm border border-gray-200">
							<div className="flex items-center gap-3">
								<div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
									<span className="material-icons text-green-600">store</span>
								</div>
								<div>
									<p className="font-semibold text-gray-900">
										{auction.product.store.store_name}
									</p>
									<p
									className="text-sm text-green-600 cursor-pointer hover:underline"
									onClick={handleToStore}>
										Kunjungi Toko →
									</p>
								</div>
							</div>
						</div>
					</div>

					<div className="space-y-4">
						<div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
							<div className="flex items-start justify-between mb-4">
								<h1 className="text-2xl font-bold text-gray-900">
									{auction.product.name}
								</h1>
								<span
									className={`px-3 py-1 text-xs font-bold rounded-full ${
										auction.status === "active"
											? "bg-red-100 text-red-600"
											: "bg-gray-100 text-gray-600"
									}`}
								>
									{auction.status === "active"
										? "LIVE"
										: auction.status.toUpperCase()}
								</span>
							</div>

							<div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-xl p-5 mb-4 border border-green-200">
								<div className="flex justify-between items-start">
									<div>
										<p className="text-sm text-gray-600 mb-1">
											Penawaran Tertinggi
										</p>
										<h2 className="text-3xl font-bold text-green-700">
											Rp {auction.current_price.toLocaleString("id-ID")}
										</h2>
										<p className="text-xs text-gray-500 mt-1">
											{auction.bidders} penawaran
										</p>
									</div>
									<LiveTimer
										lastBidTime={auction.last_bid_at}
										startTime={auction.start_time?.date}
										endTime={auction.end_time?.date}
										status={auction.status}
										serverTimeOffset={serverOffset}
									/>
								</div>
							</div>

							{!isSeller ? (
								<BidInput
									auction={auction}
									userBalance={user?.balance || 0}
									onBid={placeBid}
									isBidding={isBidding}
								/>
							) : (
								<div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
									<p className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
										<span className="material-icons text-sm">shield</span>
										Panel Penjual
									</p>
									{auction.bidders === 0 ? (
										<button
											onClick={() => {
												if (confirm("Yakin batalkan lelang?"))
													stopAuction({ auctionId: id, action: "cancel" });
											}}
											className="w-full bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors"
										>
											Batalkan Lelang
										</button>
									) : (
										<button
											onClick={() =>
												stopAuction({ auctionId: id, action: "stop" })
											}
											className="w-full bg-orange-500 text-white py-3 rounded-lg font-semibold hover:bg-orange-600 transition-colors disabled:opacity-50"
											disabled={auction.status !== "active"}
										>
											Hentikan Lelang Sekarang
										</button>
									)}
								</div>
							)}
						</div>

						<div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
							<h3 className="font-bold text-lg mb-3 text-gray-900">
								Deskripsi Produk
							</h3>
							<div
								className="prose prose-sm max-w-none text-gray-600"
								dangerouslySetInnerHTML={{
									__html: auction.product.description,
								}}
							/>
						</div>

						<BidHistory auctionId={id} currentUserId={user?.user_id} />
					</div>
				</div>
			</div>
		</div>
	);
}
