import { Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Test from './pages/Test';
import Test2 from './pages/Test2';

function App() {
  return (
    <div class="h-screen bg-gray">
      <Navbar />
      <div className="p-4">
        <Routes>
          <Route path="/test" element={<Test />} />
          <Route path="/test2" element={<Test2 />} />
        </Routes>
      </div>
    </div>
  );
}

export default App;
