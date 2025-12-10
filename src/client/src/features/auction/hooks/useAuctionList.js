import { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { getAuctions } from '../api';
import { useSocketEvent } from '@/hooks/useSocket';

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
  const queryClient = useQueryClient();

  const { data, isLoading, isError, _refetch } = useQuery({
    queryKey: ['auctions', status, debouncedSearch, limit, afterId, beforeId],
    queryFn: () => getAuctions({ status, search: debouncedSearch, limit, after_id: afterId, before_id: beforeId }),
    keepPreviousData: true, // data lama tetap tampil saat loading page baru
    onSuccess: (data) => {
      console.log(data);
      console.log("MEMEKK")
    }
  });

  useSocketEvent('auction_update', (updatedAuction) => {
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