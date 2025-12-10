import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { Layout } from '../components/Layout';
import { API_BASE } from '../config';

export const AdminPage = () => {
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        console.log('Fetching admin overview from:', `${API_BASE}/api/admin/overview`);
        const res = await axios.get(`${API_BASE}/api/admin/overview`);
        console.log('Admin response:', res.data);
        setData(res.data);
        setStatus('ok');
      } catch (err) {
        console.error('Failed to fetch admin data:', err);
        setError(err.message);
        setStatus('error');
      }
    };

    fetchOverview();
  }, []);

  return (
    <Layout>
      <div style={{ marginBottom: 32 }}>
        <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8, color: 'white' }}>
          ⚙️ BrightRoot Admin
        </h1>
        <p style={{ color: '#9CA3AF', fontSize: 14 }}>Platform metrics and overview</p>
      </div>

      {status === 'loading' && (
        <div style={{ color: '#9CA3AF', fontSize: 14 }}>🔄 Loading metrics...</div>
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
          ❌ Failed to load overview: {error}
        </div>
      )}

      {data && (
        <>
          <div
            style={{
              display: 'grid',
              gap: 16,
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              marginTop: 16,
              marginBottom: 32,
            }}
          >
            <StatCard label="Users" value={data.userCount} icon="👥" />
            <StatCard label="Rooms" value={data.roomCount} icon="🏠" />
            <StatCard label="Clips" value={data.clipCount} icon="🎬" />
          </div>

          <div
            style={{
              border: '1px solid #1F2937',
              borderRadius: 8,
              padding: 16,
              background: '#0F172A',
            }}
          >
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, color: '#E5E7EB' }}>
              📊 Additional Metrics
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, fontSize: 14 }}>
              <MetricRow
                label="Experience Plans (Last Hour)"
                value={data.experiencePlansLastHour}
              />
              <MetricRow label="Error Rate" value={`${data.errorRate.toFixed(2)}%`} />
              <MetricRow label="Avg Latency" value={`${data.avgLatency.toFixed(2)}ms`} />
            </div>
          </div>
        </>
      )}
    </Layout>
  );
};

const StatCard = ({ label, value, icon }) => (
  <div
    style={{
      border: '1px solid #1F2937',
      borderRadius: 8,
      padding: 20,
      background: '#0F172A',
    }}
  >
    <div style={{ fontSize: 12, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 8 }}>
      {icon} {label}
    </div>
    <div style={{ fontSize: 32, fontWeight: 700, color: '#E5E7EB' }}>{value}</div>
  </div>
);

const MetricRow = ({ label, value }) => (
  <div
    style={{
      display: 'flex',
      justifyContent: 'space-between',
      padding: '8px 0',
      borderBottom: '1px solid #1F2937',
    }}
  >
    <span style={{ color: '#9CA3AF' }}>{label}</span>
    <span style={{ color: '#E5E7EB', fontWeight: 600 }}>{value}</span>
  </div>
);
