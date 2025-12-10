import React, { FormEvent, useEffect, useRef, useState } from 'react';

const initialMessages = (hostName) => [
  {
    id: 'm1',
    author: hostName,
    text: 'Welcome everyone! Drop your questions in the chat.',
    isHost: true,
    timestamp: 'now',
  },
  {
    id: 'm2',
    author: 'Viewer_123',
    text: 'Hey, thanks for going live! I have a question about rent increases.',
    timestamp: 'now',
  },
];

export const ChatSidebar = ({ roomId, hostName }) => {
  const [messages, setMessages] = useState(() => initialMessages(hostName));
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;

    setSending(true);

    const newMessage = {
      id: `${Date.now()}`,
      author: 'You',
      text: trimmed,
      timestamp: 'now',
    };

    // For now, just simulate local send
    setMessages((prev) => [...prev, newMessage]);
    setInput('');
    setTimeout(() => setSending(false), 150);
  };

  return (
    <div
      style={{
        width: 320,
        minWidth: 280,
        maxWidth: 360,
        borderLeft: '1px solid #1F2937',
        display: 'flex',
        flexDirection: 'column',
        background: '#020617',
        height: 'calc(100vh - 120px)',
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: '12px 14px',
          borderBottom: '1px solid #1F2937',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div>
          <div
            style={{
              fontSize: 12,
              color: '#9CA3AF',
              textTransform: 'uppercase',
              fontWeight: 600,
            }}
          >
            💬 Live Chat
          </div>
          <div style={{ fontSize: 11, color: '#6B7280', marginTop: 2 }}>Room: {roomId}</div>
        </div>
        <div
          style={{
            fontSize: 11,
            color: '#22C55E',
            display: 'flex',
            alignItems: 'center',
            gap: 4,
            fontWeight: 600,
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: 999,
              background: '#22C55E',
              boxShadow: '0 0 6px rgba(34,197,94,0.9)',
            }}
          />
          Connected
        </div>
      </div>

      {/* Messages */}
      <div
        ref={scrollRef}
        style={{
          flex: 1,
          padding: '12px 10px',
          overflowY: 'auto',
          fontSize: 13,
        }}
      >
        {messages.map((m) => (
          <div
            key={m.id}
            style={{
              marginBottom: 12,
              display: 'flex',
              flexDirection: 'column',
              alignItems: m.author === 'You' ? 'flex-end' : 'flex-start',
            }}
          >
            <div
              style={{
                fontSize: 11,
                color: '#9CA3AF',
                marginBottom: 3,
                fontWeight: 500,
              }}
            >
              {m.isHost ? `🎭 ${m.author} (Host)` : m.author}
            </div>
            <div
              style={{
                maxWidth: '90%',
                borderRadius: 12,
                padding: '8px 12px',
                background:
                  m.author === 'You'
                    ? 'rgba(37,99,235,0.7)'
                    : m.isHost
                    ? 'rgba(15,118,110,0.7)'
                    : '#111827',
                color: '#E5E7EB',
                lineHeight: 1.4,
              }}
            >
              {m.text}
            </div>
          </div>
        ))}

        {messages.length === 0 && (
          <div style={{ fontSize: 12, color: '#6B7280', marginTop: 8, textAlign: 'center' }}>
            No messages yet. Be the first to say hello.
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={handleSubmit}
        style={{
          padding: '10px 12px',
          borderTop: '1px solid #1F2937',
          display: 'flex',
          gap: 8,
        }}
      >
        <input
          style={{
            flex: 1,
            padding: '8px 12px',
            borderRadius: 999,
            border: '1px solid #1F2937',
            background: '#0F172A',
            color: '#E5E7EB',
            fontSize: 13,
            outline: 'none',
          }}
          placeholder="Say something nice..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <button
          type="submit"
          disabled={sending || !input.trim()}
          style={{
            padding: '8px 14px',
            borderRadius: 999,
            border: 'none',
            background: sending || !input.trim() ? '#374151' : '#2563EB',
            color: '#E5E7EB',
            fontSize: 12,
            fontWeight: 600,
            cursor: sending || !input.trim() ? 'default' : 'pointer',
          }}
        >
          {sending ? '⏳' : 'Send'}
        </button>
      </form>
    </div>
  );
};
