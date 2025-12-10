import React, { useState } from 'react';
import { useAuctionList } from '@/features/auction/hooks/useAuctionList';
import AuctionCard from '@/features/auction/components/AuctionCard';

const AuctionListPage = () => {
  const [page, setPage] = useState(1);
  const {
    auctions,
    pagination,
    isLoading,
    filters,
    actions
  } = useAuctionList();


  const handleNextPage = () => {
    actions.setBeforeId(null);
    actions.setAfterId(pagination.after_cursor_id);
    setPage(p => p + 1);
  }

  const handlePreviousPage = () => {
    actions.setAfterId(null);
    actions.setBeforeId(pagination.before_cursor_id);
    setPage(p => p - 1);
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      <div className="container mx-auto max-w-6xl px-4 pt-6">
             <input
                type="text"
                placeholder="Cari produk atau toko..."
                value={filters.search}
                onChange={(e) => {
                    actions.setSearch(e.target.value);
                }}
                className="w-full pl-10 pr-4 py-3 rounded-lg border border-gray-200 focus:border-green-500 focus:ring-1 focus:ring-green-500 outline-none shadow-sm"
             />
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Daftar Lelang</h1>

        <div className="mb-6">
          <div className="relative">

             <span className="material-icons absolute left-3 top-3.5 text-gray-400">search</span>
          </div>
        </div>

        <div className="flex border-b border-gray-200 mb-6">
          <button
            onClick={() => { actions.setStatus('active'); actions.setAfterId(null); actions.setBeforeId(null); setPage(1); }}
            className={`pb-3 px-6 text-sm font-semibold transition-colors relative ${
              filters.status === 'active'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-green-600'
            }`}
          >
            Lelang Aktif
          </button>
          <button
            onClick={() => { actions.setStatus('scheduled'); actions.setAfterId(null); actions.setBeforeId(null); setPage(1); }}
            className={`pb-3 px-6 text-sm font-semibold transition-colors relative ${
              filters.status === 'scheduled'
                ? 'text-green-600 border-b-2 border-green-600'
                : 'text-gray-500 hover:text-green-600'
            }`}
          >
            Lelang Akan Datang
          </button>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 animate-pulse">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-gray-200 aspect-[3/4] rounded-lg"></div>
            ))}
          </div>
        ) : auctions.length === 0 ? (
           <div className="text-center py-20 text-gray-500">
              <span className="material-icons text-6xl mb-2">:(</span>
              <p>Tidak ada lelang ditemukan.</p>
           </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
            {auctions.map((auction) => (
              <AuctionCard
                key={auction.auction_id}
                auction={auction}
                // onStatusChange={actions.handleAuctionStatusChange}
                onStatusChange={() => console.log("aaaaa")}
              />
            ))}
          </div>
        )}

        {pagination && (
          <div className="flex justify-center mt-10 gap-2">
            <button
              disabled={(!pagination.is_forward && !pagination.has_next) || (filters.afterId == null && pagination.is_forward)}
              onClick={handlePreviousPage}
              className="px-4 py-2 bg-white border rounded disabled:opacity-50 hover:bg-gray-50 text-sm"
            >
              Prev
            </button>
            <span className="px-4 py-2 text-sm text-gray-600 font-medium">
               Hal {page}
            </span>
            <button
              disabled={(pagination.is_forward && !pagination.has_next)}
              onClick={handleNextPage}
              className="px-4 py-2 bg-white border rounded disabled:opacity-50 hover:bg-gray-50 text-sm"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AuctionListPage;