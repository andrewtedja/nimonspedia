import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { getBidHistory } from '../api';

const BidHistory = ({ auctionId, currentUserId }) => {
  const { data } = useQuery({
    queryKey: ['auction_bids', auctionId],
    queryFn: () => getBidHistory({ id: auctionId, page: 1 }),
    refetchInterval: 5000
  });

  const bids = data?.bids || [];

  return (
    <div className="mt-6">
      <h3 className="font-bold text-lg mb-3">Riwayat Penawaran</h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left">
          <thead className="text-gray-500 bg-gray-50">
            <tr>
              <th className="px-4 py-2">Penawar</th>
              <th className="px-4 py-2">Jumlah</th>
              <th className="px-4 py-2">Waktu</th>
            </tr>
          </thead>
          <tbody>
            {bids.map((bid) => (
              <tr key={bid.id} className={`border-b ${bid.user_id === currentUserId ? 'bg-green-50' : ''}`}>
                <td className="px-4 py-2 font-medium">
                  {bid.user_id === currentUserId ? 'Anda' : bid.user_name}
                </td>
                <td className="px-4 py-2">Rp {bid.amount.toLocaleString()}</td>
                <td className="px-4 py-2 text-gray-500">
                    {new Date(bid.created_at).toLocaleTimeString()}
                </td>
              </tr>
            ))}
            {bids.length === 0 && (
                <tr><td colSpan="3" className="p-4 text-center text-gray-400">Belum ada penawaran</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default BidHistory;