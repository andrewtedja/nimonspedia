const StatusCard = ({ title, data, isLoading, isError, error }) => {
  let statusColor = 'bg-gray-100 border-gray-300';
  let statusText = 'Unknown';

  if (isLoading) {
    statusText = 'Checking...';
    statusColor = 'bg-blue-50 border-blue-200 animate-pulse';
  } else if (isError) {
    statusText = 'Error';
    statusColor = 'bg-red-50 border-red-200 text-red-700';
  } else if (data?.success) {
    statusText = 'Online';
    statusColor = 'bg-white border-green-200 text-green';
  }

  return (
    <div className={`p-6 rounded-lg border-2 ${statusColor} shadow-sm`}>
      <h3 className="text-lg font-bold mb-2">{title}</h3>

      <div className="flex items-center gap-2 mb-4">
        <span className={`h-3 w-3 rounded-full ${data?.success ? 'bg-green-500' : 'bg-red-500'}`}></span>
        <span className="font-semibold uppercase tracking-wide text-sm">{statusText}</span>
      </div>

      <div className="text-sm font-mono bg-black p-2 rounded">
        {isLoading && <p>Connecting...</p>}
        {isError && <p>{error.message}</p>}
        {data && (
          <pre className="whitespace-pre-wrap text-xs">
            {JSON.stringify(data, null, 2)}
          </pre>
        )}
      </div>
    </div>
  );
};

export default StatusCard;