import { axiosPhp } from '@/lib/axios';

export const getAuctions = async ({ status, limit, search, after_id, before_id}) => {
  const params = { status, limit, after_id, before_id };
  if (search) params.search = search;

  const { data } = await axiosPhp.get('/auctions', { params });
  return data; // {auction pagination}
};