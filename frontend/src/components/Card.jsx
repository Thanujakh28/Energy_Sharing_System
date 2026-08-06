function Card({ title, value, unit, color = "green" }) {
  const colors = {
    green: "border-green-500 text-green-400",
    blue: "border-blue-500 text-blue-400",
    orange: "border-orange-500 text-orange-400",
    red: "border-red-500 text-red-400",
  };

  return (
    <div
      className={`bg-slate-800 rounded-xl shadow-lg border-l-4 ${colors[color]} p-5`}
    >
      <h3 className="text-gray-400 text-sm">{title}</h3>

      <div className="mt-3 flex items-end gap-2">
        <span className="text-3xl font-bold">{value}</span>
        <span className="text-gray-400">{unit}</span>
      </div>
    </div>
  );
}

export default Card;