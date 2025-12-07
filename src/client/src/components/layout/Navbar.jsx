import { Link } from "react-router-dom";
import AdminLogoutButton from "../admin/AdminLogout";
function Navbar() {
	return (
		<nav className="p-4 bg-white text-green">
			<ul className="flex space-x-4 ">
				<li className="hover:text-black">
					<a href="/">/home</a>
				</li>
				<li className="hover:text-black">
					<Link to="/test">/health</Link>
				</li>
				<li className="hover:text-black">
					<Link to="/test2">/test</Link>
				</li>
				<li className="ml-auto">
					<AdminLogoutButton />
				</li>
			</ul>
		</nav>
	);
}

export default Navbar;
