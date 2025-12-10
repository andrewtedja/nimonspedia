import React, { useState, useCallback, useEffect, useEffectEvent } from 'react';

const AuctionTimer = ({ startTime, endTime, status, onTimeUp }) => {
  const [timeLeft, setTimeLeft] = useState('');

    const calculateTime = useCallback(() => {
      const now = new Date().getTime();
      // Jika status scheduled, hitung mundur ke start_time
      // Jika status active, hitung mundur ke end_time
      const target = status === 'scheduled'
        ? new Date(startTime).getTime()
        : new Date(endTime).getTime();

      const distance = target - now;

      if (distance < 0) {
        // Waktu habis
        if (onTimeUp) onTimeUp(); // Trigger callback (misal: refresh list)
        return "00:00:00";
      }

      // Format HH:MM:SS
      const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((distance % (1000 * 60)) / 1000);

      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }, [endTime, onTimeUp, startTime, status]);

  const updateTime = useEffectEvent(() => {
    setTimeLeft(calculateTime());
  });

  useEffect(() => {

    // Initial render
    updateTime();

    // Update setiap 1 detik [cite: 356, 364]
    const interval = setInterval(() => {
      setTimeLeft(calculateTime());
    }, 1000);

    return () => clearInterval(interval);
  }, [startTime, endTime, status, onTimeUp, calculateTime]);

  return (
    <div className={`text-xs font-bold px-2 py-1 rounded-full inline-flex items-center gap-1
      ${status === 'active' ? 'bg-red-100 text-red-600' : 'bg-orange-100 text-orange-600'}`}>
      <span className="material-icons text-[10px]">schedule</span>
      {status === 'scheduled' ? `Mulai dlm ${timeLeft}` : `Berakhir dlm ${timeLeft}`}
    </div>
  );
};

export default AuctionTimer;