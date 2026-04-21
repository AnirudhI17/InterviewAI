import Badge from './ui/Badge';
import { ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';
import { useState } from 'react';

const difficultyColor = {
  easy: 'green',
  medium: 'yellow',
  hard: 'red',
};

export default function QuestionCard({ question, index }) {
  const [showAnswer, setShowAnswer] = useState(false);

  if (!question) return null;

  return (
    <div className="glass p-5 space-y-3 animate-slide-up">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-2 flex-wrap">
          {index !== undefined && (
            <span className="text-xs text-gray-500 font-mono">Q{index + 1}</span>
          )}
          <Badge color={difficultyColor[question.difficulty] || 'gray'}>
            {question.difficulty}
          </Badge>
          <Badge color="purple">{question.topic}</Badge>
          {question.type && (
            <Badge color="blue">{question.type}</Badge>
          )}
        </div>
      </div>

      {/* Question */}
      <p className="text-gray-100 font-medium leading-relaxed">
        {question.question}
      </p>

      {/* Key Points */}
      {question.keyPoints && question.keyPoints.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {question.keyPoints.map((point, i) => (
            <span
              key={i}
              className="inline-flex items-center gap-1 text-xs text-gray-500 bg-surface-200/50 px-2 py-1 rounded-md"
            >
              <CheckCircle2 size={10} />
              {point}
            </span>
          ))}
        </div>
      )}

      {/* Expandable ideal answer */}
      <button
        onClick={() => setShowAnswer(!showAnswer)}
        className="flex items-center gap-1 text-sm text-accent-light hover:text-accent transition-colors"
      >
        {showAnswer ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
        {showAnswer ? 'Hide' : 'Show'} Ideal Answer
      </button>

      {showAnswer && (
        <div className="mt-2 p-4 bg-surface-200/40 rounded-xl border border-white/[0.04] animate-fade-in">
          <p className="text-sm text-gray-300 leading-relaxed whitespace-pre-wrap">
            {question.idealAnswer}
          </p>
          {question.evaluationCriteria && (
            <div className="mt-3 pt-3 border-t border-white/[0.06]">
              <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                Evaluation Criteria
              </span>
              <ul className="mt-2 space-y-1">
                {question.evaluationCriteria.map((c, i) => (
                  <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                    <span className="text-accent mt-0.5">•</span>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
