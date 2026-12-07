import { useState, useEffect } from "react";
import { getRuns } from "../api/auth";

type Run = {
  id: number;
  wpm: string;
  accuracy: string;
  duration_ms: number;
  created_at: string;
};

export default function HistoryModal({ onClose }: { onClose: () => void }) {
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getRuns()
      .then(setRuns)
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal modal-wide" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose}>
          ✕
        </button>
        <h2 className="modal-title">YOUR RUNS</h2>

        {loading && <p className="modal-switch">Loading...</p>}
        {error && <p className="modal-error">{error}</p>}
        {!loading && !error && runs.length === 0 && (
          <p className="modal-switch">No runs yet. Finish a test!</p>
        )}

        {runs.length > 0 && (
          <div className="history-scroll">
            <table className="history-table">
              <thead>
                <tr>
                  <th>WPM</th>
                  <th>Acc</th>
                  <th>Time</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((r) => (
                  <tr key={r.id}>
                    <td>{Number(r.wpm).toFixed(1)}</td>
                    <td>{Number(r.accuracy).toFixed(1)}%</td>
                    <td>{(r.duration_ms / 1000).toFixed(1)}s</td>
                    <td>{new Date(r.created_at).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}