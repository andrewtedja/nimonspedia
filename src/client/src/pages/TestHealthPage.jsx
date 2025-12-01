import StatusCard from '@/features/health/components/StatusCard';

import { useNodeHealth, usePhpHealth } from '@/features/health/hooks/useHealth';



export default function TestHealthPage() {
  const nodeHealth = useNodeHealth();
  const phpHealth = usePhpHealth();

  return (
    <div className="min-h-screen p-10">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
          System Health Check
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Node.js Health */}
          <StatusCard
            title="Node.js Server (WebSocket & Admin)"
            {...nodeHealth}
          />

          {/* PHP Health */}
          <StatusCard
            title="PHP Server (Legacy)"
            {...phpHealth}
          />
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => {
              nodeHealth.refetch();
              phpHealth.refetch();
            }}
            className="px-6 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
          >
            Refresh Status
          </button>
        </div>
      </div>
    </div>
  );
}