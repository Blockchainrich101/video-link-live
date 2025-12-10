import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { API_BASE } from '../config';

export const RoomDetailPage = () => {
  const { id } = useParams();
  const [room, setRoom] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        console.log('Fetching room:', id);
        const res = await axios.get(`${API_BASE}/api/rooms/${id}`);
        console.log('Room data:', res.data);
        setRoom(res.data);
        setStatus('ok');
      } catch (err) {
        console.error('Failed to fetch room:', err);
        setError(err.response?.data?.detail || err.message);
        setStatus('error');
      }
    };

    fetchRoom();
  }, [id]);

  return (
    <Layout>
      {status === 'loading' && (
        <div style={{ color: '#9CA3AF', fontSize: 14 }}>
          🔄 Loading room...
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
          ❌ {error}
          <div style={{ marginTop: 12 }}>
            <Link to="/" style={{ color: '#60A5FA', textDecoration: 'underline' }}>
              ← Back to Home
            </Link>
          </div>
        </div>
      )}

      {room && (
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          {/* Header Section */}
          <div style={{ marginBottom: 24 }}>
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: room.is_live
                  ? 'rgba(248, 113, 113, 0.15)'
                  : 'rgba(148,163,184,0.15)',
                color: room.is_live ? '#F87171' : '#9CA3AF',
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
                marginBottom: 12,
              }}
            >
              {room.is_live && (
                <span
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: '999px',
                    background: '#F87171',
                    boxShadow: '0 0 8px rgba(248,113,113,0.8)',
                  }}
                />
              )}
              {room.is_live ? 'Live now' : 'Recently Live'}
            </div>

            <h1 style={{ fontSize: 32, fontWeight: 700, marginBottom: 8, color: '#F9FAFB' }}>
              {room.title}
            </h1>

            <p style={{ color: '#9CA3AF', margin: '8px 0', fontSize: 15 }}>
              Hosted by{' '}
              <strong style={{ color: '#E5E7EB', fontWeight: 600 }}>{room.host_name}</strong>
            </p>

            {room.description && (
              <p
                style={{
                  maxWidth: 640,
                  color: '#CBD5E1',
                  fontSize: 15,
                  lineHeight: 1.6,
                  marginTop: 12,
                }}
              >
                {room.description}
              </p>
            )}

            <div
              style={{
                marginTop: 12,
                color: '#9CA3AF',
                fontSize: 14,
                display: 'flex',
                gap: 12,
              }}
            >
              {room.city && <span>📍 {room.city}</span>}
              <span>👥 {room.viewers_count.toLocaleString()} watching</span>
            </div>
          </div>

          {/* Video Player Section */}
          <div
            style={{
              marginTop: 24,
              height: 480,
              borderRadius: 12,
              background:
                'linear-gradient(145deg, rgba(15,118,110,0.25), rgba(59,130,246,0.25))',
              border: '1px solid rgba(148,163,184,0.25)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              color: '#E5E7EB',
              gap: 12,
            }}
          >
            <div
              style={{
                fontSize: 48,
                marginBottom: 8,
              }}
            >
              🎥
            </div>
            <div
              style={{
                fontSize: 14,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#9CA3AF',
              }}
            >
              Live Video Player
            </div>
            <div style={{ fontSize: 12, color: '#6B7280', maxWidth: 400, textAlign: 'center' }}>
              Video streaming will be integrated here with WebRTC or a third-party service like
              Agora or Twilio.
            </div>
          </div>

          {/* Action Buttons */}
          <div
            style={{
              marginTop: 24,
              display: 'flex',
              gap: 12,
            }}
          >
            <button
              style={{
                padding: '12px 24px',
                borderRadius: 8,
                background: room.is_live ? '#22C55E' : '#6B7280',
                color: room.is_live ? '#022C22' : '#E5E7EB',
                fontSize: 14,
                fontWeight: 600,
                border: 'none',
                cursor: room.is_live ? 'pointer' : 'not-allowed',
              }}
              disabled={!room.is_live}
            >
              {room.is_live ? '🎙️ Join Stream' : '⏸️ Stream Offline'}
            </button>

            <button
              style={{
                padding: '12px 24px',
                borderRadius: 8,
                background: '#1F2937',
                color: '#E5E7EB',
                fontSize: 14,
                fontWeight: 600,
                border: '1px solid #374151',
                cursor: 'pointer',
              }}
              onClick={() => alert('Follow feature coming soon!')}
            >
              ➕ Follow Host
            </button>

            <button
              style={{
                padding: '12px 24px',
                borderRadius: 8,
                background: '#1F2937',
                color: '#E5E7EB',
                fontSize: 14,
                fontWeight: 600,
                border: '1px solid #374151',
                cursor: 'pointer',
              }}
              onClick={() => alert('Share feature coming soon!')}
            >
              🔗 Share
            </button>
          </div>

          {/* Chat Placeholder */}
          <div
            style={{
              marginTop: 32,
              border: '1px solid #1F2937',
              borderRadius: 8,
              padding: 20,
              background: '#0F172A',
            }}
          >
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 12, color: '#E5E7EB' }}>
              💬 Live Chat
            </h3>
            <div
              style={{
                height: 200,
                background: '#020617',
                borderRadius: 8,
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                color: '#6B7280',
                fontSize: 14,
              }}
            >
              Chat interface will be implemented here
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};
