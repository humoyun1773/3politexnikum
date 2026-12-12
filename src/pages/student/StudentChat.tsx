import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { Avatar, Card, PageHeader } from '@/components/common/UI';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { communicationService, getApiErrorMessage } from '@/services';
import { ChatMessage } from '@/types';
import { formatDateTimeUz, normalizeBool } from '@/utils/format';

export function StudentChat() {
  const { profile } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const toast = useToast();

  const loadMessages = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const data = await communicationService.getChatMessages();
      setMessages(data);
    } catch (err) {
      if (!silent) {
        toast.error('Guruh chatini yuklashda xatolik', getApiErrorMessage(err));
      }
    } finally {
      if (!silent) setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    void loadMessages();
    const timer = setInterval(() => void loadMessages(true), 12000);
    return () => clearInterval(timer);
  }, [loadMessages]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages.length]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    setSending(true);
    try {
      const created = await communicationService.sendChatMessage(trimmed);
      setMessages((prev) => [...prev, created]);
      setText('');
    } catch (err) {
      toast.error('Xabar yuborib bo‘lmadi', getApiErrorMessage(err));
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-4 animate-fade-up">
      <PageHeader
        title={`Guruh chati${profile?.group ? ` • ${profile.group}` : ''}`}
        subtitle="Guruhdoshlar bilan tezkor muloqot (oxirgi 100 ta xabar)"
        icon={<MessageSquare className="h-5 w-5" />}
        actions={
          <button
            onClick={() => void loadMessages()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Yangilash
          </button>
        }
      />

      <Card className="flex h-[68vh] flex-col overflow-hidden p-0">
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {loading ? (
            <div className="flex h-full items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-indigo-500" />
            </div>
          ) : messages.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center text-slate-400">
              <MessageSquare className="h-10 w-10 opacity-40" />
              <p className="mt-2 text-sm">Hozircha xabarlar yo'q. Suhbatni boshlang!</p>
            </div>
          ) : (
            messages.map((msg) => {
              const mine = normalizeBool(msg.is_mine);
              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2.5 ${
                    mine ? 'flex-row-reverse' : 'flex-row'
                  }`}
                >
                  {!mine && <Avatar name={msg.sender_name} size="sm" />}
                  <div
                    className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm shadow-xs ${
                      mine
                        ? 'rounded-br-sm bg-indigo-600 text-white'
                        : 'rounded-bl-sm border border-slate-200 bg-slate-50 text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'
                    }`}
                  >
                    {!mine && (
                      <p className="mb-0.5 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        {msg.sender_name}
                      </p>
                    )}
                    <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                    <p
                      className={`mt-1 text-[10px] ${
                        mine ? 'text-indigo-100' : 'text-slate-400'
                      }`}
                    >
                      {formatDateTimeUz(msg.created_at)}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 border-t border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900"
        >
          <input
            value={text}
            maxLength={2000}
            onChange={(e) => setText(e.target.value)}
            placeholder="Xabar yozing..."
            className="flex-1 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <button
            type="submit"
            disabled={sending || !text.trim()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {sending ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            Yuborish
          </button>
        </form>
      </Card>
    </div>
  );
}
