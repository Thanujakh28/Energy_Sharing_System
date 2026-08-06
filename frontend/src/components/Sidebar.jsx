import { Link, useLocation } from "react-router-dom";
import {
  FaSolarPanel,
  FaUserShield,
  FaHistory,
  FaLink,
  FaBolt,
} from "react-icons/fa";

function Sidebar() {
  const location = useLocation();

  const menuItems = [
    {
      name: "Producer",
      icon: <FaSolarPanel />,
      path: "/producer",
    },
    {
      name: "Consumer",
      icon: <FaBolt />,
      path: "/consumer",
    },
    {
      name: "Admin",
      icon: <FaUserShield />,
      path: "/admin",
    },
    {
      name: "Blockchain",
      icon: <FaLink />,
      path: "/blockchain",
    },
    {
      name: "History",
      icon: <FaHistory />,
      path: "/history",
    },
  ];

  return (
    <aside className="w-64 min-h-screen bg-slate-900 border-r border-slate-700">

      <div className="p-6 border-b border-slate-700">
        <h1 className="text-xl font-bold text-green-400">
          ⚡ Energy Sharing
        </h1>

        <p className="text-xs text-gray-400 mt-1">
          Smart Resource Equity Grid
        </p>
      </div>

      <div className="p-4 space-y-2">

        {menuItems.map((item) => (
          <Link
            key={item.path}
            to={item.path}
            className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-all ${
              location.pathname === item.path
                ? "bg-green-500 text-white"
                : "text-gray-300 hover:bg-slate-800"
            }`}
          >
            {item.icon}
            {item.name}
          </Link>
        ))}

      </div>

    </aside>
  );
}

export default Sidebar;