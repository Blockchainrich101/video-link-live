import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { useParams, useLocation, Link } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ChatSidebar } from '../components/ChatSidebar';
import { LiveVideoSim } from '../components/LiveVideoSim';
import { CreatorPanel } from '../components/CreatorPanel';
import { API_BASE } from '../config';

export const RoomDetailPage = () => {
  const { id } = useParams();
  const location = useLocation();
  const [room, setRoom] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  // Live state management
  const [isLive, setIsLive] = useState(false);
  const [viewersCount, setViewersCount] = useState(0);
  const [isFollowing, setIsFollowing] = useState(false);

  // AI summary state
  const [summary, setSummary] = useState(null);
  const [summaryStatus, setSummaryStatus] = useState('idle');

  // Determine mode by URL param (?creator=1)
  const searchParams = new URLSearchParams(location.search);
  const mode = searchParams.get('creator') ? 'creator' : 'viewer';

  useEffect(() => {
    const fetchRoom = async () => {
      try {
        console.log('Fetching room:', id);
        const res = await axios.get(`${API_BASE}/api/rooms/${id}`);
        console.log('Room data:', res.data);
        const roomData = res.data;
        setRoom(roomData);
        setIsLive(roomData.is_live);
        setViewersCount(roomData.viewers_count);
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

  // Handler functions
  const handleFollow = async () => {
    try {
      await axios.post(`${API_BASE}/api/rooms/${room.id}/follow`, {
        userId: 'user_viewer',
      });
      setIsFollowing(true);
      console.log('Followed host');
    } catch (err) {
      console.error('Failed to follow:', err);
    }
  };

  const handleStartLive = async () => {
    try {
      console.log('Starting stream...');
      const res = await axios.post(`${API_BASE}/api/rooms/${room.id}/live`, {
        action: 'start',
      });
      setIsLive(res.data.isLive);
      setViewersCount(res.data.viewersCount);
      console.log('Stream started:', res.data);
    } catch (err) {
      console.error('Failed to start stream:', err);
    }
  };

  const handleStopLive = async () => {
    try {
      console.log('Stopping stream...');
      const res = await axios.post(`${API_BASE}/api/rooms/${room.id}/live`, {
        action: 'stop',
      });
      setIsLive(res.data.isLive);
      setViewersCount(res.data.viewersCount);
      console.log('Stream stopped:', res.data);
    } catch (err) {
      console.error('Failed to stop stream:', err);
    }
  };

  const handleGenerateSummary = async () => {
    setSummaryStatus('loading');
    try {
      console.log('Generating summary...');
      const res = await axios.get(`${API_BASE}/api/rooms/${room.id}/summary`);
      setSummary(res.data.summary);
      setSummaryStatus('done');
      console.log('Summary generated:', res.data);
    } catch (err) {
      console.error('Failed to generate summary:', err);
      setSummaryStatus('error');
    }
  };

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

          {/* Live Video Player */}
          <div style={{ marginTop: 20 }}>
            <LiveVideoSim
              isLive={room.is_live}
              viewersCount={room.viewers_count}
              roomTitle={room.title}
              mode="viewer"
            />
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
