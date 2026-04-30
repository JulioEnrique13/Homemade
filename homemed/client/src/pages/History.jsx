import React, { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function History() {
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // { id, comments }

  const load = async () => {
    setLoading(true);
    try {
      setMeds(await api.listMeds('history'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const saveComment = async () => {
    await api.updateMed(editing.id, { comments: editing.comments });
    setEditing(null);
    load();
  };

  const restore = async (id) => {
    if (!confirm('Restore this medication to active inventory?')) return;
    await api.restoreMed(id);
    load();
  };

  const reasonStyle = (r) =>
    r === 'disposed'
      ? 'bg-red-100 text-red-700'
      : r === 'used_up'
        ? 'bg-emerald-100 text-emerald-700'
        : 'bg-gray-100 text-gray-600';

  const reasonLabel = (r) =>
    r === 'used_up' ? 'used up' : r || 'archived';

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <header className="mb-3">
        <h1 className="text-2xl font-bold">📋 History</h1>
        <p className="text-xs text-gray-500">{meds.length} archived item(s)</p>
      </header>

      {loading && <p className="text-center text-gray-400 py-8">Loading…</p>}

      {!loading && meds.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          <div className="text-5xl mb-2">🗂️</div>
          <p>No history yet.</p>
        </div>
      )}

      <ul className="space-y-3">
        {meds.map((m) => (
          <li
            key={m.id}
            className="bg-white rounded-2xl border border-gray-100 p-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="font-semibold truncate">{m.brand_name}</h3>
                <p className="text-sm text-gray-600 truncate">{m.generic_name}</p>
              </div>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-medium shrink-0 ${reasonStyle(
                  m.history_reason
                )}`}
              >
                {reasonLabel(m.history_reason)}
              </span>
            </div>

            <div className="mt-2 text-xs text-gray-400 flex justify-between">
              <span>
                {m.age_category} · expiry {m.expiry_date}
              </span>
              <span>{m.history_at?.slice(0, 10)}</span>
            </div>

            {editing?.id === m.id ? (
              <div className="mt-3 space-y-2">
                <textarea
                  rows={2}
                  value={editing.comments || ''}
                  onChange={(e) => setEditing({ ...editing, comments: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm"
                  placeholder="e.g. worked well, too expensive, bad taste…"
                />
                <div className="flex gap-2">
                  <button
                    onClick={() => setEditing(null)}
                    className="flex-1 border border-gray-200 rounded-xl py-2 text-sm"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveComment}
                    className="flex-1 bg-brand-600 text-white rounded-xl py-2 text-sm font-medium"
                  >
                    Save note
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-start justify-between gap-2">
                <p className="text-xs text-gray-500 italic flex-1">
                  {m.comments ? (
                    `"${m.comments}"`
                  ) : (
                    <span className="text-gray-300">No notes yet.</span>
                  )}
                </p>
                <button
                  onClick={() => setEditing({ id: m.id, comments: m.comments || '' })}
                  className="text-brand-600 text-xs"
                >
                  Edit
                </button>
              </div>
            )}

            <div className="mt-3 flex justify-end">
              <button
                onClick={() => restore(m.id)}
                className="text-xs text-gray-400 underline"
              >
                Restore to inventory
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
