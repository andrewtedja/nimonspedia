import { useState, useEffect, useEffectEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAuctionDetail, placeBid, stopAuction } from '../api';
import { useSocketEvent } from '@/hooks/useSocket';

export const useAuctionDetail = (auctionId) => {
  const queryClient = useQueryClient();

  const { data, isLoading, error } = useQuery({
    queryKey: ['auction', auctionId],
    queryFn: () => getAuctionDetail(auctionId),
    refetchInterval: 30000,
  });

  const [realtimeAuction, setRealtimeAuction] = useState(null);
  const [serverOffset, setServerOffset] = useState(0);

  const updateAuction = useEffectEvent(() => {
      setRealtimeAuction(data);
  });

  const updateServerOffset = useEffectEvent(() => {
        // Hitung drift waktu client vs server
      const serverTime = new Date(data.server_time).getTime();
      const clientTime = Date.now();
      setServerOffset(serverTime - clientTime);
  });

  // Sync data query ke local state
  useEffect(() => {
    if (data) {
        console.log("data change");
        updateAuction();
        updateServerOffset();
    }
  }, [data]);

  // Event: Bid Baru Masuk (Reset Timer 15s)
  useSocketEvent(`auction_${auctionId}_bid`, (payload) => {
    setRealtimeAuction((prev) => ({
      ...prev,
      current_price: payload.amount,
      last_bid_at: payload.timestamp, // Ini akan mereset timer di UI
      bidder_count: (prev?.bidder_count || 0) + 1
    }));
    // Invalidate history bids agar tabel update
    queryClient.invalidateQueries(['auction_bids', auctionId]);
  });

  // Event: Status Berubah (Ended/Cancelled)
  useSocketEvent(`auction_${auctionId}_status`, (payload) => {
    setRealtimeAuction((prev) => ({ ...prev, status: payload.status }));
    queryClient.invalidateQueries(['auction', auctionId]);
  });

  // 3. Mutations (Aksi User)
  const bidMutation = useMutation({
    mutationFn: placeBid,
    onSuccess: () => {
       alert("Bid berhasil ditempatkan!");
    },
    onError: (err) => alert(err.response?.data?.message || "Gagal bid")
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