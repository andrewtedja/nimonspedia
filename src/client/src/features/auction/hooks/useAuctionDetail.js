import { useState, useEffect, useEffectEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAuctionDetail, stopAuction } from '../api';
import { useSocketEvent, useSocket } from '@/hooks/useSocket';

export const useAuctionDetail = (auctionId) => {
  const queryClient = useQueryClient();
  const { socket, isConnected } = useSocket();

  const { data, isLoading, error } = useQuery({
    queryKey: ['auction', auctionId],
    queryFn: () => getAuctionDetail(auctionId),
    refetchInterval: 5000,
  });

  const [realtimeAuction, setRealtimeAuction] = useState(null);
  const [serverOffset, setServerOffset] = useState(0);

  const updateAuction = useEffectEvent(() => {
      setRealtimeAuction(data);
  });

  const updateServerOffset = useEffectEvent(() => {
        //  drift client vs server
        // console.log("perbabian")
        // console.log(data)
      const serverTime = new Date(data.server_time).getTime();
      const clientTime = Date.now();
      setServerOffset(clientTime - serverTime);
  });

  // sync data
  useEffect(() => {
    if (data) {
        console.log("data change");
        updateAuction();
        updateServerOffset();
    }
  }, [data]);

  useSocketEvent(`auction_${auctionId}_bid`, (payload) => {
    setRealtimeAuction((prev) => ({
      ...prev,
      current_price: payload.amount,
      last_bid_at: payload.timestamp, // Ini akan mereset timer di UI
      bidder_count: (prev?.bidder_count || 0) + 1
    }));
    // invalidate history bids agar tabel update
    queryClient.invalidateQueries(['auction_bids', auctionId]);
  });

  useSocketEvent(`auction_${auctionId}_status`, (payload) => {
    setRealtimeAuction((prev) => ({ ...prev, status: payload.status }));
    queryClient.invalidateQueries(['auction', auctionId]);
  });

  const placeBidSocket = (payload) => {
    return new Promise((resolve, reject) => {
      if (!isConnected) {
        return reject(new Error("Koneksi terputus. Coba refresh halaman."));
      }

      // emit event dengan payload DAN callback (ack)
      socket.emit('place_bid', payload, (response) => {
        // Handle response dari callback backend
        if (response.status === 'success') {
          resolve(response.data);
        } else {
          reject(new Error(response.message || "Gagal bid"));
        }
      });

      // timeout jika server tidak membalas dalam 5 detik
      setTimeout(() => {
          reject(new Error("Request timeout. Server tidak merespons."));
      }, 5000);
    });
  };
  const bidMutation = useMutation({
    mutationFn: placeBidSocket,
    onSuccess: () => {
       alert("Bid berhasil ditempatkan!");
    },
    onError: (err) => alert(err.message || "Gagal bid")
  });

  const stopMutation = useMutation({
    mutationFn: stopAuction,
    onSuccess: () => queryClient.invalidateQueries(['auction', auctionId])
  });

  return {
    auction: realtimeAuction,
    serverOffset,
    isLoading,
    error,
    placeBid: bidMutation.mutate,
    isBidding: bidMutation.isPending,
    stopAuction: stopMutation.mutate
  };
};