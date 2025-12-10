import React from 'react';
import { Link } from 'react-router-dom';

export const Layout = ({ children }) => {
  return (
    <div style={{ minHeight: '100vh', background: '#020617', color: '#E5E7EB' }}>
      <header
        style={{
          borderBottom: '1px solid #1F2937',
          padding: '12px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Link
          to="/"
          style={{
            color: 'white',
            fontWeight: 600,
            textDecoration: 'none',
            letterSpacing: '0.03em',
            fontSize: '18px',
          }}
        >
          VideoLink Live
        </Link>
        <nav style={{ display: 'flex', gap: 16, fontSize: 14 }}>
          <Link to="/" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
            Home
          </Link>
          <Link to="/wayfinder" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
            Wayfinder
          </Link>
          <Link to="/admin" style={{ color: '#9CA3AF', textDecoration: 'none' }}>
            Admin
          </Link>
        </nav>
      </header>
      <main style={{ padding: 24, maxWidth: 960, margin: '0 auto' }}>{children}</main>
    </div>
  );
};
