import {
  FaWifi,
  FaSignOutAlt,
} from "react-icons/fa";

import { useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="h-16 bg-slate-900 border-b border-slate-700 flex items-center justify-between px-6">

      <div>
        <h2 className="text-lg font-semibold text-white">
          Smart Resource Equity Grid
        </h2>

        <p className="text-xs text-gray-400">
          Decentralized Energy Sharing System
        </p>
      </div>

      <div className="flex items-center gap-6">

        <FaWifi className="text-green-400 text-xl" />

        <div className="text-right">
          <p className="font-semibold text-white">
            {user?.name}
          </p>

          <p className="text-xs text-gray-400">
            {user?.role}
          </p>
        </div>

        <button
          onClick={logout}
          className="text-red-400 hover:text-red-500"
        >
          <FaSignOutAlt size={20} />
        </button>

      </div>

    </nav>
  );
}

export default Navbar;