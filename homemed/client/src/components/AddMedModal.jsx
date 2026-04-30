import React, { useEffect, useState } from 'react';
import { api } from '../api.js';
import CameraScanner from './CameraScanner.jsx';

const empty = {
  brand_name: '',
  generic_name: '',
  expiry_date: '',
  date_bought: '',
  age_category: 'Adult',
  amount_left: '',
  comments: '',
  store: '',
};

const inputCls =
  'w-full border border-gray-200 rounded-xl px-3 py-2.5 text-base focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent';

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-xs font-medium text-gray-600 mb-1 inline-block">{label}</span>
      {children}
    </label>
  );
}

export default function AddMedModal({ open, onClose, onSaved, initial }) {
  const [form, setForm] = useState(initial || empty);
  const [scanOpen, setScanOpen] = useState(false);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (open) {
      setError('');
      if (initial) {
        // Editing — pre-fill from existing record (convert null/undefined to '')
        const f = { ...empty };
        for (const k of Object.keys(empty)) f[k] = initial[k] ?? '';
        setForm(f);
      } else {
        setForm({ ...empty, date_bought: new Date().toISOString().slice(0, 10) });
      }
    }
  }, [open, initial]);

  if (!open) return null;

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...form };
      payload.amount_left =
        payload.amount_left === '' || payload.amount_left === null
          ? null
          : Number(payload.amount_left);
      ['comments', 'store'].forEach((k) => {
        if (payload[k] === '') payload[k] = null;
      });
      setSaving(true);
      const saved = initial?.id
        ? await api.updateMed(initial.id, payload)
        : await api.addMed(payload);
      onSaved?.(saved);
      onClose?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const onScanResult = (r) => {
    if (r.brand_name) set('brand_name', r.brand_name);
    if (r.generic_name) set('generic_name', r.generic_name);
    setScanOpen(false);
  };

  const handleDelete = async () => {
    if (!initial?.id) return;
    if (!confirm('Permanently delete this medication record?')) return;
    try {
      await api.deleteMed(initial.id);
      onSaved?.(null);
      onClose?.();
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <div className="fixed inset-0 z-40 bg-black/40 flex items-end sm:items-center justify-center">
      <div className="bg-white w-full sm:max-w-md sm:rounded-2xl rounded-t-2xl max-h-[92vh] overflow-y-auto safe-bottom">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-5 py-3 flex items-center justify-between">
          <h2 className="font-semibold text-gray-900">
            {initial?.id ? 'Edit medication' : 'Add medication'}
          </h2>
          <button onClick={onClose} className="text-gray-500 text-2xl leading-none px-2">
            &times;
          </button>
        </div>

        <form onSubmit={submit} className="p-5 space-y-3">
          {!initial?.id && (
            <button
              type="button"
              onClick={() => setScanOpen(true)}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white rounded-xl py-3 font-medium flex items-center justify-center gap-2"
            >
              📷 Scan packaging
            </button>
          )}

          <Field label="Brand name *">
            <input
              className={inputCls}
              value={form.brand_name}
              onChange={(e) => set('brand_name', e.target.value)}
              required
            />
          </Field>
          <Field label="Generic / active ingredient *">
            <input
              className={inputCls}
              value={form.generic_name}
              onChange={(e) => set('generic_name', e.target.value)}
              required
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label="Expiry date *">
              <input
                type="date"
                className={inputCls}
                value={form.expiry_date}
                onChange={(e) => set('expiry_date', e.target.value)}
                required
              />
            </Field>
            <Field label="Date bought *">
              <input
                type="date"
                className={inputCls}
                value={form.date_bought}
                onChange={(e) => set('date_bought', e.target.value)}
                required
              />
            </Field>
          </div>

          <Field label="Age category *">
            <div className="grid grid-cols-2 gap-2">
              {['Adult', 'Child'].map((a) => (
                <button
                  key={a}
                  type="button"
                  onClick={() => set('age_category', a)}
                  className={`py-2.5 rounded-xl border ${
                    form.age_category === a
                      ? 'bg-brand-50 border-brand-500 text-brand-700 font-medium'
                      : 'border-gray-200 text-gray-600'
                  }`}
                >
                  {a === 'Adult' ? '👤 Adult' : '🧒 Child'}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Amount left (%) — optional">
            <input
              type="number"
              min="0"
              max="100"
              className={inputCls}
              value={form.amount_left}
              onChange={(e) => set('amount_left', e.target.value)}
              placeholder="e.g. 75"
            />
          </Field>

          <Field label="Store — optional">
            <input
              className={inputCls}
              value={form.store || ''}
              onChange={(e) => set('store', e.target.value)}
              placeholder="e.g. Farmacia Guadalajara"
            />
          </Field>

          <Field label="Comments — optional">
            <textarea
              className={inputCls}
              rows={2}
              value={form.comments || ''}
              onChange={(e) => set('comments', e.target.value)}
              placeholder="e.g. tastes weird, expensive…"
            />
          </Field>

          {error && <div className="text-red-600 text-sm">{error}</div>}

          <button
            disabled={saving}
            className="w-full bg-brand-600 hover:bg-brand-700 disabled:opacity-50 text-white rounded-xl py-3 font-medium"
          >
            {saving ? 'Saving…' : initial?.id ? 'Save changes' : 'Add to inventory'}
          </button>

          {initial?.id && (
            <button
              type="button"
              onClick={handleDelete}
              className="w-full text-red-600 text-sm py-2"
            >
              Delete this record
            </button>
          )}
        </form>
      </div>

      {scanOpen && (
        <CameraScanner onClose={() => setScanOpen(false)} onResult={onScanResult} />
      )}
    </div>
  );
}
