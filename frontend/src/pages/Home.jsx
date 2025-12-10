import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { ExperienceRenderer } from '../components/ExperienceRenderer';
import { API_BASE } from '../config';

export const HomePage = () => {
  const [plan, setPlan] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchHome = async () => {
      try {
        console.log('Fetching home from:', `${API_BASE}/api/experience/home`);
        const res = await axios.get(`${API_BASE}/api/experience/home`);
        console.log('Home response:', res.data);
        setPlan(res.data);
        setStatus('ok');
      } catch (err) {
        console.error('Failed to fetch home:', err);
        setError(err.message);
        setStatus('error');
      }
    };

    fetchHome();
  }, []);

  return (
    <Layout>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 12, color: 'white' }}>
          The First Adaptive Live Social Platform
        </h1>
        <p style={{ color: '#9CA3AF', marginBottom: 16, fontSize: 16 }}>
          Powered by BrightRoot, the AI engine that rebuilds your experience in real time.
        </p>

        <a
          href="/wayfinder"
          style={{
            display: 'inline-flex',
            padding: '10px 20px',
            borderRadius: 999,
            background: '#2563EB',
            color: 'white',
            fontSize: 14,
            textDecoration: 'none',
            fontWeight: 600,
            transition: 'background 0.2s',
          }}
          onMouseOver={(e) => (e.target.style.background = '#1D4ED8')}
          onMouseOut={(e) => (e.target.style.background = '#2563EB')}
        >
          Try Wayfinder →
        </a>
      </div>

      {status === 'loading' && (
        <div style={{ color: '#9CA3AF', fontSize: 14 }}>
          <div>🔄 Loading home experience...</div>
        </div>
      )}

      {status === 'error' && (
        <div
          style={{
            color: '#F87171',
            padding: 16,
            background: '#7F1D1D',
            borderRadius: 8,
            fontSize: 14,
          }}
        >
          ❌ Failed to load home plan: {error}
        </div>
      )}

      {plan && (
        <>
          <div
            style={{
              color: '#9CA3AF',
              fontSize: 12,
              marginBottom: 12,
              padding: '8px 12px',
              background: '#1E293B',
              borderRadius: 6,
              display: 'inline-block',
            }}
          >
            📊 Layout: <strong>{plan.layoutType}</strong>
          </div>
          <ExperienceRenderer plan={plan} />
        </>
      )}
    </Layout>
  );
};
