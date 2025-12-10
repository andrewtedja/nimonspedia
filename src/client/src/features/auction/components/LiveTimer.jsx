import React, { useState, useEffect } from 'react';

const LiveTimer = ({ lastBidTime, status, serverTimeOffset }) => {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (status !== 'active') return;

    const interval = setInterval(() => {
      // 1. Hitung waktu sekarang (dikoreksi dengan offset server)
      const now = Date.now() - serverTimeOffset;

      // 2. Tentukan Deadline: 15 detik setelah bid terakhir
      // Jika belum ada bid, gunakan waktu lain (misal hard deadline atau 15 dtk dr start)
      const lastActivity = lastBidTime ? new Date(lastBidTime).getTime() : now;
      const deadline = lastActivity + 15000; // 15 Detik Rule

      const diff = deadline - now;

      if (diff <= 0) {
        setTimeLeft(0);
        // Logic trigger end bisa ditangani via socket event dari server
        // agar lebih aman, jangan trigger dari client timer.
      } else {
        setTimeLeft(diff);
      }
    }, 100); // Update tiap 100ms agar smooth

    return () => clearInterval(interval);
  }, [lastBidTime, status, serverTimeOffset]);

  // Format MM:SS:ms
  const seconds = Math.floor((timeLeft / 1000) % 60);
  const ms = Math.floor((timeLeft % 1000) / 10); // 2 digit ms

  if (status === 'scheduled') return <span className="text-orange-500 font-bold">Akan Dimulai</span>;
  if (status !== 'active') return <span className="text-gray-500 font-bold">Berakhir</span>;

  return (
    <div className="flex flex-col items-end">
      <span className="text-xs text-gray-500">Sisa Waktu (Soft Close)</span>
      <div className={`text-2xl font-mono font-bold ${timeLeft < 5000 ? 'text-red-600 animate-pulse' : 'text-gray-800'}`}>
        00:{seconds.toString().padStart(2, '0')}:{ms.toString().padStart(2, '0')}
      </div>
    </div>
  );
};

export default LiveTimer;