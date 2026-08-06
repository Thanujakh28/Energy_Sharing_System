function ReadingsTable() {

  const readings = [
    {
      time: "10:00",
      voltage: 6.2,
      current: 0.30,
      power: 1.86,
    },
    {
      time: "10:05",
      voltage: 6.1,
      current: 0.31,
      power: 1.89,
    },
    {
      time: "10:10",
      voltage: 6.3,
      current: 0.29,
      power: 1.82,
    },
  ];

  return (
    <div className="bg-slate-900 rounded-xl p-5 shadow-lg">

      <h2 className="text-xl font-bold mb-5">
        Latest Readings
      </h2>

      <table className="w-full">

        <thead>

          <tr className="border-b border-slate-700">

            <th className="text-left py-2">Time</th>
            <th>Voltage</th>
            <th>Current</th>
            <th>Power</th>

          </tr>

        </thead>

        <tbody>

          {readings.map((row, index) => (

            <tr
              key={index}
              className="border-b border-slate-800"
            >

              <td className="py-3">{row.time}</td>
              <td>{row.voltage}V</td>
              <td>{row.current}A</td>
              <td>{row.power}W</td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>
  );
}

export default ReadingsTable;