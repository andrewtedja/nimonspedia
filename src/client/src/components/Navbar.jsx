import {  Link } from 'react-router-dom';

function Navbar() {
  return (
      <nav className="p-4 bg-white text-green">
        <ul className="flex space-x-4 underline">
          <li className="hover:text-black"><a href="/">/home</a></li>
          <li className="hover:text-black"><Link to="/test">/Test</Link></li>
          <li className="hover:text-black"><Link to="/test2">/Test2</Link></li>
        </ul>
      </nav>
  );
}

export default Navbar;