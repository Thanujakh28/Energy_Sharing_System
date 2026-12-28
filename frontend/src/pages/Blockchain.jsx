import { useEffect, useState } from "react";
import api from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import { FaLink } from "react-icons/fa";

function Blockchain({ mode }) {
  const [data, setData] = useState({ valid: true, transactions: [], blocks: [] });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const response = await api.get("/transactions/blockchain", {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token")}`,
          },
        });

        if (active) setData(response.data || {});
      } catch (e) {
        if (active) {
          setError(e.response?.data?.message || "Unable to load blockchain records");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    load();
    const timer = setInterval(load, 5000);

    return () => {
      active = false;
      clearInterval(timer);
    };
  }, []);

  const blockByTransaction = new Map(
    (data.blocks || [])
      .filter((block) => block.transactionId)
      .map((block) => [String(block.transactionId), block])
  );

  return (
    <WorkspaceLayout mode={mode} title="Blockchain" subtitle="Energy exchange ledger">
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <span className={`grid h-12 w-12 place-items-center rounded-2xl ${data.valid ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}>
              <FaLink />
            </span>
            <div>
              <h2 className="font-semibold">Transaction ledger</h2>
              <p className="text-sm text-slate-500">Persistent MongoDB blockchain records</p>
            </div>
          </div>
          <span className={`rounded-full px-3 py-1.5 text-xs font-semibold ${data.valid ? "bg-emerald-50 text-emerald-700" : "bg-red-50 text-red-700"}`}>
            {data.valid ? "Ledger healthy" : "Check ledger"}
          </span>
        </div>

        {error && <div className="mt-5 rounded-xl bg-amber-50 p-3 text-sm text-amber-800">{error}</div>}

        {loading ? (
          <div className="p-10 text-center text-sm text-slate-500">Loading blockchain records...</div>
        ) : (
          <div className="mt-6 overflow-x-auto">
            <table className="w-full min-w-[980px] text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-left text-xs uppercase tracking-wide text-slate-400">
                  <th className="py-3">Time</th>
                  <th>Producer</th>
                  <th>Consumer</th>
                  <th>Energy</th>
                  <th>Source</th>
                  <th>Relay</th>
                  <th>Status</th>
                  <th>Block</th>
                </tr>
              </thead>
              <tbody>
                {(data.transactions || []).map((t) => {
                  const block = blockByTransaction.get(String(t._id));
                  return (
                    <tr key={t._id} className="border-b border-slate-50">
                      <td className="py-4 text-slate-500">{new Date(t.createdAt).toLocaleString()}</td>
                      <td>{t.producer}</td>
                      <td>{t.consumer}</td>
                      <td className="font-semibold">{Number(t.energy || 0).toFixed(6)} Wh</td>
                      <td>{t.source}</td>
                      <td>{t.relayStatus ? "ON" : "OFF"}</td>
                      <td>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                          {t.status || "Completed"}
                        </span>
                      </td>
                      <td className="font-mono text-xs text-slate-500">
                        {block ? `#${block.index} ${String(block.hash).slice(0, 10)}...` : "Pending"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!data.transactions?.length && !error && (
              <div className="p-10 text-center text-sm text-slate-500">
                No blockchain transactions are available yet. Change the House B source once to create the first transaction.
              </div>
            )}
          </div>
        )}
      </div>
    </WorkspaceLayout>
  );
}

export default Blockchain;
