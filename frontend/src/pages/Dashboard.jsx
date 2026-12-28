import { useCallback, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import api from "../services/api";
import WorkspaceLayout from "../components/WorkspaceLayout";
import MetricCard from "../components/MetricCard";
import EnergyChart from "../components/EnergyChart";

const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || API_BASE.replace(/\/api\/?$/, "");

// Keep tiny sensor values visible instead of rendering them as a bare 0.
const formatValue = (value, digits = 3) => {
  if (value === null || value === undefined) return "—";
  const n = Number(value);
  if (!Number.isFinite(n)) return "—";
  if (n === 0) return "0";
  if (Math.abs(n) < 0.001) return n.toFixed(6);
  return n.toFixed(digits);
};

function Dashboard({ mode }) {
  const [data, setData] = useState({ solar: null, load: null, recent: [] });
  const [status, setStatus] = useState({
    source: null,
    relay: null,
    lastSeen: null,
  });
  const [error, setError] = useState("");
  const [connected, setConnected] = useState(false);

  const user = useMemo(
    () => JSON.parse(localStorage.getItem("user") || "null"),
    []
  );

  const house = mode === "producer" ? "HouseA" : "HouseB";

  const fetchDashboard = useCallback(async () => {
    try {
      const roleQuery =
        user?.role === "admin"
          ? `?house=${house}`
          : "";

      const response = await api.get(`/energy/dashboard${roleQuery}`, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem("token")}`,
        },
      });

      setData(response.data || { solar: null, load: null, recent: [] });
      setError("");
    } catch (e) {
      setError(
        e.response?.data?.message || "Unable to load energy data"
      );
    }
  }, [house, user?.role]);

  useEffect(() => {
    fetchDashboard();

    // Polling is a fallback so the dashboard still updates if WebSocket
    // connectivity is unavailable.
    const poll = window.setInterval(fetchDashboard, 5000);

    const socket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);

    const onEnergyUpdate = ({ house: eventHouse, type, reading }) => {
      if (eventHouse !== house || !reading) return;

      setData((previous) => {
        const next = { ...previous };

        if (type === "solar") next.solar = reading;
        if (type === "load") next.load = reading;

        next.recent = [
          reading,
          ...(previous.recent || []).filter(
            (item) => item._id !== reading._id
          ),
        ].slice(0, 12);

        return next;
      });

      setError("");
    };

    const onHouseStatus = (event) => {
      if (event.house !== house) return;
      setStatus((previous) => ({
        ...previous,
        source: event.source ?? previous.source,
        relay: event.relay ?? previous.relay,
        lastSeen: event.lastSeen ?? previous.lastSeen,
      }));
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("energy:update", onEnergyUpdate);
    socket.on("house:status", onHouseStatus);

    return () => {
      window.clearInterval(poll);
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("energy:update", onEnergyUpdate);
      socket.off("house:status", onHouseStatus);
      socket.disconnect();
    };
  }, [fetchDashboard, house]);

  const primary = mode === "producer" ? data.solar : data.load;
  const other = mode === "producer" ? data.load : data.solar;

  const lastReadingTime = primary?.createdAt
    ? new Date(primary.createdAt).getTime()
    : null;
  const readingsFresh =
    lastReadingTime !== null &&
    Date.now() - lastReadingTime < 15000;

  const espOnline =
    (status.lastSeen &&
      Date.now() - new Date(status.lastSeen).getTime() < 15000) ||
    readingsFresh;

  const lastReadingLabel = lastReadingTime
    ? new Date(lastReadingTime).toLocaleTimeString()
    : "No data yet";

  return (
    <WorkspaceLayout
      mode={mode}
      title={`${mode === "producer" ? "Producer" : "Consumer"} workspace`}
      subtitle={
        mode === "producer"
          ? "Your energy generation at a glance"
          : "Your energy use at a glance"
      }
    >
      {error && (
        <div className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          {error}
        </div>
      )}

      {!error && primary && !readingsFresh && (
        <div className="mb-5 rounded-xl bg-amber-50 p-4 text-sm text-amber-800">
          Readings are stale (last update {lastReadingLabel}). Check the ESP
          board, Wi-Fi and MQTT broker.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          label={mode === "producer" ? "Solar voltage" : "Supply voltage"}
          value={formatValue(primary?.voltage)}
          unit="V"
          tone={mode === "producer" ? "emerald" : "sky"}
        />
        <MetricCard
          label="Current"
          value={formatValue(primary?.current, 4)}
          unit="A"
          tone="slate"
        />
        <MetricCard
          label="Power"
          value={formatValue(primary?.power, 4)}
          unit="W"
          tone="amber"
        />
        <MetricCard
          label={mode === "producer" ? "Energy shared" : "Energy used"}
          value={formatValue(primary?.energy, 6)}
          unit="Wh"
          tone={mode === "producer" ? "emerald" : "sky"}
        />
      </div>

      <div className="mt-5 grid gap-5 lg:grid-cols-[1.7fr_1fr]">
        <EnergyChart mode={mode} readings={data.recent || []} />

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold">Live status</h2>
          <p className="mt-1 text-sm text-slate-500">
            Current connection state
          </p>

          <div className="mt-6 space-y-4">
            {[
              [
                "Energy source",
                mode === "producer"
                  ? "Solar generation"
                  : status.source || "Waiting for ESP32",
              ],
              [
                "Relay",
                mode === "consumer"
                  ? status.relay || "Waiting"
                  : "Online",
              ],
              [
                mode === "consumer" ? "ESP32" : "ESP8266",
                espOnline ? "Online" : "Offline",
              ],
              ["Last reading", lastReadingLabel],
              ["Network", connected ? "Connected" : "Polling"],
            ].map(([label, value]) => (
              <div
                key={label}
                className="flex items-center justify-between border-b border-slate-100 pb-3"
              >
                <span className="text-sm text-slate-500">{label}</span>
                <span className="flex items-center gap-2 text-sm font-semibold">
                  <i
                    className={`h-2 w-2 rounded-full ${
                      value === "Offline" ? "bg-red-500" : "bg-emerald-500"
                    }`}
                  />
                  {value}
                </span>
              </div>
            ))}
          </div>

          {other && (
            <div className="mt-6 rounded-xl bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                Related reading
              </p>
              <p className="mt-2 text-lg font-bold">
                {formatValue(other.power, 4)} W
              </p>
              <p className="text-xs text-slate-500">
                {mode === "producer" ? "House load" : "Solar reading"}
              </p>
            </div>
          )}
        </section>
      </div>
    </WorkspaceLayout>
  );
}

export default Dashboard;
