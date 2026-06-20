import React, { useEffect, useRef, useState } from 'react';
import { api } from '../services/api';
import type { ChatMessage } from '../services/api';
import * as Icons from './Icons';

const GREETING =
  "How can I help you today? Don't worry, this will pass. Talk to the people around you — it can really help. 💙";

interface ChatWidgetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ChatWidget: React.FC<ChatWidgetProps> = ({ open, onOpenChange }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [loadedHistory, setLoadedHistory] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Load history the first time the panel is opened.
  useEffect(() => {
    if (!open || loadedHistory) return;
    setLoadedHistory(true);
    api
      .getChatHistory()
      .then(setMessages)
      .catch(() => setMessages([]));
  }, [open, loadedHistory]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [messages, sending, open]);

  const send = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = input.trim();
    if (!text || sending) return;
    setInput('');
    const optimistic: ChatMessage = {
      id: Date.now(),
      profile_id: 0,
      role: 'user',
      content: text,
      created_at: new Date().toISOString(),
    };
    setMessages((m) => [...m, optimistic]);
    setSending(true);
    try {
      const res = await api.sendChatMessage(text);
      setMessages((m) => [...m.filter((x) => x.id !== optimistic.id), res.user_message, res.assistant_message]);
    } catch {
      setMessages((m) => [
        ...m,
        { id: Date.now() + 1, profile_id: 0, role: 'assistant', content: "I couldn't reach the server just now — please try again in a moment.", created_at: new Date().toISOString() },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      {/* Floating bubble */}
      {!open && (
        <button
          onClick={() => onOpenChange(true)}
          className="fab btn-primary"
          style={{ bottom: 24, right: 24, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', paddingRight: '0.75rem' }}
          aria-label="Open chat companion"
          title="Talk to your companion"
        >
          <Icons.MessageCircle size={24} color="white" />
          <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'white', whiteSpace: 'nowrap' }}>Chat</span>
        </button>
      )}

      {open && (
        <div
          className="glass-panel animate-scale-in"
          style={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            width: 'min(380px, calc(100vw - 32px))',
            height: 'min(540px, calc(100vh - 48px))',
            display: 'flex',
            flexDirection: 'column',
            zIndex: 950,
            overflow: 'hidden',
          }}
        >
          {/* Header */}
          <div
            style={{
              padding: '0.9rem 1rem',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid hsl(var(--border-color))',
              background: 'linear-gradient(120deg, hsl(var(--primary) / 0.12), hsl(var(--secondary) / 0.1))',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <span style={{ color: 'hsl(var(--primary))', display: 'flex' }}><Icons.Heart size={20} /></span>
              <div>
                <p style={{ fontWeight: 700, fontSize: '0.95rem' }}>Your Companion</p>
                <p style={{ fontSize: '0.72rem', color: 'hsl(var(--success))', display: 'flex', alignItems: 'center', gap: '0.3rem' }}>
                  <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'hsl(var(--success))' }} /> Always here
                </p>
              </div>
            </div>
            <button onClick={() => onOpenChange(false)} className="btn-secondary" style={{ padding: '0.35rem', borderRadius: '50%', display: 'flex' }} aria-label="Close chat">
              <Icons.Close size={16} />
            </button>
          </div>

          {/* Messages */}
          <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <Bubble role="assistant" content={GREETING} />
            {messages.map((m) => (
              <Bubble key={m.id} role={m.role} content={m.content} />
            ))}
            {sending && (
              <div style={{ alignSelf: 'flex-start', padding: '0.6rem 0.85rem', background: 'hsl(var(--bg-tertiary))', borderRadius: 'var(--radius-md)' }}>
                <span className="typing-dots"><span /><span /><span /></span>
              </div>
            )}
          </div>

          {/* Input */}
          <form onSubmit={send} style={{ padding: '0.75rem', borderTop: '1px solid hsl(var(--border-color))', display: 'flex', gap: '0.5rem' }}>
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Type how you're feeling…"
              style={{ flex: 1 }}
              disabled={sending}
            />
            <button type="submit" className="btn-primary" disabled={sending || !input.trim()} style={{ padding: '0 0.9rem', display: 'flex', alignItems: 'center' }} aria-label="Send">
              <Icons.Send size={18} color="white" />
            </button>
          </form>
        </div>
      )}
    </>
  );
};

const Bubble: React.FC<{ role: string; content: string }> = ({ role, content }) => {
  const isUser = role === 'user';
  return (
    <div
      className="animate-fade-in"
      style={{
        alignSelf: isUser ? 'flex-end' : 'flex-start',
        maxWidth: '82%',
        padding: '0.6rem 0.85rem',
        borderRadius: 'var(--radius-md)',
        fontSize: '0.88rem',
        lineHeight: 1.45,
        background: isUser ? 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))' : 'hsl(var(--bg-tertiary))',
        color: isUser ? 'white' : 'hsl(var(--text-primary))',
        borderBottomRightRadius: isUser ? 4 : undefined,
        borderBottomLeftRadius: !isUser ? 4 : undefined,
      }}
    >
      {content}
    </div>
  );
};

export default ChatWidget;
