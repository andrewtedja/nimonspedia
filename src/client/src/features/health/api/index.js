import { axiosNode, axiosPhp } from '@/lib/axios';

export const fetchNodeHealth = async () => {
  const { data } = await axiosNode.get('/health');
  return data;
};

export const fetchPhpHealth = async () => {
  const { data } = await axiosPhp.get('/health');
  return data;
};