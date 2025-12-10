import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ChatSidebar } from '../components/ChatSidebar';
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

    if (id) {
      fetchRoom();
    }
  }, [id]);

  if (status === 'loading') {
    return (
      <Layout>
        <div style={{ color: '#9CA3AF', fontSize: 14 }}>🔄 Loading room...</div>
      </Layout>
    );
  }

  if (status === 'error' || !room) {
    return (
      <Layout>
        <div
          style={{
            color: '#F87171',
            padding: 16,
            background: '#7F1D1D',
            borderRadius: 8,
            fontSize: 14,
          }}
        >
          ❌ {error || 'Room not found'}
          <div style={{ marginTop: 12 }}>
            <Link to="/" style={{ color: '#60A5FA', textDecoration: 'underline' }}>
              ← Back to Home
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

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

      <div
        style={{
          display: 'flex',
          gap: 0,
          alignItems: 'stretch',
          minHeight: 'calc(100vh - 80px)',
        }}
      >
        {/* Main video/info column */}
        <div style={{ flex: 1, minWidth: 0, padding: '0 24px' }}>
          {/* Header Section */}
          <div style={{ marginBottom: 20 }}>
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
              marginTop: 20,
              height: 400,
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
            <div style={{ fontSize: 48, marginBottom: 8 }}>🎥</div>
            <div
              style={{
                fontSize: 13,
                textTransform: 'uppercase',
                letterSpacing: '0.08em',
                color: '#9CA3AF',
                fontWeight: 500,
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
          <div style={{ marginTop: 20, display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <button
              style={{
                padding: '12px 20px',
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
                padding: '12px 20px',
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
                padding: '12px 20px',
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
        </div>

        {/* Chat Sidebar */}
        <ChatSidebar roomId={room.id} hostName={room.host_name} />
      </div>
    </Layout>
  );
};
