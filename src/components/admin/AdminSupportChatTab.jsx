import { useEffect, useState, useRef, useCallback } from 'react';
import {
  MessageSquare,
  Send,
  CheckCircle2,
  RotateCcw,
  Trash2,
  Phone,
  Mail,
  Search,
} from 'lucide-react';
import api from '../../api/client';
import { useApp } from '../../context/AppContext';

const QUICK_REPLIES = [
  'Hello! How can I help you today?',
  'Yes, this product is currently in stock with official warranty.',
  'Inside Dhaka same-day delivery (৳60), outside Dhaka 24–48h (৳120).',
  'Please share your Order ID so I can check the live status for you.',
];

export default function AdminSupportChatTab({ onUnreadChange }) {
  const { showToast, t } = useApp();
  const [conversations, setConversations] = useState([]);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [activeId, setActiveId] = useState(null);
  const [activeChat, setActiveChat] = useState(null);
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const query = statusFilter === 'all' ? '' : `?status=${statusFilter}`;
      const res = await api.get(`/chat/admin/conversations${query}`);
      setConversations(res.data.conversations || []);
      if (onUnreadChange) onUnreadChange(res.data.totalUnread || 0);
    } catch {
      // ignore transient poll error
    }
  }, [statusFilter, onUnreadChange]);

  const loadActiveChat = useCallback(async (id) => {
    if (!id) return;
    try {
      const res = await api.get(`/chat/admin/conversations/${id}`);
      setActiveChat(res.data.chat);
    } catch {
      setActiveChat(null);
    }
  }, []);

  useEffect(() => {
    loadConversations();
    const timer = setInterval(() => {
      loadConversations();
      if (activeId) loadActiveChat(activeId);
    }, 3000);
    return () => clearInterval(timer);
  }, [loadConversations, loadActiveChat, activeId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeChat?.messages?.length]);

  const handleSelect = async (conv) => {
    setActiveId(conv._id);
    await loadActiveChat(conv._id);
    loadConversations();
  };

  const handleReply = async (e, presetText) => {
    e?.preventDefault();
    const text = (presetText ?? reply).trim();
    if (!activeId || !text) return;
    setSending(true);
    try {
      const res = await api.post(`/chat/admin/conversations/${activeId}/reply`, { text });
      setActiveChat(res.data.chat);
      setReply('');
      loadConversations();
    } catch {
      showToast('Failed to send reply', 'error');
    } finally {
      setSending(false);
    }
  };

  const handleToggleStatus = async () => {
    if (!activeChat) return;
    const nextStatus = activeChat.status === 'open' ? 'resolved' : 'open';
    try {
      const res = await api.put(`/chat/admin/conversations/${activeChat._id}/status`, {
        status: nextStatus,
      });
      setActiveChat(res.data.chat);
      showToast(`Chat marked as ${nextStatus}`);
      loadConversations();
    } catch {
      showToast('Failed to update status', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this conversation permanently?')) return;
    try {
      await api.delete(`/chat/admin/conversations/${id}`);
      if (activeId === id) {
        setActiveId(null);
        setActiveChat(null);
      }
      showToast('Conversation deleted');
      loadConversations();
    } catch {
      showToast('Failed to delete conversation', 'error');
    }
  };

  const filtered = conversations.filter((c) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      (c.customerName || '').toLowerCase().includes(q) ||
      (c.customerPhone || '').toLowerCase().includes(q) ||
      (c.customerEmail || '').toLowerCase().includes(q) ||
      (c.subject || '').toLowerCase().includes(q) ||
      (c.lastMessageText || '').toLowerCase().includes(q)
    );
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 h-[640px]">
      {/* Left Conversation List */}
      <div className="lg:col-span-4 surface-card rounded-3xl flex flex-col overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-white/[0.07] space-y-3">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('Search customer or message...')}
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-100 dark:bg-white/[0.05] text-xs outline-none focus:ring-2 focus:ring-[#E8502A]/40"
            />
          </div>
          <div className="flex gap-1.5">
            {['all', 'open', 'resolved'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`flex-1 py-1.5 rounded-lg text-[11px] font-semibold capitalize transition cursor-pointer ${
                  statusFilter === st
                    ? 'bg-[#0B1220] text-white dark:bg-white dark:text-[#0B1220]'
                    : 'bg-slate-100 dark:bg-white/5 text-slate-500 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-white/[0.05]">
          {filtered.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <MessageSquare className="w-7 h-7 text-slate-300 mx-auto" />
              <p className="text-xs font-semibold text-slate-500">{t('No support chats yet')}</p>
              <p className="text-[11px] text-slate-400">
                When a user messages from the Live Support widget, it appears here instantly.
              </p>
            </div>
          ) : (
            filtered.map((conv) => {
              const isSelected = conv._id === activeId;
              return (
                <button
                  key={conv._id}
                  onClick={() => handleSelect(conv)}
                  className={`w-full p-4 text-left transition cursor-pointer ${
                    isSelected
                      ? 'bg-orange-50/70 dark:bg-[#E8502A]/10'
                      : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white truncate">
                          {conv.customerName}
                        </span>
                        {conv.unreadForAdmin > 0 && (
                          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#E8502A] text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                            {conv.unreadForAdmin}
                          </span>
                        )}
                      </div>
                      <div className="text-[10.5px] text-slate-400 mt-0.5 truncate">
                        {conv.subject} · {conv.status === 'resolved' ? 'Resolved' : 'Open'}
                      </div>
                    </div>
                    <span className="text-[10px] text-slate-400 shrink-0">
                      {new Date(conv.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-[11.5px] text-slate-500 dark:text-slate-400 truncate mt-1.5">
                    {conv.lastMessageText}
                  </p>
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Right Active Thread */}
      <div className="lg:col-span-8 surface-card rounded-3xl flex flex-col overflow-hidden">
        {!activeChat ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center">
              <MessageSquare className="w-5 h-5 text-slate-400" />
            </div>
            <h3 className="font-bold text-sm text-slate-900 dark:text-white">{t('Select a conversation')}</h3>
            <p className="text-xs text-slate-500 max-w-xs">
              Pick any customer chat on the left to reply in real time.
            </p>
          </div>
        ) : (
          <>
            {/* Thread Header */}
            <div className="px-5 py-4 border-b border-slate-100 dark:border-white/[0.07] flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-bold text-sm text-slate-900 dark:text-white">
                    {activeChat.customerName}
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      activeChat.status === 'resolved'
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                    }`}
                  >
                    {activeChat.status}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-[11px] text-slate-400 mt-0.5">
                  <span>{activeChat.subject}</span>
                  {activeChat.customerPhone && (
                    <span className="inline-flex items-center gap-1">
                      <Phone className="w-3 h-3" /> {activeChat.customerPhone}
                    </span>
                  )}
                  {activeChat.customerEmail && (
                    <span className="inline-flex items-center gap-1">
                      <Mail className="w-3 h-3" /> {activeChat.customerEmail}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleStatus}
                  className="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-white/5 hover:bg-emerald-500 hover:text-white text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
                >
                  {activeChat.status === 'open' ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" /> Mark Resolved
                    </>
                  ) : (
                    <>
                      <RotateCcw className="w-3.5 h-3.5" /> Reopen
                    </>
                  )}
                </button>
                <button
                  onClick={() => handleDelete(activeChat._id)}
                  className="p-2 rounded-xl text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                  title={t('Delete conversation')}
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-5 space-y-3 bg-[#f7f8fa] dark:bg-[#05080e]">
              {activeChat.messages.map((m, idx) => {
                const isAdmin = m.sender === 'admin';
                return (
                  <div
                    key={m._id || idx}
                    className={`flex flex-col ${isAdmin ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-slate-400 mb-0.5 px-1">
                      {isAdmin ? `Admin (${m.senderName})` : m.senderName}
                    </span>
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                        isAdmin
                          ? 'bg-[#E8502A] text-white rounded-br-md'
                          : 'bg-white dark:bg-[#0B111C] text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-white/10 rounded-bl-md'
                      }`}
                    >
                      {m.text}
                    </div>
                    <span className="text-[9.5px] text-slate-400 mt-0.5 px-1">
                      {new Date(m.createdAt).toLocaleString([], {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                );
              })}
              <div ref={bottomRef} />
            </div>

            {/* Canned Quick Replies */}
            <div className="px-4 pt-3 bg-white dark:bg-[#0B111C] border-t border-slate-100 dark:border-white/[0.06] flex gap-1.5 overflow-x-auto pb-2">
              {QUICK_REPLIES.map((qr) => (
                <button
                  type="button"
                  key={qr}
                  onClick={(e) => handleReply(e, qr)}
                  className="shrink-0 px-2.5 py-1 rounded-full bg-slate-100 dark:bg-white/[0.06] hover:bg-[#E8502A] hover:text-white text-[10.5px] font-medium transition cursor-pointer"
                >
                  {qr}
                </button>
              ))}
            </div>

            {/* Reply Box */}
            <form
              onSubmit={handleReply}
              className="p-4 pt-2 bg-white dark:bg-[#0B111C] flex items-center gap-2.5"
            >
              <input
                type="text"
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                placeholder={t('Type your reply to the customer...')}
                className="flex-1 h-10 px-4 rounded-full bg-slate-100 dark:bg-white/[0.06] text-xs outline-none focus:ring-2 focus:ring-[#E8502A]/40"
              />
              <button
                type="submit"
                disabled={sending || !reply.trim()}
                className="h-10 px-5 rounded-full bg-[#0B1220] hover:bg-[#E8502A] dark:bg-[#E8502A] dark:hover:bg-[#d3421f] disabled:opacity-40 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition"
              >
                <Send className="w-3.5 h-3.5" /> Reply
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
