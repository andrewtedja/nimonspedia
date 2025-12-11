import React from 'react';
import { useParams } from 'react-router-dom';
import { useAuctionDetail } from '@/features/auction/hooks/useAuctionDetail';
import LiveTimer from '@/features/auction/components/LiveTimer';
import BidInput from '@/features/auction/components/BidInput';
import BidHistory from '@/features/auction/components/BidHistory';
import { useAuth } from '@/hooks/useAuth';

export default function AuctionDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const {
    auction,
    serverOffset,
    isLoading,
    placeBid,
    isBidding,
    stopAuction
  } = useAuctionDetail(id);

  if (isLoading || !auction) return <div className="p-10 text-center">Loading Auction...</div>;

  const isSeller = false;//user?.id === auction.seller.id;

  return (
    <div className="container mx-auto max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

        <div className="lg:col-span-5">
          <div className="bg-white rounded-lg border p-2 mb-4">
            <img
              src={auction.product.main_image_path || '/assets/placeholder.jpg'}
              alt={auction.product.product_name}
              className="w-full h-auto rounded-md object-cover aspect-square"
              onError={(e) => {
                if (e.currentTarget.src.includes('placeholder.jpg')) return;
                e.currentTarget.src = '/assets/placeholder.jpg';
              }}
            />
          </div>
          <div className="flex items-center gap-3 p-4 bg-white border rounded-lg">
             <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                <span className="material-icons text-gray-500">store</span>
             </div>
             <div>
                <p className="font-bold text-sm">{auction.product.store.store_name}</p>
                <p className="text-xs text-green-600 font-semibold cursor-pointer">Kunjungi Toko</p>
             </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <h1 className="text-2xl font-bold text-gray-800 mb-2">{auction.product.name}</h1>
          <div className="flex items-center gap-2 mb-6">
             <span className={`px-2 py-1 text-xs font-bold rounded ${
                 auction.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-200 text-gray-600'
             }`}>
                {auction.status.toUpperCase()}
             </span>
             {auction.status === 'cancelled' && (
                 <span className="text-xs text-red-500">Dibatalkan oleh penjual</span>
             )}
          </div>

          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm mb-6">
            <div className="flex justify-between items-start mb-4">
               <div>
                  <p className="text-sm text-gray-500 mb-1">Harga Saat Ini</p>
                  <h2 className="text-3xl font-bold text-gray-800">
                    Rp {auction.current_price.toLocaleString()}
                  </h2>
               </div>
               <LiveTimer
                  lastBidTime={auction.last_bid_at}
                  startTime={auction.start_time?.date}
                  endTime={auction.end_time?.date}
                  status={auction.status}
                  serverTimeOffset={serverOffset}
               />
            </div>

            {!isSeller ? (
              // BUYER VIEW
              <BidInput
                auction={auction}
                userBalance={user?.balance || 0}
                onBid={placeBid}
                isBidding={isBidding}
              />
            ) : (
              // SELLER VIEW
              <div className="mt-4 p-4 bg-yellow-50 rounded border border-yellow-200">
                <p className="font-bold text-yellow-800 mb-2">Panel Penjual</p>
                {auction.bidders === 0 ? (
                    <button
                       onClick={() => {
                           if(confirm('Yakin batalkan lelang?')) stopAuction({ auctionId: id, action: 'cancel' });
                       }}
                       className="w-full bg-red-100 text-red-600 py-2 rounded font-bold hover:bg-red-200"
                    >
                       Batalkan Lelang
                    </button>
                ) : (
                    <button
                       onClick={() => stopAuction({ auctionId: id, action: 'stop' })}
                       className="w-full bg-orange-100 text-orange-600 py-2 rounded font-bold hover:bg-orange-200"
                       disabled={auction.status !== 'active'}
                    >
                       Hentikan Lelang Sekarang (Menangkan Bid Tertinggi)
                    </button>
                )}
              </div>
            )}
          </div>

          <div className="mb-8">
            <h3 className="font-bold text-lg mb-2">Deskripsi Produk</h3>
            <div
              className="prose text-sm text-gray-600"
              dangerouslySetInnerHTML={{ __html: auction.product.description }}
            />
          </div>

          <BidHistory auctionId={id} currentUserId={user?.id} />
        </div>
      </div>
    </div>
  );
}