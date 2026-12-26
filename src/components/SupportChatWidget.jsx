import { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { MessageSquare, X, Send, CheckCheck, Sparkles, Minimize2 } from 'lucide-react';
import api from '../api/client';
import { useApp } from '../context/AppContext';

const SESSION_KEY = 'bsbd_chat_session_id';

const TOPICS = ['PC Build Advice', 'Price & Stock', 'Order Help', 'Warranty'];

function getOrCreateSessionId() {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id) {
    id = `BS-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`.toUpperCase();
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

export default function SupportChatWidget() {
  const { user, showToast } = useApp();
  const location = useLocation();

  const [open, setOpen] = useState(false);
  const [sessionId] = useState(() => getOrCreateSessionId());
  const [chat, setChat] = useState(null);
  const [unread, setUnread] = useState(0);

  // Start form (shown only when no messages yet & guest)
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [subject, setSubject] = useState(TOPICS[0]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const isAdminRoute = location.pathname.startsWith('/admin');

  const fetchChat = useCallback(
    async (peek = false) => {
      try {
        const res = await api.get(`/chat/session/${sessionId}${peek ? '?peek=true' : ''}`);
        const loaded = res.data.chat;
        if (loaded) {
          setChat(loaded);
          setUnread(peek ? loaded.unreadForUser || 0 : 0);
        }
      } catch {
        // Silent background poll
      }
    },
    [sessionId]
  );

  // Poll fast when open (2.5s), slow when closed (12s) for unread badge
  useEffect(() => {
    if (isAdminRoute) return;
    fetchChat(!open);
    const interval = setInterval(() => fetchChat(!open), open ? 2500 : 12000);
    return () => clearInterval(interval);
  }, [open, isAdminRoute, fetchChat]);

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [open, chat?.messages?.length]);

  if (isAdminRoute) return null;

  const hasStarted = Boolean(chat && chat.messages?.length > 0);

  const handleSend = async (e, quickText) => {
    e?.preventDefault();
    const messageText = (quickText ?? input).trim();
    if (!messageText) return;

    if (!hasStarted && !user && !guestName.trim()) {
      showToast('Please enter your name to start live chat', 'error');
      return;
    }

    setSending(true);
    try {
      const res = await api.post(`/chat/session/${sessionId}/message`, {
        text: messageText,
        customerName: user?.name || guestName.trim(),
        customerEmail: user?.email || '',
        customerPhone: user?.phone || guestPhone.trim(),
        subject,
      });
      setChat(res.data.chat);
      setUnread(0);
      setInput('');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to send message', 'error');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {/* Chat Window */}
      {open && (
        <div className="mb-3 w-[350px] sm:w-[385px] max-w-[calc(100vw-2.5rem)] h-[520px] max-h-[calc(100vh-7rem)] rounded-[24px] overflow-hidden bg-white dark:bg-[#0B111C] border border-slate-200/80 dark:border-white/10 shadow-[0_24px_64px_-16px_rgba(2,6,23,0.4)] flex flex-col animate-fade-in-up">
          {/* Header */}
          <div className="px-5 py-4 bg-[#080D16] text-white flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="relative w-9 h-9 rounded-xl bg-white/10 border border-white/10 flex items-center justify-center overflow-hidden">
                <img
                  src="/logo-business-story-bd.png"
                  alt="Support"
                  className="w-full h-full object-cover scale-110"
                />
                <span className="absolute bottom-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400 ring-2 ring-[#080D16]" />
              </div>
              <div className="leading-tight">
                <div className="text-[13px] font-bold">Business Story BD Support</div>
                <div className="text-[11px] text-emerald-400 font-medium">
                  Live chat with Admin
                </div>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 text-slate-300 hover:text-white transition cursor-pointer"
              aria-label="Minimize chat"
            >
              <Minimize2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages / Welcome Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#f7f8fa] dark:bg-[#05080e]">
            {!hasStarted ? (
              <div className="space-y-4">
                <div className="surface-card rounded-2xl p-4 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#E8502A]">
                    <Sparkles className="w-3.5 h-3.5" /> Welcome to Live Support
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    Need help choosing a laptop, checking stock, or building a PC? Message our admin team directly!
                  </p>
                </div>

                {!user && (
                  <div className="space-y-2.5">
                    <input
                      type="text"
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="Your Name *"
                      className="w-full h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B111C] text-xs outline-none focus:border-[#E8502A]"
                    />
                    <input
                      type="text"
                      value={guestPhone}
                      onChange={(e) => setGuestPhone(e.target.value)}
                      placeholder="Phone Number (Optional)"
                      className="w-full h-9 px-3.5 rounded-xl border border-slate-200 dark:border-white/10 bg-white dark:bg-[#0B111C] text-xs outline-none focus:border-[#E8502A]"
                    />
                  </div>
                )}

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Topic</div>
                  <div className="flex flex-wrap gap-1.5">
                    {TOPICS.map((t) => (
                      <button
                        type="button"
                        key={t}
                        onClick={() => setSubject(t)}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition cursor-pointer ${
                          subject === t
                            ? 'bg-[#0B1220] text-white dark:bg-white dark:text-[#0B1220]'
                            : 'bg-white dark:bg-white/5 border border-slate-200 dark:border-white/10 text-slate-600 dark:text-slate-300'
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">Quick questions</div>
                  <div className="flex flex-wrap gap-1.5">
                    {[
                      'Is this product in stock?',
                      'Need a custom PC build suggestion',
                      'What is the delivery time in Dhaka?',
                    ].map((q) => (
                      <button
                        type="button"
                        key={q}
                        onClick={(e) => handleSend(e, q)}
                        className="px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B111C] border border-slate-200 dark:border-white/10 hover:border-[#E8502A] text-[11px] font-medium text-slate-700 dark:text-slate-200 text-left transition cursor-pointer"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <div className="text-center">
                  <span className="inline-block px-2.5 py-0.5 rounded-full bg-slate-200/70 dark:bg-white/[0.06] text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    {chat.subject} · {chat.status === 'resolved' ? 'Resolved' : 'Active'}
                  </span>
                </div>
                {chat.messages.map((m, idx) => {
                  const isUser = m.sender === 'user';
                  return (
                    <div
                      key={m._id || idx}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                        {isUser ? 'You' : m.senderName}
                      </span>
                      <div
                        className={`max-w-[82%] px-3.5 py-2.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                          isUser
                            ? 'bg-[#0B1220] dark:bg-[#E8502A] text-white rounded-br-md'
                            : 'bg-white dark:bg-[#0B111C] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-white/10 rounded-bl-md'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[9.5px] text-slate-400 mt-0.5 px-1 flex items-center gap-1">
                        {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        {isUser && m.read && <CheckCheck className="w-3 h-3 text-emerald-500" />}
                      </span>
                    </div>
                  );
                })}
                <div ref={bottomRef} />
              </>
            )}
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSend}
            className="p-3 bg-white dark:bg-[#0B111C] border-t border-slate-200/70 dark:border-white/[0.08] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Write a message..."
              className="flex-1 h-10 px-4 rounded-full bg-slate-100 dark:bg-white/[0.06] text-xs outline-none focus:ring-2 focus:ring-[#E8502A]/40 transition"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              className="w-10 h-10 rounded-full bg-[#E8502A] hover:bg-[#d3421f] disabled:opacity-40 text-white flex items-center justify-center transition cursor-pointer shrink-0"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Launcher Pill */}
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative h-12 px-4 rounded-full bg-[#080D16] hover:bg-[#E8502A] dark:bg-white dark:text-[#080D16] dark:hover:bg-[#E8502A] dark:hover:text-white text-white shadow-[0_12px_32px_-8px_rgba(2,6,23,0.45)] ring-1 ring-white/15 flex items-center gap-2 text-xs font-semibold transition-all duration-200 cursor-pointer"
        aria-label="Live Support Chat"
      >
        {open ? <X className="w-4 h-4" /> : <MessageSquare className="w-4 h-4" />}
        <span>{open ? 'Close' : 'Live Support'}</span>
        {!open && unread > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8502A] text-white text-[10px] font-bold flex items-center justify-center">
            {unread}
          </span>
        )}
      </button>
    </div>
  );
}
