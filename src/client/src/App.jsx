import { Routes, Route } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClient } from '@/lib/queryClient';

import Navbar from '@/components/layout/Navbar';

import TestPage from '@/pages/TestPage';
import TestHealthPage from '@/pages/TestHealthPage';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <div class="h-screen bg-gray">
        <Navbar />
        <div className="p-4">
          <Routes>
            <Route path="/test" element={<TestHealthPage />} />
            <Route path="/test2" element={<TestPage />} />
          </Routes>
        </div>
      </div>
    </QueryClientProvider>
  );
}

export default App;
