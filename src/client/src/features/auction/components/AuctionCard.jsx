import React from 'react';
import { useNavigate } from 'react-router-dom';
import AuctionTimer from './AuctionTimer';

// Helper format rupiah
const formatRupiah = (number) => {
  return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(number);
};

const AuctionCard = ({ auction, onStatusChange }) => {
  const _navigate = useNavigate();

  return (
    <div
      className="bg-white rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow cursor-pointer overflow-hidden flex flex-col h-full"
    >
      {/* Product Image */}
      <div className="relative aspect-square w-full">
        <img
          src={auction.product.main_image_path || 'assets/placeholder.jpg'}
          alt={auction.product.product_name}
          className="w-full h-full object-cover"
          onError={(e) => {e.currentTarget.src = 'assets/placeholder.jpg'; console.log(e)}}
        />
        {/* Badge Status */}
        <div className="absolute top-2 right-2">
            <AuctionTimer
                startTime={auction.start_time}
                endTime={auction.end_time}
                status={auction.status}
                onTimeUp={onStatusChange} // Auto UI change tanpa refresh
            />
        </div>
      </div>

      {/* Content */}
      <div className="p-3 flex flex-col flex-1">
        <h3 className="text-sm font-semibold text-gray-800 line-clamp-2 mb-1">
          {auction.product.product_name}
        </h3>

        <div className="flex items-center gap-1 text-xs text-gray-500 mb-2">
           <span className="material-icons text-[12px]">store</span>
           {auction.product.store.store_name}
        </div>

        <div className="mt-auto">
          <p className="text-xs text-gray-500">
            {auction.status === 'active' ? 'Penawaran Tertinggi' : 'Harga Awal'}
          </p>
          <p className="text-base font-bold text-green-600">
             {formatRupiah(auction.status === 'active' ? auction.current_price : auction.starting_price)}
          </p>

          {/* Bidder Count */}
          <div className="mt-2 flex items-center justify-between text-xs text-gray-400">
             <span>{auction.bidders} Penawar</span>
             {auction.status === 'active' && <span className="text-red-500 font-semibold">Live</span>}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuctionCard;