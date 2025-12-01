import { QueryClient } from '@tanstack/react-query';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 1, // 1 menit
      retry: 1,
      refetchOnWindowFocus: false, // jangan refresh saat ganti tab (hemat resource)
    },
  },
});