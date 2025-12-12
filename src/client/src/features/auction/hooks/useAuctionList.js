import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAuctions } from '../api';
import { useSocket, useSocketEvent } from '@/hooks/useSocket';

const useDebounce = (value, delay) => {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
};

export const useAuctionList = () => {
  const [status, setStatus] = useState('active');
  const [search, setSearch] = useState('');
  const [limit, setLimit] = useState(4);
  const [afterId, setAfterId] = useState(null);
  const [beforeId, setBeforeId] = useState(null);
  const debouncedSearch = useDebounce(search, 500);
  const { socket, isConnected } = useSocket();
  const queryClient = useQueryClient();

  useEffect(() => {
    if (isConnected) {
        socket.emit('join_auction', 'auction_lobby');
    }
    return () => {
        if (isConnected) socket.emit('leave_auction', 'auction_lobby');
    };
}, [isConnected, socket]);

  const { data, isLoading, isError, _refetch } = useQuery({
    queryKey: ['auctions', status, debouncedSearch, limit, afterId, beforeId],
    queryFn: () => getAuctions({ status, search: debouncedSearch, limit, after_id: afterId, before_id: beforeId }),
    keepPreviousData: false // data lama tetap tampil saat loading page baru
  });

  useSocketEvent('auction_update_active', (updatedAuction) => {
    // optimistic update
    queryClient.setQueryData(['auctions', status, debouncedSearch, afterId, beforeId], (oldData) => {
      if (!oldData) return oldData;

      const updatedList = oldData.auctions.map((auc) => {
        if (auc.auction_id === updatedAuction.auction_id) {
          // update auction data
          return { ...auc, ...updatedAuction };
        }
        return auc;
      });

      return {
        ...oldData,
        auctions: updatedList
      };
    });
  });

  useSocketEvent('auction_list_update', (event) => {

    console.log("update auctions:", event);
    queryClient.invalidateQueries(['auctions']);
});

useSocketEvent('auction_update_bid', (_payload) => {
    // Payload: { auction_id, current_price, last_bid_at, ... }
      queryClient.invalidateQueries(['auctions']);

    // queryClient.setQueryData(['auctions', status, debouncedSearch, afterId, beforeId], (oldData) => {
    //     if (!oldData) return oldData;

    //     return {
    //         ...oldData,
    //         auctions: oldData.auctions.map(auc => {
    //             if (auc.auction_id === payload.auction_id) {
    //                 return {
    //                     ...auc,
    //                     current_price: payload.amount,
    //                     last_bid_at: payload.timestamp,
    //                     bidder_count: (auc.bidder_count || 0) + 1
    //                 };
    //             }
    //             return auc;
    //         })
    //     };
    // });
});

  const handleAuctionStatusChange = () => {
      // invalidate data, refetch
      queryClient.invalidateQueries(['auctions']);
  };

  return {
    auctions: data?.data || [],
    pagination: data?.pagination,
    isLoading,
    isError,
    filters: { status, search, limit, afterId, beforeId },
    actions: { setStatus, setSearch, setLimit, setAfterId, setBeforeId, handleAuctionStatusChange }
  };
};