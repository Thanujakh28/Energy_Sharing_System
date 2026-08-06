import DashboardLayout from "../components/DashboardLayout";
import StatusCard from "../components/StatusCard";
import EnergyChart from "../components/EnergyChart";
import { useEffect, useState } from "react";
import api from "../services/api";

function Consumer() {

    const [reading, setReading] = useState(null);

    useEffect(() => {
        fetchLatestReading();
    }, []);

    const fetchLatestReading = async () => {
        try {

            const token = localStorage.getItem("token");

            const res = await api.get(
                "/energy/latest?house=HouseB&type=load",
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
                Consumer Dashboard
            </h1>

            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">

                <StatusCard
                    title="Voltage"
                    value={reading?.voltage ?? "--"}
                    unit="V"
                    color="green"
                />

                <StatusCard
                    title="Current"
                    value={reading?.current ?? "--"}
                    unit="A"
                    color="blue"
                />

                <StatusCard
                    title="Power"
                    value={reading?.power ?? "--"}
                    unit="W"
                    color="orange"
                />

                <StatusCard
                    title="Energy"
                    value={reading?.energy ?? "--"}
                    unit="Wh"
                    color="green"
                />

                <StatusCard
                    title="Power Source"
                    value="Solar"
                    color="green"
                />

                <StatusCard
                    title="Government Supply"
                    value="OFF"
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

        </DashboardLayout>
    );
}

export default Consumer;