import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";

import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

function EnergyChart() {
  const data = {
    labels: ["10:00", "10:05", "10:10", "10:15", "10:20", "10:25"],
    datasets: [
      {
        label: "Solar Power",
        data: [1.2, 1.5, 1.8, 1.7, 2.0, 1.9],
        borderColor: "#22c55e",
        backgroundColor: "#22c55e",
        tension: 0.4,
      },
      {
        label: "House Load",
        data: [0.4, 0.5, 0.6, 0.5, 0.7, 0.6],
        borderColor: "#3b82f6",
        backgroundColor: "#3b82f6",
        tension: 0.4,
      },
      {
        label: "Energy Shared",
        data: [0.2, 0.3, 0.5, 0.4, 0.6, 0.5],
        borderColor: "#f59e0b",
        backgroundColor: "#f59e0b",
        tension: 0.4,
      },
    ],
  };

  const options = {
    responsive: true,
    plugins: {
      legend: {
        labels: {
          color: "white",
        },
      },
    },
    scales: {
      x: {
        ticks: {
          color: "white",
        },
      },
      y: {
        ticks: {
          color: "white",
        },
      },
    },
  };

  return (
    <div className="bg-slate-900 rounded-xl shadow-lg mt-8 p-5">
      <h2 className="text-xl font-bold text-white mb-5">
        Live Energy Monitoring
      </h2>

      <Line data={data} options={options} />
    </div>
  );
}

export default EnergyChart;