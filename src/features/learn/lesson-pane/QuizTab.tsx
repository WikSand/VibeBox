import { useState, useEffect } from 'react';
import { RotateCcw } from 'lucide-react';
import { InlineMd } from '@/shared/RichText';
import type { Lesson } from '@/types';

interface QuizTabProps {
  lesson: Lesson;
  onQuizFinish: (lessonId: string, score: number, total: number) => void;
}

export default function QuizTab({ lesson, onQuizFinish }: QuizTabProps) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  useEffect(() => {
    setAnswers({});
    setQuizSubmitted(false);
  }, [lesson.id]);

  const handleSubmitQuiz = () => {
    if (!lesson.quiz?.length) return;
    let score = 0;
    lesson.quiz.forEach((q, idx) => {
      if (answers[idx] === q.answer) score++;
    });
    setQuizSubmitted(true);
    onQuizFinish(lesson.id, score, lesson.quiz.length);
  };

  return (
    <div className="quiz-body">
      {lesson.quiz?.map((q, qi) => {
        const chosen = answers[qi];
        return (
          <div key={qi} className="quiz-card">
            <div className="quiz-q">
              <span>{qi + 1}.</span> <InlineMd text={q.q} />
            </div>
            <div className="quiz-options">
              {q.options.map((opt, oi) => {
                let cls = 'quiz-opt';
                if (quizSubmitted) {
                  if (oi === q.answer) cls += ' correct';
                  else if (oi === chosen) cls += ' wrong';
                } else if (oi === chosen) {
                  cls += ' selected';
                }
                return (
                  <button
                    key={oi}
                    type="button"
                    className={cls}
                    disabled={quizSubmitted}
                    onClick={() => setAnswers((prev) => ({ ...prev, [qi]: oi }))}
                  >
                    <span className="opt-letter">{String.fromCharCode(65 + oi)}</span>
                    <span>
                      <InlineMd text={opt} />
                    </span>
                  </button>
                );
              })}
            </div>
            {quizSubmitted && (
              <div className={`quiz-exp ${chosen === q.answer ? 'ok' : 'bad'}`}>
                <strong>{chosen === q.answer ? 'Верно. ' : 'Неверно. '}</strong>
                <InlineMd text={q.explanation} />
              </div>
            )}
          </div>
        );
      })}

      <div className="quiz-footer">
        {!quizSubmitted ? (
          <button
            type="button"
            className="btn-primary"
            disabled={Object.keys(answers).length < (lesson.quiz?.length || 0)}
            onClick={handleSubmitQuiz}
          >
            Проверить ответы
          </button>
        ) : (
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setAnswers({});
              setQuizSubmitted(false);
            }}
          >
            <RotateCcw size={14} />
            <span>Пройти заново</span>
          </button>
        )}
      </div>
    </div>
  );
}
