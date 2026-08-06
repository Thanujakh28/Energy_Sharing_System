import DashboardLayout from "../components/DashboardLayout";
import { useEffect, useState } from "react";
import api from "../services/api";

function Blockchain() {

    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        fetchTransactions();
    }, []);

    const fetchTransactions = async () => {

        try {

            const token = localStorage.getItem("token");

            const res = await api.get("/transactions", {
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            setTransactions(res.data);

        } catch (error) {

            console.log(error);

        }

    };

    return (
        <DashboardLayout>

            <h1 className="text-3xl font-bold text-white mb-6">
                Blockchain Transactions
            </h1>

            <div className="bg-slate-900 rounded-xl p-6 overflow-x-auto">

                <table className="w-full text-white">

                    <thead>

                        <tr className="border-b border-slate-700">

                            <th className="text-left py-3">Producer</th>
                            <th className="text-left">Consumer</th>
                            <th className="text-left">Energy</th>
                            <th className="text-left">Source</th>
                            <th className="text-left">Relay</th>
                            <th className="text-left">Time</th>

                        </tr>

                    </thead>

                    <tbody>

                        {transactions.map((item) => (

                            <tr
                                key={item._id}
                                className="border-b border-slate-800"
                            >

                                <td className="py-4">{item.producer}</td>

                                <td>{item.consumer}</td>

                                <td>{item.energy}</td>

                                <td>{item.source}</td>

                                <td>{item.relayStatus}</td>

                                <td>
                                    {new Date(item.createdAt).toLocaleString()}
                                </td>

                            </tr>

                        ))}

                    </tbody>

                </table>

            </div>

        </DashboardLayout>
    );
}

export default Blockchain;