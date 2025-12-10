import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { axiosPhp } from '@/lib/axios';
import { AuthContext } from '@/contexts/AuthContext';

export const AuthProvider = ({ children }) => {
    const getUserProfile = async () => {
        const { data } = await axiosPhp.get('/auth/self');
        return data;
    };
  const { data: user, isLoading, _isError, _refetch } = useQuery({
    queryKey: ['authUser'],
    queryFn: async () => {
      try {
        const regularUser = await getUserProfile();
        return regularUser.data;
      } catch (err) {
        console.log(err)
        return null;
      }
    },
    retry: false,
    refetchOnWindowFocus: false,
    staleTime: 1000 * 60 * 5, // cache user data selama 5 menit
  });


  const value = {
    user,
    isLoading,
    isAuthenticated: !!user,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};