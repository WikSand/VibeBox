import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  Volume2,
  Languages,
  Sparkles,
  Send,
  RotateCcw,
  Settings,
  Loader2,
  CheckCircle2,
  Wifi,
  WifiOff,
} from 'lucide-react';
import { ENGLISH_DIALOGUE_SCENARIOS } from '../../data/courseEnglishCore';
import { callGeminiCloud, isCloudAiEnabled } from '../../services/ai';
import { speakText } from '../../services/tts';
import { MarkdownBlock } from '../../shared/RichText';

export default function AiDialogueView({ aiSettings, serverHealth, onOpenSettings }) {
  const [scenarioId, setScenarioId] = useState(ENGLISH_DIALOGUE_SCENARIOS[0].id);
  const [level, setLevel] = useState('A2');
  const [messages, setMessages] = useState([]);
  const [offlineStep, setOfflineStep] = useState(0);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [translations, setTranslations] = useState({});
  const [reviews, setReviews] = useState({});
  const scrollRef = useRef(null);

  const isCloud = isCloudAiEnabled(aiSettings, serverHealth);
  const scenario =
    ENGLISH_DIALOGUE_SCENARIOS.find((s) => s.id === scenarioId) || ENGLISH_DIALOGUE_SCENARIOS[0];

  const resetDialogue = (sc) => {
    setMessages([
      {
        id: `init-${Date.now()}`,
        role: 'assistant',
        content: sc.opener,
        ru: sc.openerRu,
      },
    ]);
    setOfflineStep(0);
    setTranslations({});
    setReviews({});
    setInput('');
  };

  useEffect(() => {
    resetDialogue(scenario);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scenario.id]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, loading, reviews]);

  const sendReply = async (overrideText) => {
    const text = String(overrideText ?? input).trim();
    if (!text || loading) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', content: text };
    const history = [...messages, userMsg];
    setMessages(history);
    if (!overrideText) setInput('');
    setLoading(true);

    try {
      if (isCloud) {
        const systemInstruction = `You are a friendly English conversation partner in a roleplay scenario.
Role: ${scenario.partnerRole}.
Student CEFR level: ${level}.
Rules:
- Reply ONLY in natural English suited to level ${level} (2-3 short sentences max).
- Ask one engaging follow-up question to keep the dialogue flowing.
- Do NOT write Russian translations unless explicitly asked.`;

        const apiMessages = history.slice(-10).map((m) => ({
          role: m.role,
          content: m.content,
        }));
        const res = await callGeminiCloud({
          settings: aiSettings,
          messages: apiMessages,
          systemInstruction,
        });
        const replyText = (res.text || '').trim() || "That's interesting! Could you tell me more?";
        setMessages((prev) => [
          ...prev,
          { id: `a-${Date.now()}`, role: 'assistant', content: replyText },
        ]);
      } else {
        await new Promise((r) => setTimeout(r, 240));
        const steps = scenario.offlineSteps || [];
        const step = steps[offlineStep];
        if (step) {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              content: step.reply,
              ru: step.replyRu,
            },
          ]);
          setOfflineStep((s) => s + 1);
        } else {
          setMessages((prev) => [
            ...prev,
            {
              id: `a-${Date.now()}`,
              role: 'assistant',
              content:
                'Great job finishing this offline practice dialogue! You can pick another scenario on the left or connect Gemini for open-ended conversation.',
              ru: 'Отличная работа — вы прошли этот офлайн-сценарий! Выберите другой диалог слева или подключите Gemini для свободного общения.',
            },
          ]);
        }
      }
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'assistant',
          content: `Ошибка запроса к Gemini: ${err.message}`,
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleTranslateMsg = async (msg) => {
    if (translations[msg.id]) {
      setTranslations((prev) => {
        const copy = { ...prev };
        delete copy[msg.id];
        return copy;
      });
      return;
    }
    if (msg.ru) {
      setTranslations((prev) => ({ ...prev, [msg.id]: msg.ru }));
      return;
    }
    if (!isCloud) {
      setTranslations((prev) => ({
        ...prev,
        [msg.id]: 'Для перевода произвольных фраз подключите Gemini в настройках.',
      }));
      return;
    }
    setTranslations((prev) => ({ ...prev, [msg.id]: 'Перевожу…' }));
    try {
      const res = await callGeminiCloud({
        settings: aiSettings,
        systemInstruction: 'Переведи короткую английскую фразу на естественный русский язык. Верни только перевод.',
        messages: [{ role: 'user', content: msg.content }],
      });
      setTranslations((prev) => ({ ...prev, [msg.id]: (res.text || '').trim() }));
    } catch (err) {
      setTranslations((prev) => ({ ...prev, [msg.id]: `Ошибка: ${err.message}` }));
    }
  };

  const handleReviewUserMsg = async (msg) => {
    if (reviews[msg.id]) return;
    if (!isCloud) {
      const words = msg.content.trim().split(/\s+/);
      const tips = [];
      if (!/^[A-Z]/.test(msg.content.trim())) {
        tips.push('Начинайте предложение с заглавной буквы.');
      }
      if (/\bi\b/.test(msg.content)) {
        tips.push('Местоимение **I** («я») в английском всегда пишется с заглавной буквы.');
      }
      if (/\b(he|she|it)\s+(don't|do not)\b/i.test(msg.content)) {
        tips.push('С `he / she / it` используйте `doesn’t`, а не `don’t`.');
      }
      if (/\bcan to\b/i.test(msg.content)) {
        tips.push('После модального глагола `can` частица `to` не ставится.');
      }
      setReviews((prev) => ({
        ...prev,
        [msg.id]:
          tips.length > 0
            ? tips.map((t) => `- ${t}`).join('\n')
            : `Выглядит хорошо (${words.length} слов)! Для глубокого разбора стиля подключите Gemini.`,
      }));
      return;
    }
    setReviews((prev) => ({ ...prev, [msg.id]: 'Анализирую грамматику…' }));
    try {
      const res = await callGeminiCloud({
        settings: aiSettings,
        systemInstruction:
          'Ты преподаватель английского. Коротко на русском проверь фразу ученика: 1) если есть ошибки — укажи и дай исправленный вариант, 2) предложи более естественный вариант носителя. Максимум 4 строки Markdown.',
        messages: [{ role: 'user', content: msg.content }],
      });
      setReviews((prev) => ({ ...prev, [msg.id]: (res.text || '').trim() }));
    } catch (err) {
      setReviews((prev) => ({ ...prev, [msg.id]: `Ошибка: ${err.message}` }));
    }
  };

  const currentHints =
    !isCloud && scenario.offlineSteps?.[offlineStep]?.promptHints
      ? scenario.offlineSteps[offlineStep].promptHints
      : [];

  return (
    <div className="dlg-layout">
      <aside className="dlg-sidebar">
        <div className="drill-list-head">Сценарии диалогов</div>
        <div className="drill-list-scroll">
          {ENGLISH_DIALOGUE_SCENARIOS.map((sc) => (
            <button
              key={sc.id}
              type="button"
              className={`drill-card-btn ${sc.id === scenario.id ? 'active' : ''}`}
              onClick={() => setScenarioId(sc.id)}
            >
              <div className="drill-card-top">
                <span className={`cefr-pill ${sc.level.toLowerCase()}`}>{sc.level}</span>
              </div>
              <strong>{sc.title}</strong>
              <div className="drill-card-meta">
                <span>{sc.partnerRole}</span>
              </div>
            </button>
          ))}
        </div>

        <div className="dlg-mode-card">
          <div className="dlg-mode-row">
            {isCloud ? <Wifi size={13} className="accent-emerald" /> : <WifiOff size={13} />}
            <strong>{isCloud ? `Gemini (${aiSettings.model})` : 'Офлайн-режим'}</strong>
          </div>
          <p>
            {isCloud
              ? 'Живой свободный диалог, перевод и разбор ошибок.'
              : 'Доступны тренировочные сценарии, озвучка и базовый чекер ошибок.'}
          </p>
          {!isCloud && (
            <button type="button" className="btn-secondary sm" onClick={onOpenSettings}>
              <Settings size={12} /> Подключить Gemini
            </button>
          )}
        </div>
      </aside>

      <div className="dlg-main">
        <div className="dlg-head">
          <div>
            <h2>
              <MessageSquare size={17} className="accent-sky" /> {scenario.title}
            </h2>
            <span>{scenario.partnerRole}</span>
          </div>
          <div className="dlg-head-actions">
            <select
              className="dict-select sm"
              value={level}
              onChange={(e) => setLevel(e.target.value)}
              title="Уровень сложности собеседника"
            >
              {['A1', 'A2', 'B1', 'B2'].map((lv) => (
                <option key={lv} value={lv}>
                  Уровень {lv}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="btn-ghost-xs"
              onClick={() => resetDialogue(scenario)}
            >
              <RotateCcw size={13} /> Начать заново
            </button>
          </div>
        </div>

        <div className="dlg-messages" ref={scrollRef}>
          {messages.map((msg) => (
            <div key={msg.id} className={`dlg-msg ${msg.role}`}>
              <div className="dlg-bubble">
                <p>{msg.content}</p>
                {translations[msg.id] && (
                  <div className="dlg-translation">{translations[msg.id]}</div>
                )}
                {reviews[msg.id] && (
                  <div className="dlg-review">
                    <MarkdownBlock text={reviews[msg.id]} />
                  </div>
                )}
              </div>
              {!msg.isError && (
                <div className="dlg-msg-tools">
                  {msg.role === 'assistant' ? (
                    <>
                      <button
                        type="button"
                        className="btn-ghost-xs"
                        onClick={() => speakText(msg.content, { lang: 'en-US', rate: 0.96 })}
                      >
                        <Volume2 size={12} /> Озвучить
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-xs"
                        onClick={() => speakText(msg.content, { lang: 'en-US', rate: 0.7 })}
                      >
                        0.7×
                      </button>
                      <button
                        type="button"
                        className="btn-ghost-xs"
                        onClick={() => handleTranslateMsg(msg)}
                      >
                        <Languages size={12} />{' '}
                        {translations[msg.id] ? 'Скрыть перевод' : 'Перевести'}
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      className="btn-ghost-xs"
                      onClick={() => handleReviewUserMsg(msg)}
                    >
                      {reviews[msg.id] ? <CheckCircle2 size={12} /> : <Sparkles size={12} />}{' '}
                      Разобрать ошибки
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
          {loading && (
            <div className="dlg-msg assistant">
              <div className="dlg-bubble loading">
                <Loader2 size={14} className="spin" /> Печатает ответ…
              </div>
            </div>
          )}
        </div>

        <div className="dlg-composer">
          {currentHints.length > 0 && (
            <div className="dlg-hints">
              <span>Идеи ответа:</span>
              {currentHints.map((h, i) => (
                <button
                  key={i}
                  type="button"
                  className="dlg-hint-chip"
                  onClick={() => setInput(h)}
                >
                  {h}
                </button>
              ))}
            </div>
          )}
          <form
            className="dlg-input-row"
            onSubmit={(e) => {
              e.preventDefault();
              sendReply();
            }}
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Напишите ответ на английском… (Enter)"
              disabled={loading}
              autoFocus
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading || !input.trim()}
            >
              <Send size={14} /> Отправить
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
