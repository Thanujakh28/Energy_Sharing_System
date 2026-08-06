import {
  FaServer,
  FaDatabase,
  FaWifi,
  FaLink,
} from "react-icons/fa";

function StatusPanel() {

  const items = [
    {
      title: "Backend",
      value: "Online",
      icon: <FaServer />,
    },
    {
      title: "MongoDB",
      value: "Connected",
      icon: <FaDatabase />,
    },
    {
      title: "MQTT",
      value: "Connected",
      icon: <FaWifi />,
    },
    {
      title: "Blockchain",
      value: "Healthy",
      icon: <FaLink />,
    },
  ];

  return (
    <div className="bg-slate-900 rounded-xl p-5 shadow-lg">

      <h2 className="text-xl font-bold mb-5">
        System Status
      </h2>

      <div className="space-y-4">

        {items.map((item) => (

          <div
            key={item.title}
            className="flex justify-between items-center border-b border-slate-700 pb-3"
          >

            <div className="flex items-center gap-3">

              <span className="text-green-400">
                {item.icon}
              </span>

              <span>{item.title}</span>

            </div>

            <span className="text-green-400">
              {item.value}
            </span>

          </div>

        ))}

      </div>

    </div>
  );
}

export default StatusPanel;