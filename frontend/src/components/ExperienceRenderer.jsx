import React from 'react';
import { useNavigate } from 'react-router-dom';

export const ExperienceRenderer = ({ plan }) => {
  if (!plan || !plan.sections) {
    return <div style={{ color: '#9CA3AF' }}>No experience plan available</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {plan.sections.map((section) => (
        <SectionRenderer key={section.id} section={section} />
      ))}
    </div>
  );
};

const SectionRenderer = ({ section }) => {
  const { type } = section;

  // Special "Live Room" hero card
  if (type === 'hero_room') {
    const item = section.dataSource?.items?.[0];
    if (!item) return null;
    return <HeroLiveRoomCard section={section} room={item} />;
  }

  // Default rendering for all other sections
  return <ListSection section={section} />;
};

const HeroLiveRoomCard = ({ section, room }) => {
  const navigate = useNavigate();
  const isLive = room.is_live ?? true;
  const viewers = room.viewers_count ?? 0;

  return (
    <div
      style={{
        borderRadius: 16,
        padding: 24,
        background:
          'radial-gradient(circle at top left, rgba(37,99,235,0.35), transparent 55%), #0F172A',
        border: '1px solid #1F2937',
        display: 'flex',
        gap: 20,
        alignItems: 'center',
      }}
    >
      {/* Left: status + basic info */}
      <div style={{ flex: 2, minWidth: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
          {isLive && (
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(248, 113, 113, 0.15)',
                color: '#F87171',
                fontSize: 11,
                fontWeight: 600,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              <span
                style={{
                  width: 8,
                  height: 8,
                  borderRadius: '999px',
                  background: '#F87171',
                  boxShadow: '0 0 8px rgba(248,113,113,0.8)',
                }}
              />
              Live now
            </span>
          )}
          {!isLive && (
            <span
              style={{
                padding: '4px 10px',
                borderRadius: 999,
                background: 'rgba(148, 163, 184, 0.12)',
                color: '#9CA3AF',
                fontSize: 11,
                fontWeight: 500,
                textTransform: 'uppercase',
                letterSpacing: '0.06em',
              }}
            >
              Recently live
            </span>
          )}
        </div>

        <div style={{ fontSize: 11, color: '#9CA3AF', textTransform: 'uppercase', marginBottom: 4 }}>
          {section.title || 'Featured live room'}
        </div>

        <h2 style={{ fontSize: 22, fontWeight: 700, margin: '4px 0 8px 0', color: '#F9FAFB' }}>
          {room.title}
        </h2>

        <p
          style={{
            fontSize: 14,
            color: '#CBD5E1',
            margin: '0 0 12px 0',
            maxWidth: 480,
            lineHeight: 1.5,
          }}
        >
          {room.description || 'Join the conversation live with the community.'}
        </p>

        <div style={{ display: 'flex', gap: 12, fontSize: 13, color: '#9CA3AF' }}>
          {room.host_name && (
            <span>
              Host: <span style={{ color: '#E5E7EB', fontWeight: 600 }}>{room.host_name}</span>
            </span>
          )}
          {room.city && <span>· {room.city}</span>}
          <span>· {viewers.toLocaleString()} watching</span>
        </div>
      </div>

      {/* Right: simple thumbnail + CTA */}
      <div
        style={{
          flex: 1,
          minWidth: 160,
          maxWidth: 220,
          alignSelf: 'stretch',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <div
          style={{
            flex: 1,
            borderRadius: 12,
            background: 'linear-gradient(145deg, rgba(15,118,110,0.35), rgba(59,130,246,0.35))',
            border: '1px solid rgba(148, 163, 184, 0.25)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 11,
            textTransform: 'uppercase',
            letterSpacing: '0.08em',
            color: '#E5E7EB',
            fontWeight: 500,
          }}
        >
          Live Room Preview
        </div>

        <button
          type="button"
          style={{
            padding: '10px 16px',
            width: '100%',
            borderRadius: 999,
            border: 'none',
            outline: 'none',
            background: '#22C55E',
            color: '#022C22',
            fontSize: 14,
            fontWeight: 600,
            cursor: 'pointer',
            transition: 'background 0.2s',
          }}
          onMouseOver={(e) => (e.target.style.background = '#16A34A')}
          onMouseOut={(e) => (e.target.style.background = '#22C55E')}
          onClick={() => {
            console.log('Navigating to room:', room.id);
            navigate(`/rooms/${room.id}`);
          }}
        >
          Join Live Room
        </button>
      </div>
    </div>
  );
};

const ListSection = ({ section }) => {
  return (
    <div
      style={{
        border: '1px solid #1F2937',
        borderRadius: 8,
        padding: 16,
        background: '#0F172A',
      }}
    >
      <div style={{ fontSize: 12, color: '#9CA3AF', textTransform: 'uppercase' }}>
        {section.type}
      </div>
      <div style={{ fontSize: 16, fontWeight: 600, marginTop: 4, color: '#E5E7EB' }}>
        {section.title || 'Untitled section'}
      </div>

      {section.dataSource?.items && section.dataSource.items.length > 0 ? (
        <ul style={{ marginTop: 12, fontSize: 14, paddingLeft: 20, listStyle: 'disc' }}>
          {section.dataSource.items.map((item) => (
            <li key={item.id} style={{ marginBottom: 8, color: '#E5E7EB' }}>
              <strong>{item.title}</strong>
              {item.host_name && (
                <span style={{ color: '#9CA3AF' }}> — Host: {item.host_name}</span>
              )}
              {item.creator_name && (
                <span style={{ color: '#9CA3AF' }}> — Creator: {item.creator_name}</span>
              )}
              {typeof item.viewers_count === 'number' && (
                <span style={{ color: '#9CA3AF' }}> · {item.viewers_count} watching</span>
              )}
              {item.is_live && (
                <span
                  style={{
                    marginLeft: 8,
                    padding: '2px 6px',
                    background: '#DC2626',
                    color: 'white',
                    fontSize: 10,
                    borderRadius: 4,
                    fontWeight: 600,
                  }}
                >
                  LIVE
                </span>
              )}
              {item.description && (
                <div style={{ marginTop: 4, color: '#6B7280', fontSize: 12 }}>
                  {item.description}
                </div>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <div style={{ marginTop: 8, fontSize: 12, color: '#6B7280' }}>No items available</div>
      )}
    </div>
  );
};
