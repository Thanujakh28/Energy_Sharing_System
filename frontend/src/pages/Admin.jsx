import DashboardLayout from "../components/DashboardLayout";
import StatusCard from "../components/StatusCard";
import EnergyChart from "../components/EnergyChart";
import { useEffect, useState } from "react";
import api from "../services/api";

function Admin() {

    const [stats, setStats] = useState(null);

    useEffect(() => {
        fetchDashboard();
    }, []);

    const fetchDashboard = async () => {

        try {

            const token = localStorage.getItem("token");

            const res = await api.get(
                "/admin/dashboard",
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setStats(res.data);

        } catch (error) {

            console.log(error);

        }

    };

    return (
        <DashboardLayout>

            <h1 className="text-3xl font-bold text-white mb-6">
                Admin Dashboard
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatusCard
                    title="Total Producers"
                    value={stats?.producers ?? "--"}
                    color="green"
                />

                <StatusCard
                    title="Total Consumers"
                    value={stats?.consumers ?? "--"}
                    color="blue"
                />

                <StatusCard
                    title="Total Energy"
                    value={stats?.totalEnergy ?? "--"}
                    unit="Wh"
                    color="green"
                />

                <StatusCard
                    title="Transactions"
                    value={stats?.transactions ?? "--"}
                    color="orange"
                />

                <StatusCard
                    title="MQTT"
                    value="Connected"
                    color="green"
                />

                <StatusCard
                    title="Blockchain"
                    value="Healthy"
                    color="green"
                />

                <StatusCard
                    title="ESP32 Devices"
                    value="2"
                    color="blue"
                />

                <StatusCard
                    title="Server"
                    value="Running"
                    color="green"
                />

            </div>

            <EnergyChart />

        </DashboardLayout>
    );
}

export default Admin;