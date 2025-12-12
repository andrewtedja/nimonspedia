import { axiosPhp } from "@/lib/axios";

export const getAuctions = async ({
	status,
	limit,
	search,
	after_id,
	before_id,
}) => {
	const params = { status, limit, after_id, before_id };
	if (search) params.search = search;

	const { data } = await axiosPhp.get("/auctions", { params });
	// console.log("WOYWOY", data);
	return data; // {auction pagination}
};

export const getAuctionDetail = async (id) => {
	const { data } = await axiosPhp.get(`/auctions/${id}`);
	return data.data;
};

export const getBidHistory = async ({ id, page }) => {
	const { data } = await axiosPhp.get(`/auctions/${id}/bids`, {
		params: { page },
	});
	return data.data;
};

export const placeBid = async ({ auctionId, amount }) => {
	const { data } = await axiosPhp.post(`/auctions/${auctionId}/bid`, {
		amount,
	});
	return data;
};

export const stopAuction = async ({ auctionId, action }) => {
	const { data } = await axiosPhp.post(`/seller/auctions/${auctionId}/stop`, {
		action,
	});
	return data;
};

export const cancelAuction = async ({ auctionId, action }) => {
	const { data } = await axiosPhp.post(`/seller/auctions/${auctionId}/cancel`, {
		action,
	});
	return data;
};
