import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import MedCard from '../components/MedCard.jsx';

export default function Expired() {
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      setMeds(await api.listMeds('expiring'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const dispose = async (id) => {
    if (!confirm('Confirm this medication has been disposed of?')) return;
    await api.moveToHistory(id, 'disposed');
    load();
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <header className="mb-3">
        <h1 className="text-2xl font-bold">⚠️ Expired & Expiring</h1>
        <p className="text-xs text-gray-500">
          {meds.length} item(s) within 30 days or already expired
        </p>
      </header>

      {loading && <p className="text-center text-gray-400 py-8">Loading…</p>}

      {!loading && meds.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          <div className="text-5xl mb-2">✅</div>
          <p>Nothing to worry about.</p>
        </div>
      )}

      <div className="space-y-3">
        {meds.map((m) => (
          <MedCard
            key={m.id}
            med={m}
            footer={
              <div
                className="mt-3 pt-3 border-t border-gray-100 flex justify-end"
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => dispose(m.id)}
                  className="bg-red-600 text-white text-xs rounded-full px-4 py-1.5 font-medium"
                >
                  Confirm disposed
                </button>
              </div>
            }
          />
        ))}
      </div>
    </div>
  );
}
