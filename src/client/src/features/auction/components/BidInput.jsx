import React, { useState } from 'react';

const BidInput = ({ auction, userBalance, onBid, isBidding }) => {
  const minBid = auction.current_price + auction.min_increment;
  const [amount, setAmount] = useState(minBid);

  const isValid = amount >= minBid && userBalance >= amount;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isValid) onBid({ auctionId: auction.auction_id, amount });
  };

  if (auction.status !== 'active') return null;

  return (
    <div className="p-4 bg-white border border-gray-200 rounded-lg shadow-sm mt-4">
      <h3 className="font-bold text-gray-800 mb-2">Tawar Barang</h3>

      <div className="flex justify-between text-sm mb-2">
        <span className="text-gray-500">Saldo Anda:</span>
        <span className="font-bold">Rp {userBalance.toLocaleString()}</span>
      </div>

      <div className="flex justify-between text-sm mb-4">
        <span className="text-gray-500">Min. Tawaran:</span>
        <span className="text-orange-600 font-semibold">Rp {minBid.toLocaleString()}</span>
      </div>

      <form onSubmit={handleSubmit} className="flex gap-2">
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
          className="flex-1 border border-gray-300 rounded-lg px-3 py-2 focus:ring-green-500 focus:border-green-500"
        />
        <button
          type="submit"
          disabled={!isValid || isBidding}
          className="bg-green-600 text-white px-6 py-2 rounded-lg font-bold hover:bg-green-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
        >
          {isBidding ? 'Loading...' : 'Place Bid'}
        </button>
      </form>
      {!isValid && userBalance < amount && (
        <p className="text-xs text-red-500 mt-2">Saldo tidak mencukupi.</p>
      )}
    </div>
  );
};

export default BidInput;