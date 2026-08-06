function StatusCard({
  title,
  value,
  unit,
  color = "green",
}) {
  const colors = {
    green: "border-green-500 text-green-400",
    blue: "border-blue-500 text-blue-400",
    orange: "border-orange-500 text-orange-400",
    red: "border-red-500 text-red-400",
  };

  return (
    <div
      className={`bg-slate-900 rounded-xl border-l-4 ${colors[color]} shadow-lg p-5`}
    >
      <p className="text-gray-400 text-sm">
        {title}
      </p>

      <div className="flex items-end gap-2 mt-3">
        <h2 className="text-3xl font-bold">
          {value}
        </h2>

        <span className="text-gray-400">
          {unit}
        </span>
      </div>
    </div>
  );
}

export default StatusCard;