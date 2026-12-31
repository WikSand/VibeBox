import { useState, useRef, useEffect } from 'react';
import {
  BookOpen,
  Code2,
  Lightbulb,
  Loader2,
  Send,
  Settings,
  Sparkles,
  Target,
  Trash2,
  Wifi,
  WifiOff,
  X,
} from 'lucide-react';
import { MarkdownBlock } from '@/shared/RichText';
import {
  buildTutorSystemInstruction,
  callGeminiCloud,
  isCloudAiEnabled,
  runOfflineMentor,
} from '@/services/ai';
import type { AiContext, AiSettings, ServerHealth } from '@/types';
import type { PendingAiPrompt } from '@/stores';

const QUICK_PROMPTS = [
  {
    id: 'review',
    label: 'Проверить код',
    icon: Code2,
    text: 'Проверь мой текущий HTML и CSS код: найди ошибки, замечания по семантике/доступности и объясни, что можно улучшить.',
  },
  {
    id: 'hint',
    label: 'Подсказка',
    icon: Lightbulb,
    text: 'Дай мне небольшую подсказку по текущему заданию, но не показывай всё готовое решение целиком.',
  },
  {
    id: 'explain',
    label: 'Объясни проще',
    icon: BookOpen,
    text: 'Объясни тему текущего урока максимально простыми словами с короткой аналогией из жизни.',
  },
  {
    id: 'task',
    label: 'Мини-задача',
    icon: Target,
    text: 'Придумай дополнительную короткую практическую задачу по теме текущего урока.',
  },
];

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  mode?: 'system' | 'gemini' | 'offline' | 'error';
  meta?: string;
  content: string;
}

interface AiTutorPanelProps {
  aiSettings: AiSettings;
  serverHealth: ServerHealth;
  context: AiContext;
  pendingPrompt: PendingAiPrompt | null;
  onConsumePendingPrompt?: () => void;
  onOpenSettings: () => void;
  onClose: () => void;
  onInsertCode: (lang: string, code: string) => void;
  isDrawer?: boolean;
}

export default function AiTutorPanel({
  aiSettings,
  serverHealth,
  context,
  pendingPrompt,
  onConsumePendingPrompt,
  onOpenSettings,
  onClose,
  onInsertCode,
  isDrawer = false,
}: AiTutorPanelProps) {
  const isCloudReady = isCloudAiEnabled(aiSettings, serverHealth);

  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      mode: 'system',
      content: isCloudReady
        ? `Привет! Я твой ИИ-наставник на базе **Google Gemini** (\`${aiSettings.model}\`). Вижу твой текущий урок, код и проверки. Задай любой вопрос по HTML/CSS или нажми быструю кнопку ниже!`
        : `Привет! Я твой встроенный наставник по **HTML и CSS**.\n\nСейчас активен **локальный офлайн-режим** (проверка ошибок кода, подсказки по уроку и поиск по базе MDN/W3Schools).\n\nДля полноценного облачного ИИ нажми **«Подключить Gemini»** вверху и вставь ключ Google Gemini API.`,
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachContext, setAttachContext] = useState(aiSettings.includeContext !== false);
  const listRef = useRef<HTMLDivElement | null>(null);
  const sendRef = useRef<((textOverride?: string) => Promise<void>) | null>(null);
  const chatSeqRef = useRef(0);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, loading]);

  useEffect(() => {
    if (pendingPrompt?.text && !loading) {
      const txt = pendingPrompt.text;
      onConsumePendingPrompt?.();
      sendRef.current?.(txt);
    }
  }, [pendingPrompt, loading, onConsumePendingPrompt]);

  const sendMessage = async (textOverride?: string) => {
    const text = String(textOverride ?? input).trim();
    if (!text || loading) return;

    const seq = chatSeqRef.current;
    const userMsg: ChatMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!textOverride) setInput('');
    setLoading(true);

    try {
      if (isCloudReady) {
        const sysCtx = attachContext
          ? {
              mode: context.mode,
              courseTitle: context.courseTitle,
              codeLang: context.codeLang,
              lessonTitle: context.lesson?.title,
              lessonGoal: context.lesson?.taskIntro,
              checkResults: context.checkResults,
              html: context.html,
              css: context.css,
              js: context.js,
              code: context.code,
            }
          : null;

        const systemInstruction = buildTutorSystemInstruction(aiSettings.tutorStyle, sysCtx);
        const apiMessages = nextHistory
          .filter((m) => m.id !== 'welcome')
          .slice(-10)
          .map((m) => ({ role: m.role, content: m.content }));

        const res = await callGeminiCloud({
          settings: aiSettings,
          messages: apiMessages,
          systemInstruction,
        });
        if (seq !== chatSeqRef.current) return;

        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            mode: 'gemini',
            meta: `${res.model} · ${((res.latencyMs || 0) / 1000).toFixed(1)}с`,
            content: res.text || 'Модель вернула пустой ответ.',
          },
        ]);
      } else {
        await new Promise((r) => setTimeout(r, 220));
        if (seq !== chatSeqRef.current) return;
        const reply = runOfflineMentor(text, context);
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            mode: 'offline',
            meta: 'Локальный анализатор',
            content: reply,
          },
        ]);
      }
    } catch (err) {
      if (seq !== chatSeqRef.current) return;
      const msg = err instanceof Error ? err.message : 'Неизвестная ошибка';
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          mode: 'error',
          content: `**Ошибка запроса к Gemini API:** ${msg}\n\nПроверьте API-ключ, выбранную модель (в настройках можно нажать **«Загрузить модели»**) или подключение к интернету.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };
  sendRef.current = sendMessage;

  const handleClear = () => {
    chatSeqRef.current += 1;
    setLoading(false);
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        mode: 'system',
        content: isCloudReady
          ? `Чат очищен. Готов помогать с помощью **${aiSettings.model}**!`
          : `Чат очищен. Работает локальный наставник (можно подключить **Google Gemini** в настройках).`,
      },
    ]);
  };

  return (
    <aside className={`ai-panel ${isDrawer ? 'drawer' : ''}`} aria-label="Панель ИИ-наставника">
      <div className="ai-header">
        <div className="ai-title-wrap">
          <div className={`ai-avatar ${isCloudReady ? 'cloud' : ''}`}>
            <Sparkles size={15} />
          </div>
          <div>
            <div className="ai-title">ИИ-наставник</div>
            <button
              type="button"
              className={`ai-status-pill ${isCloudReady ? 'online' : 'offline'}`}
              onClick={onOpenSettings}
              title="Настроить подключение Google Gemini API"
            >
              {isCloudReady ? <Wifi size={10} /> : <WifiOff size={10} />}
              <span>{isCloudReady ? aiSettings.model : 'Офлайн · Подключить Gemini'}</span>
            </button>
          </div>
        </div>
        <div className="ai-header-actions">
          <button type="button" className="icon-btn-sm" onClick={handleClear} title="Очистить чат">
            <Trash2 size={14} />
          </button>
          <button
            type="button"
            className="icon-btn-sm"
            onClick={onOpenSettings}
            title="Настройки Gemini API"
          >
            <Settings size={14} />
          </button>
          <button type="button" className="icon-btn-sm" onClick={onClose} title="Скрыть панель ИИ">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="ai-quick-bar">
        {QUICK_PROMPTS.map((qp) => {
          const Icon = qp.icon;
          return (
            <button
              key={qp.id}
              type="button"
              className="ai-chip"
              disabled={loading}
              onClick={() => sendMessage(qp.text)}
            >
              <Icon size={12} />
              <span>{qp.label}</span>
            </button>
          );
        })}
      </div>

      <div className="ai-messages" ref={listRef}>
        {messages.map((msg) => (
          <div key={msg.id} className={`ai-msg ${msg.role} ${msg.mode || ''}`}>
            <div className="ai-msg-body">
              {msg.role === 'user' ? (
                <p className="md-p">{msg.content}</p>
              ) : (
                <MarkdownBlock text={msg.content} onInsertCode={onInsertCode} />
              )}
            </div>
            {msg.meta && <div className="ai-msg-meta">{msg.meta}</div>}
          </div>
        ))}
        {loading && (
          <div className="ai-msg assistant loading">
            <Loader2 size={15} className="spin" />
            <span>{isCloudReady ? 'Gemini анализирует код…' : 'Проверяю код…'}</span>
          </div>
        )}
      </div>

      <div className="ai-footer">
        <label className="ai-ctx-toggle">
          <input
            type="checkbox"
            checked={attachContext}
            onChange={(e) => setAttachContext(e.target.checked)}
          />
          <span>Передавать мой код и статус проверок</span>
        </label>
        <form
          className="ai-input-row"
          onSubmit={(e) => {
            e.preventDefault();
            sendMessage();
          }}
        >
          <textarea
            rows={2}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
              }
            }}
            placeholder={
              isCloudReady
                ? 'Спросите Gemini о HTML, CSS или ошибке… (Enter)'
                : 'Спросите про тег/свойство или «проверь код»…'
            }
          />
          <button
            type="submit"
            className="ai-send-btn"
            disabled={loading || !input.trim()}
            aria-label="Отправить"
          >
            <Send size={15} />
          </button>
        </form>
      </div>
    </aside>
  );
}
