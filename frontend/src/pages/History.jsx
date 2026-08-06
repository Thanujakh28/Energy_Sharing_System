import DashboardLayout from "../components/DashboardLayout";
import { useEffect, useState } from "react";
import api from "../services/api";
function History() {

  const [history, setHistory] = useState([]);

useEffect(() => {
    fetchHistory();
}, []);

const fetchHistory = async () => {
    try {

        const token = localStorage.getItem("token");

        const res = await api.get("/energy/history", {
            headers: {
                Authorization: `Bearer ${token}`,
            },
        });

        setHistory(res.data);

    } catch (error) {
        console.log(error);
    }
};

  return (
    <DashboardLayout>

      <h1 className="text-3xl font-bold text-white mb-6">
        Energy History
      </h1>

      <div className="bg-slate-900 rounded-xl p-6 overflow-x-auto">

        <table className="w-full text-white">

          <thead>
    <tr className="border-b border-slate-700">

        <th className="py-3 text-left">Time</th>

        <th className="py-3 text-center">House</th>

        <th className="py-3 text-center">Type</th>

        <th className="py-3 text-center">Voltage (V)</th>

        <th className="py-3 text-center">Current (A)</th>

        <th className="py-3 text-center">Power (W)</th>

        <th className="py-3 text-center">Energy (Wh)</th>

    </tr>
</thead>

          <tbody>

{history.map((item)=>(

<tr
key={item._id}
className="border-b border-slate-800 hover:bg-slate-800"
>

<td className="py-4">
{new Date(item.createdAt).toLocaleString()}
</td>

<td className="text-center">{item.house}</td>

<td className="text-center">
{item.type || "-"}
</td>

<td className="text-center">{item.voltage}</td>

<td className="text-center">{item.current}</td>

<td className="text-center">{item.power}</td>

<td className="text-center">{item.energy}</td>

</tr>

))}

</tbody>
        </table>

      </div>

    </DashboardLayout>
  );
}

export default History;