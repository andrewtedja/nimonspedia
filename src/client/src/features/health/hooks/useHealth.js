import { useQuery } from '@tanstack/react-query';
import { fetchNodeHealth, fetchPhpHealth } from '../api';

export const useNodeHealth = () => {
  return useQuery({
    queryKey: ['health', 'node'],
    queryFn: fetchNodeHealth,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const usePhpHealth = () => {
  return useQuery({
    queryKey: ['health', 'php'],
    queryFn: fetchPhpHealth,
    retry: 1,
    refetchOnWindowFocus: false,
  });
};