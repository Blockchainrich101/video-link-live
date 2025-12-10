import React from 'react';

export const ExperienceRenderer = ({ plan }) => {
  if (!plan || !plan.sections) {
    return <div style={{ color: '#9CA3AF' }}>No experience plan available</div>;
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {plan.sections.map((section) => (
        <div
          key={section.id}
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
          <div style={{ fontSize: 18, fontWeight: 600, marginTop: 4, color: '#E5E7EB' }}>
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
                    <span style={{ color: '#9CA3AF' }}>
                      {' '}
                      · {item.viewers_count} watching
                    </span>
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
            <div style={{ marginTop: 8, fontSize: 12, color: '#6B7280' }}>
              No items available
            </div>
          )}
        </div>
      ))}
    </div>
  );
};
