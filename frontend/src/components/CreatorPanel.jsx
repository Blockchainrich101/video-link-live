import React from 'react';

export const CreatorPanel = ({
  isLive,
  onStart,
  onStop,
  onGenerateSummary,
  summaryStatus,
}) => {
  return (
    <div
      style={{
        borderRadius: 10,
        border: '1px solid #1F2937',
        padding: 12,
        background: '#0F172A',
        display: 'flex',
        flexDirection: 'column',
        gap: 8,
        fontSize: 12,
      }}
    >
      <div
        style={{
          fontSize: 11,
          color: '#9CA3AF',
          textTransform: 'uppercase',
          fontWeight: 600,
          marginBottom: 4,
        }}
      >
        ⚙️ Creator Controls
      </div>

      {/* Start/Stop Stream Buttons */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          type="button"
          disabled={isLive}
          onClick={onStart}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 8,
            border: 'none',
            background: isLive ? '#374151' : '#22C55E',
            color: isLive ? '#9CA3AF' : '#022C22',
            fontWeight: 600,
            cursor: isLive ? 'not-allowed' : 'pointer',
            fontSize: 13,
          }}
        >
          🎥 Go Live
        </button>
        <button
          type="button"
          disabled={!isLive}
          onClick={onStop}
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 8,
            border: 'none',
            background: !isLive ? '#374151' : '#DC2626',
            color: !isLive ? '#9CA3AF' : '#FEF2F2',
            fontWeight: 600,
            cursor: !isLive ? 'not-allowed' : 'pointer',
            fontSize: 13,
          }}
        >
          ⏹️ End Stream
        </button>
      </div>

      {/* AI Summary Button */}
      <button
        type="button"
        onClick={onGenerateSummary}
        disabled={summaryStatus === 'loading'}
        style={{
          marginTop: 4,
          padding: '8px 12px',
          borderRadius: 8,
          border: '1px solid #4B5563',
          background: summaryStatus === 'loading' ? '#374151' : '#1F2937',
          color: '#E5E7EB',
          cursor: summaryStatus === 'loading' ? 'wait' : 'pointer',
          fontSize: 13,
          fontWeight: 500,
        }}
      >
        {summaryStatus === 'loading' ? '⏳ Generating...' : '🤖 Generate AI Summary'}
      </button>

      {summaryStatus === 'error' && (
        <div
          style={{
            fontSize: 11,
            color: '#F87171',
            marginTop: 4,
            padding: '6px 8px',
            background: '#7F1D1D',
            borderRadius: 6,
          }}
        >
          ❌ Failed to generate summary
        </div>
      )}

      {summaryStatus === 'done' && (
        <div
          style={{
            fontSize: 11,
            color: '#22C55E',
            marginTop: 4,
            padding: '6px 8px',
            background: 'rgba(34,197,94,0.1)',
            borderRadius: 6,
          }}
        >
          ✅ Summary generated
        </div>
      )}
    </div>
  );
};
