import React, { useState } from 'react';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { ExperienceRenderer } from '../components/ExperienceRenderer';
import { API_BASE } from '../config';

export const WayfinderPage = () => {
  const [query, setQuery] = useState('');
  const [city, setCity] = useState('');
  const [plan, setPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const onSubmit = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    setLoading(true);
    setError(null);
    try {
      console.log('Searching for:', query, 'in city:', city);
      const res = await axios.post(`${API_BASE}/api/experience/wayfinder`, {
        query,
        city: city || null,
      });
      console.log('Wayfinder response:', res.data);
      setPlan(res.data);
    } catch (err) {
      console.error('Wayfinder error:', err);
      setError(err.message);
      setPlan(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 12, color: 'white' }}>
          🧭 Wayfinder
        </h1>
        <p style={{ color: '#9CA3AF', marginBottom: 20, fontSize: 15 }}>
          Tell BrightRoot what you want, and it will design the perfect experience for you.
        </p>

        <form onSubmit={onSubmit} style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
          <input
            style={{
              flex: 1,
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid #1F2937',
              background: '#0F172A',
              color: 'white',
              fontSize: 14,
              outline: 'none',
            }}
            placeholder='e.g. "Find live rooms about housing near me"'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <input
            style={{
              width: 150,
              padding: '10px 14px',
              borderRadius: 8,
              border: '1px solid #1F2937',
              background: '#0F172A',
              color: 'white',
              fontSize: 14,
              outline: 'none',
            }}
            placeholder="City (optional)"
            value={city}
            onChange={(e) => setCity(e.target.value)}
          />
          <button
            type="submit"
            style={{
              padding: '10px 20px',
              borderRadius: 8,
              background: loading ? '#6B7280' : '#2563EB',
              color: 'white',
              fontSize: 14,
              border: 'none',
              cursor: loading ? 'not-allowed' : 'pointer',
              fontWeight: 600,
              minWidth: 100,
            }}
            disabled={loading}
          >
            {loading ? '🤔 Thinking...' : '🚀 Go'}
          </button>
        </form>

        {error && (
          <div
            style={{
              color: '#F87171',
              padding: 12,
              background: '#7F1D1D',
              borderRadius: 8,
              fontSize: 14,
              marginBottom: 16,
            }}
          >
            ❌ Error: {error}
          </div>
        )}
      </div>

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
            🎯 Intent: <strong>{plan.intent?.type}</strong> —{' '}
            <em>"{plan.intent?.query}"</em>
          </div>
          <ExperienceRenderer plan={plan} />
        </>
      )}

      {!plan && !loading && (
        <div
          style={{
            textAlign: 'center',
            padding: 40,
            color: '#6B7280',
            fontSize: 14,
          }}
        >
          👆 Enter a search query above to discover rooms and clips
        </div>
      )}
    </Layout>
  );
};
