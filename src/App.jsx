import React from 'react';
import { Routes, Route, Navigate, Link } from 'react-router-dom';
import ProductListPage from './pages/ProductListPage.jsx';
import ProductFormPage from './pages/ProductFormPage.jsx';
import { ToastProvider } from './context/ToastContext.jsx';
import './App.css';

export default function App() {
  return (
    <ToastProvider>
      <div className="app-layout">
        <header className="app-header">
          <div className="header-inner">
            <Link to="/products" className="header-brand">
              OfficeMart Admin
            </Link>
          </div>
        </header>

        <Routes>
          <Route path="/" element={<Navigate to="/products" replace />} />
          <Route path="/products" element={<ProductListPage />} />
          <Route path="/products/new" element={<ProductFormPage mode="create" />} />
          <Route path="/products/:id/edit" element={<ProductFormPage mode="edit" />} />
          <Route path="*" element={<Navigate to="/products" replace />} />
        </Routes>
      </div>
    </ToastProvider>
  );
}
