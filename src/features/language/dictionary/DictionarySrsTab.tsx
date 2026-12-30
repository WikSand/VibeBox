import { Eye, Sparkles, Volume2 } from 'lucide-react';
import { speakText } from '@/services/tts';
import type { NormalizedLemma } from '@/services/lemmaDb';

interface DictionarySrsTabProps {
  activeSrsCard: NormalizedLemma | null;
  activeSrsIsNew: boolean;
  dueCount: number;
  srsFlipped: boolean;
  onFlip: () => void;
  onRate: (quality: number) => void;
  onSpeak: (text: string) => void;
}

export default function DictionarySrsTab({
  activeSrsCard,
  activeSrsIsNew,
  dueCount,
  srsFlipped,
  onFlip,
  onRate,
  onSpeak,
}: DictionarySrsTabProps) {
  return (
    <div className="srs-stage">
      {!activeSrsCard ? (
        <div className="flash-done-box">
          <Sparkles size={28} className="accent-emerald" />
          <h3>На сегодня все повторения выполнены!</h3>
          <p>Нажмите «+20 в SRS» во вкладке «База лемм», чтобы взять новую порцию слов.</p>
        </div>
      ) : (
        <div className="srs-card-wrap">
          <div className="srs-card">
            <div className="flash-prompt-top">
              <span className={`cefr-pill ${activeSrsCard.level.toLowerCase()}`}>
                {activeSrsCard.level} · #{activeSrsCard.rank}
              </span>
              <span className="flash-counter">
                {activeSrsIsNew ? 'Новое слово' : `Осталось на сегодня: ${dueCount}`}
              </span>
            </div>

            <div className="srs-front">
              <div className="flash-term">{activeSrsCard.lemma}</div>
              {activeSrsCard.ipa && <div className="srs-ipa">{activeSrsCard.ipa}</div>}
              <div className="srs-audio-row">
                <button
                  type="button"
                  className="btn-secondary sm"
                  onClick={() => speakText(activeSrsCard.lemma, { lang: 'en-US', rate: 0.98 })}
                >
                  <Volume2 size={14} /> Произнести
                </button>
                <button
                  type="button"
                  className="btn-ghost-xs"
                  onClick={() => speakText(activeSrsCard.lemma, { lang: 'en-US', rate: 0.68 })}
                >
                  Медленно 0.7×
                </button>
              </div>
            </div>

            {srsFlipped ? (
              <div className="srs-back">
                <div className="srs-translation">{activeSrsCard.translation}</div>
                {activeSrsCard.example && (
                  <div className="srs-example">
                    <button
                      type="button"
                      className="icon-btn-sm"
                      onClick={() => onSpeak(activeSrsCard.example)}
                    >
                      <Volume2 size={13} />
                    </button>
                    <div>
                      <strong>{activeSrsCard.example}</strong>
                      {activeSrsCard.exampleRu && <span>{activeSrsCard.exampleRu}</span>}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <button type="button" className="btn-primary lg" onClick={onFlip}>
                <Eye size={15} /> Показать перевод
              </button>
            )}
          </div>

          {srsFlipped && (
            <div className="srs-rating-grid">
              <button type="button" className="srs-rate again" onClick={() => onRate(0)}>
                <strong>Снова</strong>
                <span>через 10 мин</span>
              </button>
              <button type="button" className="srs-rate hard" onClick={() => onRate(1)}>
                <strong>Сложно</strong>
                <span>через 1 дн.</span>
              </button>
              <button type="button" className="srs-rate good" onClick={() => onRate(2)}>
                <strong>Хорошо</strong>
                <span>+5 XP при закреплении</span>
              </button>
              <button type="button" className="srs-rate easy" onClick={() => onRate(3)}>
                <strong>Легко</strong>
                <span>длинный интервал</span>
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
