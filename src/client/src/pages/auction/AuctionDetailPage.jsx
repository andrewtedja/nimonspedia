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
	const { auction, serverOffset, isLoading, placeBid, isBidding, cancelAuction, stopAuction } =
		useAuctionDetail(id);

	if (isLoading || !auction)
		return <div className="p-10 text-center">Loading Auction...</div>;

	const isSeller = user ? user.role === "SELLER" : false;
	const isSellersProduct = isSeller ? auction?.product?.store?.user_id === user?.user_id : false;

	const handleToStore = () => {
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
									<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
									<path stroke-linecap="round" stroke-linejoin="round" d="M13.5 21v-7.5a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75V21m-4.5 0H2.36m11.14 0H18m0 0h3.64m-1.39 0V9.349M3.75 21V9.349m0 0a3.001 3.001 0 0 0 3.75-.615A2.993 2.993 0 0 0 9.75 9.75c.896 0 1.7-.393 2.25-1.016a2.993 2.993 0 0 0 2.25 1.016c.896 0 1.7-.393 2.25-1.015a3.001 3.001 0 0 0 3.75.614m-16.5 0a3.004 3.004 0 0 1-.621-4.72l1.189-1.19A1.5 1.5 0 0 1 5.378 3h13.243a1.5 1.5 0 0 1 1.06.44l1.19 1.189a3 3 0 0 1-.621 4.72M6.75 18h3.75a.75.75 0 0 0 .75-.75V13.5a.75.75 0 0 0-.75-.75H6.75a.75.75 0 0 0-.75.75v3.75c0 .414.336.75.75.75Z" />
									</svg>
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
											{auction.bidders || 0} penawaran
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
							) : (!isSellersProduct) ? (<></>) : (
								<div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
									<p className="font-semibold text-amber-900 mb-3 flex items-center gap-2">
										<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="size-6">
										<path stroke-linecap="round" stroke-linejoin="round" d="M12 9v3.75m0-10.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.75c0 5.592 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.75h-.152c-3.196 0-6.1-1.25-8.25-3.286Zm0 13.036h.008v.008H12v-.008Z" />
										</svg>
										Panel Penjual
									</p>
									{auction?.status === 'cancelled' ?
									(<p>
										Lelang Dibatalkan
									</p>)
										: (!auction.bidders || auction.bidders === 0) ?
									(
										<button
											onClick={() => {
												if (confirm("Yakin batalkan lelang?"))
													cancelAuction({ auctionId: id, action: "cancel" });
											}}
											disabled={auction.bidders && auction.bidders > 0}
											className="w-full disabled:opacity-50 disabled:bg-orange-400 disabled:cursor-not-allowed bg-red-500 text-white py-3 rounded-lg font-semibold hover:bg-red-600 transition-colors"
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
