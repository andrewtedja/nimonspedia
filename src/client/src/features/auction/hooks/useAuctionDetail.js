import { useState, useEffect, useEffectEvent } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getAuctionDetail, cancelAuction } from '../api';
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

  useEffect(() => {
    if (!auctionId || !isConnected) return;

    const roomName = `auction_${auctionId}`;

    socket.emit('join_auction', roomName);
    console.log(`joining socket room: ${roomName}`);

    // cleanup
    // return () => {
    //   socket.emit('leave_auction', roomName);
    //   console.log(`leaving socket room: ${roomName}`);
    // };

  }, [auctionId, isConnected, socket]);

  useSocketEvent(`auction_${auctionId}_bid`, (payload) => {
    alert("dumbass");
    console.log(payload)
    setRealtimeAuction((prev) => ({
      ...prev,
      current_price: payload.amount,
      bidders: (prev?.bidders || 0) + 1
    }));
    // invalidate history bids agar tabel update
    queryClient.invalidateQueries(['auction_bids', auctionId]);
  });

  useSocketEvent(`auction_${auctionId}_status`, (payload) => {
    setRealtimeAuction((prev) => ({ ...prev, status: payload.status }));
    queryClient.invalidateQueries(['auction', auctionId]);

    if (payload.status === 'ended') {
      alert("exit")
      const roomName = `auction_${auctionId}`;
      socket.emit(`leave_auction`, roomName);
    }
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
const stopBid = (payload) => {
    return new Promise((resolve, reject) => {
      if (!isConnected) {
        return reject(new Error("Koneksi terputus. Coba refresh halaman."));
      }

      alert("stopping")
      // emit event dengan payload DAN callback (ack)
      socket.emit('stop_auction', payload, (response) => {
        // Handle response dari callback backend
        alert(response.status);
        if (response.status === 'success') {
          resolve(response.data);
        } else {
          reject(new Error(response.message || "Gagal menyetop lelang"));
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
    mutationFn: stopBid,
    onSuccess: () => queryClient.invalidateQueries(['auction', auctionId])
  });

  const cancelMutation = useMutation({
    mutationFn: cancelAuction,
    onSuccess: () => queryClient.invalidateQueries(['auction', auctionId])
  });

  return {
    auction: realtimeAuction,
    serverOffset,
    isLoading,
    error,
    placeBid: bidMutation.mutate,
    isBidding: bidMutation.isPending,
    stopAuction: stopMutation.mutate,
    cancelAuction: cancelMutation.mutate
  };
};