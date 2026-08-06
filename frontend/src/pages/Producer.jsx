import DashboardLayout from "../components/DashboardLayout";
import StatusCard from "../components/StatusCard";
import EnergyChart from "../components/EnergyChart";
import StatusPanel from "../components/StatusPanel";
import ReadingsTable from "../components/ReadingsTable";
import { useEffect, useState } from "react";
import api from "../services/api";
function Producer() {
    const [reading, setReading] = useState(null);

useEffect(() => {
  fetchLatestReading();
}, []);

const fetchLatestReading = async () => {
  try {
    const token = localStorage.getItem("token");

    const res = await api.get(
    "/energy/latest?house=HouseA&type=solar",
    {
        headers: {
            Authorization: `Bearer ${token}`,
        },
    }
);

    setReading(res.data);

  } catch (error) {
    console.log(error);
  }
};
  return (
  <DashboardLayout>

    <h1 className="text-3xl font-bold text-white mb-6">
      Producer Dashboard
    </h1>

    {/* KPI Cards */}
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

      <StatusCard
        title="Solar Voltage"
        value={reading?.voltage ?? "--"}
        unit="V"
        color="green"
      />

      <StatusCard
        title="Solar Current"
        value={reading?.current ?? "--"}
        unit="A"
        color="blue"
      />

      <StatusCard
        title="Solar Power"
        value={reading?.power ?? "--"}
        unit="W"
        color="green"
      />

      <StatusCard
        title="House Consumption"
        value="0.76"
        unit="W"
        color="orange"
      />

      <StatusCard
        title="Energy Shared"
        value={reading?.energy ?? "--"}
        unit="Wh"
        color="green"
      />

      <StatusCard
        title="Surplus"
        value="1.10"
        unit="W"
        color="blue"
      />

      <StatusCard
        title="Relay Status"
        value="ON"
        color="green"
      />

      <StatusCard
        title="ESP32 Status"
        value="Online"
        color="green"
      />

    </div>

    <EnergyChart />

    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 mt-8">

      <div className="xl:col-span-1">
        <StatusPanel />
      </div>

      <div className="xl:col-span-2">
        <ReadingsTable />
      </div>

    </div>

  </DashboardLayout>
);
}

export default Producer;