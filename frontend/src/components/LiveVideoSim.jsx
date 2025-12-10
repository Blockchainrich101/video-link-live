import React, { useEffect, useRef, useState } from 'react';

export const LiveVideoSim = ({ isLive, viewersCount, roomTitle, mode = 'viewer' }) => {
  const videoRef = useRef(null);
  const containerRef = useRef(null);

  const [liveViewers, setLiveViewers] = useState(viewersCount);
  const [connectionState, setConnectionState] = useState(isLive ? 'connecting' : 'ended');
  const [isPlaying, setIsPlaying] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [volume, setVolume] = useState(0.4);
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(true);

  // Initial connection → live transition
  useEffect(() => {
    if (!isLive) {
      setConnectionState('ended');
      return;
    }

    setConnectionState('connecting');

    const timer = setTimeout(() => {
      setConnectionState('live');
    }, 1200);

    return () => clearTimeout(timer);
  }, [isLive]);

  // Simulate minor viewer count changes while live
  useEffect(() => {
    if (connectionState !== 'live') return;
    setLiveViewers(viewersCount);

    const interval = setInterval(() => {
      setLiveViewers((prev) => {
        const delta = Math.floor(Math.random() * 5) - 2; // -2..+2
        const next = prev + delta;
        return next < 0 ? 0 : next;
      });
    }, 3000);

    return () => clearInterval(interval);
  }, [connectionState, viewersCount]);

  // Occasionally simulate "reconnecting" blips
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Low chance blip
      if (Math.random() < 0.08) {
        setConnectionState('reconnecting');
        setTimeout(() => setConnectionState('live'), 1500);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isLive]);

  // Keep video element in sync with play/pause + volume
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.volume = volume;

    if (isPlaying) {
      video.play().catch(() => {
        // Autoplay may fail; ignore
      });
    } else {
      video.pause();
    }
  }, [isPlaying, volume]);

  const togglePlay = () => {
    setIsPlaying((prev) => !prev);
  };

  const toggleFullscreen = async () => {
    const container = containerRef.current;
    if (!container) return;

    try {
      if (!document.fullscreenElement) {
        await container.requestFullscreen();
        setIsFullscreen(true);
      } else {
        await document.exitFullscreen();
        setIsFullscreen(false);
      }
    } catch {
      // ignore errors
    }
  };

  const connectionLabel =
    connectionState === 'connecting'
      ? 'Connecting…'
      : connectionState === 'reconnecting'
      ? 'Reconnecting…'
      : connectionState === 'ended'
      ? 'Offline'
      : 'Excellent';

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        borderRadius: 12,
        overflow: 'hidden',
        border: '1px solid rgba(148,163,184,0.35)',
        backgroundColor: '#020617',
      }}
    >
      {/* Video element */}
      <video
        ref={videoRef}
        style={{
          width: '100%',
          display: 'block',
          background:
            'radial-gradient(circle at top left, rgba(37,99,235,0.35), transparent 55%), #020617',
        }}
        muted
        autoPlay
        loop
        playsInline
        src="https://www.w3schools.com/html/mov_bbb.mp4"
      >
        Your browser does not support HTML video.
      </video>

      {/* Top-left LIVE / Recorded badge */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          padding: '4px 10px',
          borderRadius: 999,
          background:
            connectionState === 'ended'
              ? 'rgba(148,163,184,0.90)'
              : 'rgba(248,113,113,0.90)',
          color: '#0B1120',
          fontSize: 11,
          fontWeight: 700,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: 999,
            background: connectionState === 'ended' ? '#E5E7EB' : '#F97373',
            boxShadow:
              connectionState === 'ended' ? 'none' : '0 0 8px rgba(248,113,113,0.9)',
          }}
        />
        {connectionState === 'ended' ? 'Recorded' : 'Live'}
      </div>

      {/* Top-right connection quality */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          right: 10,
          padding: '4px 8px',
          borderRadius: 999,
          background: 'rgba(15,23,42,0.9)',
          color: '#E5E7EB',
          fontSize: 11,
          display: 'flex',
          alignItems: 'center',
          gap: 6,
        }}
      >
        <span style={{ display: 'inline-flex', gap: 2 }}>
          {/* Fake bars */}
          {[0, 1, 2, 3].map((i) => {
            const active =
              connectionState === 'live' ||
              (connectionState === 'reconnecting' && i < 2) ||
              (connectionState === 'connecting' && i < 1);
            return (
              <span
                key={i}
                style={{
                  width: 3,
                  height: 4 + i * 3,
                  borderRadius: 999,
                  background: active ? '#22C55E' : '#4B5563',
                }}
              />
            );
          })}
        </span>
        {connectionLabel}
      </div>

      {/* Bottom overlay: title + viewers */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 34, // leave space for control bar
          padding: '10px 12px',
          background: 'linear-gradient(to top, rgba(15,23,42,0.95), transparent)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'flex-end',
          gap: 8,
        }}
      >
        <div style={{ maxWidth: '70%' }}>
          <div
            style={{
              fontSize: 13,
              fontWeight: 600,
              color: '#F9FAFB',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
            }}
            title={roomTitle}
          >
            {roomTitle}
          </div>
          <div style={{ fontSize: 11, color: '#CBD5F5' }}>
            {connectionState === 'ended'
              ? 'Previously live'
              : connectionState === 'reconnecting'
              ? 'Attempting to reconnect…'
              : 'Streaming now'}
          </div>
        </div>
        <div
          style={{
            fontSize: 11,
            color: '#E5E7EB',
            padding: '4px 8px',
            borderRadius: 999,
            background: 'rgba(15,23,42,0.9)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}
        >
          <span
            style={{
              width: 8,
              height: 8,
              borderRadius: 999,
              background: '#22C55E',
            }}
          />
          {liveViewers.toLocaleString()} watching
        </div>
      </div>

      {/* Control bar */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          padding: '6px 10px',
          background: 'rgba(15,23,42,0.98)',
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          fontSize: 12,
          color: '#E5E7EB',
        }}
      >
        {/* Play / Pause */}
        <button
          type="button"
          onClick={togglePlay}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#E5E7EB',
            cursor: 'pointer',
            fontSize: 18,
            width: 24,
          }}
        >
          {isPlaying ? '❚❚' : '▶'}
        </button>

        {/* Volume */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <span style={{ fontSize: 14 }}>{volume === 0 ? '🔇' : '🔊'}</span>
          <input
            type="range"
            min={0}
            max={1}
            step={0.05}
            value={volume}
            onChange={(e) => setVolume(parseFloat(e.target.value))}
            style={{ width: 90 }}
          />
        </div>

        {/* Spacer */}
        <div style={{ flex: 1 }} />

        {/* Host controls: mic / cam toggles (visual only) */}
        {mode === 'host' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <TogglePill
              active={micOn}
              label={micOn ? 'Mic on' : 'Mic off'}
              icon={micOn ? '🎤' : '🔇'}
              onClick={() => setMicOn((p) => !p)}
            />
            <TogglePill
              active={camOn}
              label={camOn ? 'Cam on' : 'Cam off'}
              icon={camOn ? '📷' : '🚫'}
              onClick={() => setCamOn((p) => !p)}
            />
          </div>
        )}

        {/* Fullscreen */}
        <button
          type="button"
          onClick={toggleFullscreen}
          style={{
            border: 'none',
            background: 'transparent',
            color: '#E5E7EB',
            cursor: 'pointer',
            fontSize: 16,
            marginLeft: 4,
          }}
        >
          {isFullscreen ? '🡼' : '⛶'}
        </button>
      </div>
    </div>
  );
};

const TogglePill = ({ active, label, icon, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    style={{
      borderRadius: 999,
      padding: '4px 8px',
      border: '1px solid #4B5563',
      background: active ? 'rgba(34,197,94,0.2)' : 'rgba(15,23,42,0.9)',
      color: '#E5E7EB',
      fontSize: 11,
      display: 'flex',
      alignItems: 'center',
      gap: 4,
      cursor: 'pointer',
    }}
  >
    <span>{icon}</span>
    <span>{label}</span>
  </button>
);
