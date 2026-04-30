import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import MedCard from '../components/MedCard.jsx';
import AddMedModal from '../components/AddMedModal.jsx';
import SettingsModal from '../components/SettingsModal.jsx';
import { useAuth } from '../auth.jsx';

export default function Inventory() {
  const { user, logout } = useAuth();
  const [meds, setMeds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [search, setSearch] = useState('');
  const [settingsOpen, setSettingsOpen] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setMeds(await api.listMeds('active'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = meds.filter((m) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return [m.brand_name, m.generic_name, m.store, m.comments].some((x) =>
      (x || '').toLowerCase().includes(q)
    );
  });

  const onSaved = () => {
    setEditing(null);
    setOpen(false);
    load();
  };

  return (
    <div className="max-w-md mx-auto px-4 pt-4">
      <header className="flex items-center justify-between mb-3">
        <div>
          <h1 className="text-2xl font-bold">📦 Inventory</h1>
          <p className="text-xs text-gray-500">
            Hi {user?.username} · {meds.length} active
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <button
            onClick={() => setSettingsOpen(true)}
            className="text-gray-500 underline"
            aria-label="Settings"
          >
            ⚙️ Settings
          </button>
          <button onClick={logout} className="text-gray-500 underline">
            Sign out
          </button>
        </div>
      </header>

      <input
        className="w-full border border-gray-200 rounded-xl px-3 py-2 text-base mb-3 bg-white"
        placeholder="Search brand, generic, store…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <button
        onClick={() => {
          setEditing(null);
          setOpen(true);
        }}
        className="w-full bg-brand-600 hover:bg-brand-700 text-white rounded-xl py-3 font-medium mb-4"
      >
        + Add medication
      </button>

      {loading && <p className="text-center text-gray-400 py-8">Loading…</p>}
      {!loading && filtered.length === 0 && (
        <div className="text-center text-gray-400 py-12">
          <div className="text-5xl mb-2">📦</div>
          <p>{meds.length === 0 ? 'No medications yet.' : 'No matches.'}</p>
          {meds.length === 0 && (
            <p className="text-xs mt-1">Tap "Add medication" to get started.</p>
          )}
        </div>
      )}

      <div className="space-y-3">
        {filtered.map((m) => (
          <MedCard
            key={m.id}
            med={m}
            onClick={() => {
              setEditing(m);
              setOpen(true);
            }}
            footer={<InventoryActions med={m} onChange={load} />}
          />
        ))}
      </div>

      <AddMedModal
        open={open}
        onClose={() => {
          setOpen(false);
          setEditing(null);
        }}
        onSaved={onSaved}
        initial={editing}
      />
      <SettingsModal open={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </div>
  );
}

function InventoryActions({ med, onChange }) {
  const [busy, setBusy] = useState(false);
  const setPct = async (val, e) => {
    e.stopPropagation();
    if (busy) return;
    setBusy(true);
    try {
      await api.updateMed(med.id, { amount_left: val });
      await onChange();
    } finally {
      setBusy(false);
    }
  };
  const usedUp = async (e) => {
    e.stopPropagation();
    if (!confirm('Mark as used up and move to History?')) return;
    await api.moveToHistory(med.id, 'used_up');
    await onChange();
  };
  return (
    <div
      className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-1.5 text-xs flex-wrap"
      onClick={(e) => e.stopPropagation()}
    >
      <span className="text-gray-500 mr-1">Quick set:</span>
      {[100, 75, 50, 25, 0].map((v) => (
        <button
          key={v}
          onClick={(e) => setPct(v, e)}
          className="px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200 disabled:opacity-50"
          disabled={busy}
        >
          {v}%
        </button>
      ))}
      <button onClick={usedUp} className="ml-auto text-red-600 underline">
        Used up
      </button>
    </div>
  );
}
