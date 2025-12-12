import React, { useState, useEffect } from 'react';

const LiveTimer = ({startTime, endTime, status, lastBidTime, serverTimeOffset = 0 }) => {
  const [displayTime, setDisplayTime] = useState("Loading...");

  const formatTime = (ms) => {
     const h = Math.floor(ms / 3600000);
     const m = Math.floor((ms % 3600000) / 60000);
     const s = Math.floor((ms % 60000) / 1000);
     return `${h}:${m}:${s}`;
  }; const [isFrozen, setIsFrozen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = Date.now() - serverTimeOffset;

      // SCHEDULED
      if (status === 'scheduled') {
        const start = new Date(startTime).getTime();
        const diff = start - now;

        if (diff <= 0) {
            setDisplayTime("Waiting Server...");
        } else {
            setDisplayTime(formatTime(diff)); // Format jam:menit:detik
        }
        setIsFrozen(false);
        return;
      }

      // console.log("loh heh");
      // console.log(lastBidTime);

      // ACTIVE TAPI BELUM ADA BID (FREEZE DI 15 DETIK)
      if (status === 'active' && !lastBidTime) {
        setDisplayTime("00:15:00"); // Static Freeze
        setIsFrozen(true);
        return;
      }

      // ACTIVE & UDH ADA BID (Hitung Mundur 15 Detik)
      if (status === 'active' && lastBidTime) {
        const bidTime = new Date(lastBidTime).getTime();
        const deadline = bidTime + 15000;
        const diff = deadline - now;
        // console.log(bidTime + " " + deadline + " " + now + " " + diff);
        //1765385364000 1765385379000 1765435767309 -50388309

        if (diff <= 0) {
          setDisplayTime("Menunggu Hasil...");
        } else {
          const seconds = Math.floor(diff / 1000);
          const ms = Math.floor((diff % 1000) / 10);
          setDisplayTime(`00:${seconds.toString().padStart(2, '0')}:${ms.toString().padStart(2, '0')}`);
        }
        setIsFrozen(false);
        return;
      }

      // END
      if (status === 'ended') {
        setDisplayTime("LELANG SELESAI");
        setIsFrozen(false);
      }

    }, 50);

    return () => clearInterval(interval);
  }, [startTime, endTime, status, lastBidTime, serverTimeOffset]);



  return (
    <div className={`flex flex-col items-end ${isFrozen ? 'opacity-100' : ''}`}>
      <span className="text-xs text-gray-500">
        {status === 'scheduled' ? 'Dimulai Dalam' : 'Batas Waktu'}
      </span>
      <div className={`text-2xl font-mono font-bold
        ${isFrozen ? 'text-blue-600' : ''}
        ${status === 'active' && !isFrozen && parseInt(displayTime.split(':')[1]) < 5 ? 'text-red-600 animate-pulse' : 'text-gray-800'}
      `}>
        {displayTime}
      </div>
      {isFrozen && status === 'active' && (
        <span className="text-xs text-blue-500 font-semibold animate-bounce">
          Menunggu Bid Pertama...
        </span>
      )}
    </div>
  );
};

export default LiveTimer;
