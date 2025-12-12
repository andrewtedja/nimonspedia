import db from "../../config/db.js";
import {
	placeBidTransaction,
	finalizeAuctionOrder,
} from "../../services/auctionOrderService.js";
import { checkUserFeature } from "../../services/featureService.js";

const auctionTimers = {};
export const registerAuctionHandlers = (io, socket) => {
	socket.on("join_auction", (roomName) => {
		if (roomName.startsWith("auction_")) {
			socket.join(roomName);
			console.log(`User ${socket.user.id} joined room: ${roomName}`);
		} else {
			console.warn(`Invalid room name requested: ${roomName}`);
		}
	});

	socket.on("leave_auction", (roomName) => {
		socket.leave(roomName);
		console.log(`[Socket] User ${socket.user.id} left room: ${roomName}`);
	});

	socket.on("stop_auction", async (payload, callback) => {
		const auctionId = payload.auctionId;
		const roomName = `auction_${auctionId}`;
		const userId = socket.user.id;

		try {
			const lastBid = await db.one(
				`
                        SELECT bidder_id, bid_amount
                        FROM auction_bids
                        WHERE auction_id = $1
                        ORDER BY bid_time DESC LIMIT 1
                    `,
				[auctionId]
			);

			const winnerId = lastBid.bidder_id;
			const finalPrice = lastBid.bid_amount;

			const { orderId } = await finalizeAuctionOrder(
				auctionId,
				winnerId,
				finalPrice
			);

			console.log(`Order ${orderId} created for Auction ${auctionId}`);

			// broadcast
			io.to(roomName).emit(`auction_${auctionId}_status`, {
				status: "ended",
				winner_id: winnerId,
				order_id: orderId,
			});

			io.to("auction_lobby").emit("auction_list_update", {
				type: "STATUS_CHANGE",
				auction_id: auctionId,
				status: "ended",
			});

			if (callback) {
				callback({
					status: "success",
					message: `User ${userId} melakukan bid sebesar ${payload.amount}, `,
				});
			}
		} catch (error) {
			console.error(
				`FATAL ERROR creating order for Auction ${auctionId}:`,
				error
			);
			if (callback) {
				callback({
					status: "error",
					message: error.message || "Gagal melakukan bid",
				});
			}
		} finally {
			delete auctionTimers[auctionId];
		}
	});

	socket.on("place_bid", async (payload, callback) => {
		try {
			// mugnkin panggil service untuk validasi dan simpan ke db
			// const newbid = await auctionservice.createbid(payload);

			const userId = socket.user.id;
			const userRole = socket.user.role;

			if (userRole !== "BUYER") {
				return socket.emit("error_message", "Only buyers can bid");
			}

			// Check feature flag
			try {
				const featureCheck = await checkUserFeature(userId, "auction_enabled");

				if (!featureCheck.is_enabled) {
					let message = "Auction feature is currently disabled";

					if (featureCheck.reason) {
						const blockedBy =
							featureCheck.blocked_by === "global"
								? "globally"
								: "for your account";
						message += ` ${blockedBy}. Reason: ${featureCheck.reason}`;
					}

					if (callback) {
						callback({
							status: "error",
							message: message,
						});
					}
					return;
				}
			} catch (featureError) {
				console.error("Feature flag check error:", featureError);
			}

			// Check feature flag
			try {
				const featureResponse = await fetch(
					`http://node:3000/features/check/${userId}/auction_enabled`
				);
				const featureData = await featureResponse.json();

				if (!featureData.success || !featureData.data.is_enabled) {
					let message = "Auction feature is currently disabled";

					if (featureData.data.reason) {
						const blockedBy =
							featureData.data.blocked_by === "global"
								? "globally"
								: "for your account";
						message += ` ${blockedBy}. Reason: ${featureData.data.reason}`;
					}

					if (callback) {
						callback({
							status: "error",
							message: message,
						});
					}
					return;
				}
			} catch (featureError) {
				console.error("Feature flag check failed:", featureError);
				// Fail-safe: allow bid jika feature check error
			}
			const auctionId = payload.auctionId;
			const roomName = `auction_${auctionId}`;

			// validasi & insert bid ke db
			// const result = await db.tx(async t => {

			//     //  TODO: (Logic potong saldo, insert bid)
			//     return t.one(`
			//         UPDATE auctions
			//         SET current_price = $1,
			//             end_time = NOW() + INTERVAL '15 seconds'
			//         WHERE auction_id = $2
			//         RETURNING *
			//     `, [payload.amount, auctionId]);
			// });
			// const result2 = await db.tx(async t => {
			//     return t.one(`
			//         INSERT INTO
			//         auction_bids (auction_id,bidder_id, bid_amount, bid_time)
			//         VALUES ($1, $2, $3, $4)
			//         RETURNING *
			//     `, [auctionId, userId, payload.amount, new Date()]);
			// });
			const result = await placeBidTransaction(
				auctionId,
				userId,
				payload.amount
			);

			// broadcast bid baru
			io.to(`auction_${auctionId}`).emit(`auction_${auctionId}_bid`, {
				amount: result.auction.current_price,
				timestamp: result.bid.bid_time,
				bidder_id: userId,
			});

			console.log("kintil");
			io.emit(`auction_update_bid`, {
				auction_id: auctionId,
				current_price: result.auction.current_price,
				amount: result.auction.current_price,
				timestamp: result.bid.bid_time,
			});
			console.log("kintil2");

			if (result.previous_winner_id && result.previous_winner_id !== userId) {
				//TODO: notif
			}

			// console.log(`User ${userId} melakukan bid sebesar ${payload.amount} dengan idd ${result2.bid_id}`);

			// io.to(roomName).emit(`auction_${auctionId}_bid`, {
			//     amount: result.current_price,
			//     timestamp: result2.last_bid_at,
			//     // kirim deadline baru ke client
			//     new_deadline: new Date(new Date(result2.bid_time).getTime() + 15000).toISOString()
			// });

			if (auctionTimers[auctionId]) {
				clearTimeout(auctionTimers[auctionId]);
			}

			auctionTimers[auctionId] = setTimeout(async () => {
				console.log(`Auction ${auctionId} Time's Up! Closing...`);

				try {
					const lastBid = await db.one(
						`
                        SELECT bidder_id, bid_amount
                        FROM auction_bids
                        WHERE auction_id = $1
                        ORDER BY bid_time DESC LIMIT 1
                    `,
						[auctionId]
					);

					const winnerId = lastBid.bidder_id;
					const finalPrice = lastBid.bid_amount;

					const { orderId } = await finalizeAuctionOrder(
						auctionId,
						winnerId,
						finalPrice
					);

					console.log(`Order ${orderId} created for Auction ${auctionId}`);

					// broadcast
					io.to(roomName).emit(`auction_${auctionId}_status`, {
						status: "ended",
						winner_id: winnerId,
						order_id: orderId,
					});
				} catch (error) {
					console.error(
						`FATAL ERROR creating order for Auction ${auctionId}:`,
						error
					);
					// todo: balikin uang?
				} finally {
					delete auctionTimers[auctionId];
				}
			}, 15000);

			if (callback) {
				callback({
					status: "success",
					message: `User ${userId} melakukan bid sebesar ${payload.amount}, `,
					data: result,
				});
			}
		} catch (error) {
			if (callback) {
				callback({
					status: "error",
					message: error.message || "Gagal melakukan bid",
				});
			}
		}
	});
};
