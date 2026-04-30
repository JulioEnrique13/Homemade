import React from 'react';

function daysUntil(dateStr) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const d = new Date(dateStr);
  d.setHours(0, 0, 0, 0);
  return Math.round((d - today) / 86400000);
}

export default function MedCard({ med, onClick, footer }) {
  const days = daysUntil(med.expiry_date);
  const expired = days < 0;
  const soon = days >= 0 && days <= 30;
  const expLabel = expired ? `Expired ${-days}d ago` : `Expires in ${days}d`;
  const expColor = expired ? 'text-red-600' : soon ? 'text-amber-600' : 'text-gray-500';

  return (
    <div
      onClick={onClick}
      className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 active:scale-[0.99] transition cursor-pointer"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-semibold text-gray-900 truncate">{med.brand_name}</h3>
          <p className="text-sm text-gray-600 truncate">{med.generic_name}</p>
        </div>
        <span
          className={`text-xs px-2 py-1 rounded-full font-medium shrink-0 ${
            med.age_category === 'Child'
              ? 'bg-pink-100 text-pink-700'
              : 'bg-sky-100 text-sky-700'
          }`}
        >
          {med.age_category}
        </span>
      </div>

      <div className="mt-3 flex items-center justify-between text-xs">
        <span className={`font-medium ${expColor}`}>{expLabel}</span>
        <span className="text-gray-400">{med.expiry_date}</span>
      </div>

      {typeof med.amount_left === 'number' && med.amount_left !== null && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-gray-500 mb-1">
            <span>Amount left</span>
            <span>{med.amount_left}%</span>
          </div>
          <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all ${
                med.amount_left < 25
                  ? 'bg-red-400'
                  : med.amount_left < 60
                    ? 'bg-amber-400'
                    : 'bg-emerald-500'
              }`}
              style={{ width: `${Math.max(2, Math.min(100, med.amount_left))}%` }}
            />
          </div>
        </div>
      )}

      {med.comments && (
        <p className="mt-3 text-xs text-gray-500 italic line-clamp-2">"{med.comments}"</p>
      )}

      {footer}
    </div>
  );
}
