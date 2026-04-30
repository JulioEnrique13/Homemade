import React, { useState } from 'react';
import { api } from '../api.js';

const inputCls =
  'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent';

export default function SettingsModal({ open, onClose }) {
  const [tab, setTab] = useState('password');
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[90vh] overflow-y-auto safe-bottom">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between">
          <h2 className="font-semibold">Settings</h2>
          <button onClick={onClose} className="text-gray-500 text-2xl leading-none px-2">
            &times;
          </button>
        </div>

        <div className="flex border-b border-gray-100 text-sm">
          {[
            { k: 'password', label: 'Change password' },
            { k: 'add', label: 'Add another user' },
          ].map((t) => (
            <button
              key={t.k}
              onClick={() => {
                setTab(t.k);
                setMsg('');
                setErr('');
              }}
              className={`flex-1 py-3 ${
                tab === t.k
                  ? 'border-b-2 border-brand-600 font-medium text-brand-700'
                  : 'text-gray-500'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="p-5">
          {tab === 'password' ? (
            <ChangePassword onMsg={setMsg} onErr={setErr} />
          ) : (
            <AddUser onMsg={setMsg} onErr={setErr} />
          )}
          {msg && <div className="mt-3 text-emerald-700 text-sm">{msg}</div>}
          {err && <div className="mt-3 text-red-600 text-sm">{err}</div>}
        </div>
      </div>
    </div>
  );
}

function ChangePassword({ onMsg, onErr }) {
  const [cur, setCur] = useState('');
  const [nw, setNw] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        onMsg('');
        onErr('');
        try {
          setBusy(true);
          await api.changePassword(cur, nw);
          onMsg('Password changed.');
          setCur('');
          setNw('');
        } catch (e) {
          onErr(e.message);
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-3"
    >
      <input
        className={inputCls}
        placeholder="Current password"
        type="password"
        value={cur}
        onChange={(e) => setCur(e.target.value)}
      />
      <input
        className={inputCls}
        placeholder="New password (4+ characters)"
        type="password"
        value={nw}
        onChange={(e) => setNw(e.target.value)}
      />
      <button
        disabled={busy}
        className="w-full bg-brand-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-50"
      >
        {busy ? 'Saving…' : 'Update password'}
      </button>
    </form>
  );
}

function AddUser({ onMsg, onErr }) {
  const [u, setU] = useState('');
  const [p, setP] = useState('');
  const [busy, setBusy] = useState(false);
  return (
    <form
      onSubmit={async (e) => {
        e.preventDefault();
        onMsg('');
        onErr('');
        try {
          setBusy(true);
          await api.registerUser(u, p);
          onMsg(`User "${u}" created. They can log in now.`);
          setU('');
          setP('');
        } catch (e) {
          onErr(e.message);
        } finally {
          setBusy(false);
        }
      }}
      className="space-y-3"
    >
      <p className="text-xs text-gray-500">
        Create a second account (e.g. for your wife). Both accounts share the same inventory.
      </p>
      <input
        className={inputCls}
        placeholder="New username"
        value={u}
        onChange={(e) => setU(e.target.value)}
        autoCapitalize="none"
        autoCorrect="off"
      />
      <input
        className={inputCls}
        placeholder="New password (4+ characters)"
        type="password"
        value={p}
        onChange={(e) => setP(e.target.value)}
      />
      <button
        disabled={busy}
        className="w-full bg-brand-600 text-white rounded-xl py-2.5 font-medium disabled:opacity-50"
      >
        {busy ? 'Creating…' : 'Create user'}
      </button>
    </form>
  );
}
