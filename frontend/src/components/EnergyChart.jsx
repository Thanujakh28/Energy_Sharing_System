import { useMemo } from "react";
import { Line } from "react-chartjs-2";
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler } from "chart.js";
ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

function EnergyChart({ mode = "producer", readings = [] }) {
  const labels = [...readings].reverse().map((r) => new Date(r.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }));
  const values = [...readings].reverse().map((r) => Number(r.power || 0));
  const data = useMemo(() => ({ labels: labels.length ? labels : ["Now"], datasets: [{ label: mode === "producer" ? "Solar power" : "House load", data: values.length ? values : [0], borderColor: mode === "producer" ? "#059669" : "#0284c7", backgroundColor: mode === "producer" ? "rgba(5,150,105,.08)" : "rgba(2,132,199,.08)", fill: true, tension: .35, pointRadius: 3 }] }), [mode, readings]);
  const options = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { mode: "index", intersect: false } }, scales: { x: { grid: { display: false }, ticks: { color: "#64748b", maxTicksLimit: 6 } }, y: { beginAtZero: true, grid: { color: "#e2e8f0" }, ticks: { color: "#64748b" } } } };
  return <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex items-center justify-between"><div><h2 className="font-semibold">Energy activity</h2><p className="text-sm text-slate-500">Recent power readings</p></div><span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">W</span></div><div className="h-72"><Line data={data} options={options} /></div></section>;
}
export default EnergyChart;
