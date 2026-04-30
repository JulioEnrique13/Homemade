import React from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './auth.jsx';
import Login from './pages/Login.jsx';
import Inventory from './pages/Inventory.jsx';
import Expired from './pages/Expired.jsx';
import History from './pages/History.jsx';
import BottomNav from './components/BottomNav.jsx';

function Protected({ children }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function Layout({ children }) {
  return (
    <div className="flex flex-col min-h-screen pb-24 safe-top">
      <main className="flex-1">{children}</main>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        path="/"
        element={
          <Protected>
            <Layout>
              <Inventory />
            </Layout>
          </Protected>
        }
      />
      <Route
        path="/expired"
        element={
          <Protected>
            <Layout>
              <Expired />
            </Layout>
          </Protected>
        }
      />
      <Route
        path="/history"
        element={
          <Protected>
            <Layout>
              <History />
            </Layout>
          </Protected>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
