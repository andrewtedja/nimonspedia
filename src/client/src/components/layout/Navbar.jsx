import { Link } from 'react-router-dom';

function Navbar() {
  return (
      <nav className="p-4 bg-white text-green">
        <ul className="flex space-x-4 underline">
          <li className="hover:text-black"><a href="/">/home</a></li>
          <li className="hover:text-black"><Link to="/test">/health</Link></li>
          <li className="hover:text-black"><Link to="/test2">/test</Link></li>
        </ul>
      </nav>
  );
}

export default Navbar;