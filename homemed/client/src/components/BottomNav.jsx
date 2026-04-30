import React from 'react';
import { NavLink } from 'react-router-dom';

const items = [
  { to: '/', label: 'Inventory', icon: '📦' },
  { to: '/expired', label: 'Expired', icon: '⚠️' },
  { to: '/history', label: 'History', icon: '📋' },
];

export default function BottomNav() {
  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-gray-200 safe-bottom shadow-[0_-1px_4px_rgba(0,0,0,0.04)] z-30">
      <div className="grid grid-cols-3 max-w-md mx-auto">
        {items.map((it) => (
          <NavLink
            key={it.to}
            to={it.to}
            end
            className={({ isActive }) =>
              `flex flex-col items-center justify-center py-2.5 text-xs font-medium ${
                isActive ? 'text-brand-600' : 'text-gray-500'
              }`
            }
          >
            <span className="text-2xl leading-none">{it.icon}</span>
            <span className="mt-0.5">{it.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
