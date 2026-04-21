import { useState } from 'react';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import QuestionCard from '../components/QuestionCard';
import AnswerBox from '../components/AnswerBox';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { generateQuestions, evaluateAnswer, reverseInterview } from '../api/client';
import { Sparkles, MessageSquare, CheckCircle, HelpCircle, ArrowRight, Lightbulb, AlertTriangle } from 'lucide-react';

const topics = ['Mixed', 'DSA', 'OS', 'CN', 'DBMS', 'System Design', 'Behavioral', 'OOP'];
const difficulties = ['easy', 'medium', 'hard'];

export default function Practice() {
  const { profile, evaluation, questions, setQuestions, loading, setLoading } = useAppStore();

  const [mode, setMode] = useState('practice'); // 'practice' | 'reverse'
  const [selectedTopic, setSelectedTopic] = useState('Mixed');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [activeQuestionIdx, setActiveQuestionIdx] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [showIdealAnswer, setShowIdealAnswer] = useState(false);
  
  // Reverse interview mode state
  const [userQuestion, setUserQuestion] = useState('');
  const [reverseGuide, setReverseGuide] = useState(null);

  const handleGenerateQuestions = async () => {
    setLoading('questions', true);
    setFeedback(null);
    setActiveQuestionIdx(null);
    try {
      const result = await generateQuestions({
        topic: selectedTopic,
        domain: profile.role,
        difficulty: selectedDifficulty,
        type: 'mixed',
        count: 5,
        role: profile.role,
        experience: profile.experience,
        tier: profile.tier,
        weaknesses: evaluation.weaknesses || [],
      });
      setQuestions(result.questions || []);
    } catch (err) {
      console.error('Question generation failed:', err);
      alert('Failed to generate questions. Make sure the backend is running.');
    } finally {
      setLoading('questions', false);
    }
  };

  const handleSubmitAnswer = async (answer) => {
    if (activeQuestionIdx === null) return;
    const question = questions[activeQuestionIdx];
    setLoading('answer', true);
    setFeedback(null);
    try {
      const result = await evaluateAnswer({
        question: question.question,
        userAnswer: answer,
        idealAnswer: question.idealAnswer || '',
        topic: question.topic,
        difficulty: question.difficulty,
        criteria: question.evaluationCriteria || [],
      });
      setFeedback(result);
    } catch (err) {
      console.error('Answer evaluation failed:', err);
      alert('Failed to evaluate answer.');
    } finally {
      setLoading('answer', false);
    }
  };

  const handleReverseInterview = async () => {
    if (!userQuestion.trim()) return;
    setLoading('reverse', true);
    setReverseGuide(null);
    try {
      const result = await reverseInterview({
        userQuestion: userQuestion.trim(),
        topic: selectedTopic,
        role: profile.role,
        tier: profile.tier,
        context: '',
      });
      setReverseGuide(result);
    } catch (err) {
      console.error('Reverse interview failed:', err);
      alert('Failed to get guidance. Please try again.');
    } finally {
      setLoading('reverse', false);
    }
  };

  return (
    <PageWrapper title="Q&A Practice" subtitle="Generate questions, practice answers, get AI feedback">
      {/* Mode Toggle */}
      <div className="flex justify-center mb-6">
        <div className="inline-flex bg-surface-200/50 rounded-xl p-1">
          <button
            onClick={() => { setMode('practice'); setReverseGuide(null); }}
            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
              ${mode === 'practice'
                ? 'bg-surface-50 text-gray-100 shadow-sm'
                : 'text-gray-500 hover:text-gray-300'
              }`}
          >
            <MessageSquare size={16} />
            Practice Mode
          </button>
          <button
            onClick={() => { setMode('reverse'); setFeedback(null); setActiveQuestionIdx(null); }}
            className={`px-6 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-2
              ${mode === 'reverse'
                ? 'bg-surface-50 text-gray-100 shadow-sm'
                : 'text-gray-500 hover:text-gray-300'
              }`}
          >
            <HelpCircle size={16} />
            Reverse Interview
          </button>
        </div>
      </div>

      {mode === 'reverse' ? (
        /* Reverse Interview Mode */
        <div className="max-w-3xl mx-auto space-y-6">
          <Card>
            <div className="flex items-start gap-3 mb-4">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-violet to-purple-500 flex items-center justify-center flex-shrink-0">
                <HelpCircle size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-100 mb-1">Reverse Interview Mode</h3>
                <p className="text-sm text-gray-500">
                  Ask the AI how to answer any interview question. Get detailed guidance, sample answers, and pro tips.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Select Topic</label>
                <div className="flex flex-wrap gap-2">
                  {topics.map((t) => (
                    <button
                      key={t}
                      onClick={() => setSelectedTopic(t)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                        ${selectedTopic === t
                          ? 'bg-accent/10 text-accent-light border-accent/30'
                          : 'bg-surface-200/30 text-gray-400 border-white/[0.06] hover:border-white/[0.1]'
                        }`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Your Question</label>
                <textarea
                  value={userQuestion}
                  onChange={(e) => setUserQuestion(e.target.value)}
                  placeholder="e.g., How do I explain my gap in employment? or What's the best way to answer 'Tell me about yourself'?"
                  className="w-full min-h-[100px] px-4 py-3 bg-surface-200/50 border border-white/[0.06] rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-accent/30 resize-none"
                />
              </div>

              <Button
                onClick={handleReverseInterview}
                loading={loading.reverse}
                disabled={!userQuestion.trim()}
                className="w-full"
              >
                <Sparkles size={16} />
                Get AI Guidance
              </Button>
            </div>
          </Card>

          {/* AI Guidance */}
          {loading.reverse && (
            <LoadingSpinner 
              messages={[
                "🤔 Analyzing your question...",
                "📖 Researching best practices...",
                "💡 Preparing expert guidance...",
                "✨ Crafting your answer strategy..."
              ]}
            />
          )}

          {reverseGuide && (
            <div className="space-y-4 animate-slide-up">
              {/* Question Analysis */}
              <Card>
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb size={18} className="text-warning" />
                  <h3 className="text-sm font-semibold text-gray-200">What the Interviewer is Looking For</h3>
                </div>
                <p className="text-sm text-gray-300 leading-relaxed">{reverseGuide.questionAnalysis}</p>
              </Card>

              {/* Ideal Approach */}
              {reverseGuide.idealApproach?.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-gray-200 mb-3">Step-by-Step Approach</h3>
                  <ol className="space-y-2">
                    {reverseGuide.idealApproach.map((step, i) => (
                      <li key={i} className="flex items-start gap-3">
                        <span className="flex-shrink-0 w-6 h-6 rounded-full bg-accent/10 text-accent-light text-xs font-semibold flex items-center justify-center">
                          {i + 1}
                        </span>
                        <span className="text-sm text-gray-300 leading-relaxed">{step}</span>
                      </li>
                    ))}
                  </ol>
                </Card>
              )}

              {/* Sample Answer */}
              {reverseGuide.sampleAnswer && (
                <Card className="bg-success/5 border-success/20">
                  <div className="flex items-center gap-2 mb-3">
                    <CheckCircle size={18} className="text-success" />
                    <h3 className="text-sm font-semibold text-gray-200">Sample Answer</h3>
                  </div>
                  <p className="text-sm text-gray-300 leading-relaxed italic">"{reverseGuide.sampleAnswer}"</p>
                </Card>
              )}

              {/* Key Points */}
              {reverseGuide.keyPoints?.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-gray-200 mb-3">Key Points to Cover</h3>
                  <ul className="space-y-2">
                    {reverseGuide.keyPoints.map((point, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <CheckCircle size={14} className="text-accent-light mt-0.5 flex-shrink-0" />
                        {point}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Common Mistakes */}
              {reverseGuide.commonMistakes?.length > 0 && (
                <Card className="bg-danger/5 border-danger/20">
                  <div className="flex items-center gap-2 mb-3">
                    <AlertTriangle size={18} className="text-danger" />
                    <h3 className="text-sm font-semibold text-gray-200">Common Mistakes to Avoid</h3>
                  </div>
                  <ul className="space-y-2">
                    {reverseGuide.commonMistakes.map((mistake, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <span className="text-danger mt-0.5">✗</span>
                        {mistake}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Pro Tips */}
              {reverseGuide.tips?.length > 0 && (
                <Card className="bg-violet/5 border-violet/20">
                  <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={18} className="text-violet" />
                    <h3 className="text-sm font-semibold text-gray-200">Pro Tips</h3>
                  </div>
                  <ul className="space-y-2">
                    {reverseGuide.tips.map((tip, i) => (
                      <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                        <ArrowRight size={14} className="text-violet mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              {/* Related Questions */}
              {reverseGuide.relatedQuestions?.length > 0 && (
                <Card>
                  <h3 className="text-sm font-semibold text-gray-200 mb-3">Related Questions You Might Face</h3>
                  <ul className="space-y-2">
                    {reverseGuide.relatedQuestions.map((q, i) => (
                      <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                        <span className="text-accent-light mt-0.5">•</span>
                        {q}
                      </li>
                    ))}
                  </ul>
                </Card>
              )}

              <Button
                onClick={() => { setUserQuestion(''); setReverseGuide(null); }}
                variant="secondary"
                className="w-full"
              >
                Ask Another Question
              </Button>
            </div>
          )}

          {!loading.reverse && !reverseGuide && (
            <Card className="flex flex-col items-center justify-center min-h-[200px] text-center">
              <HelpCircle size={48} className="text-gray-700 mb-4" />
              <h3 className="text-gray-400 font-medium">Ask Any Interview Question</h3>
              <p className="text-sm text-gray-600 mt-1">Get expert guidance on how to answer it effectively</p>
            </Card>
          )}
        </div>
      ) : (
        /* Practice Mode - Existing Code */
        <>
      {/* Controls */}
      <Card className="mb-6">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Topic</label>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => (
                <button
                  key={t}
                  onClick={() => setSelectedTopic(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all
                    ${selectedTopic === t
                      ? 'bg-accent/10 text-accent-light border-accent/30'
                      : 'bg-surface-200/30 text-gray-400 border-white/[0.06] hover:border-white/[0.1]'
                    }`}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-500 mb-2">Difficulty</label>
            <div className="flex gap-2">
              {difficulties.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDifficulty(d)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all capitalize
                    ${selectedDifficulty === d
                      ? 'bg-accent/10 text-accent-light border-accent/30'
                      : 'bg-surface-200/30 text-gray-400 border-white/[0.06] hover:border-white/[0.1]'
                    }`}
                >
                  {d}
                </button>
              ))}
            </div>
          </div>
          <Button onClick={handleGenerateQuestions} loading={loading.questions}>
            <Sparkles size={16} />
            Generate Questions
          </Button>
        </div>
      </Card>

      {/* Loading */}
      {loading.questions && (
        <LoadingSpinner 
          messages={[
            "🤖 AI is analyzing your profile...",
            "📚 Selecting relevant topics...",
            "✨ Crafting personalized questions...",
            "🎯 Almost ready!"
          ]}
        />
      )}

      {/* Questions Grid */}
      {!loading.questions && questions.length > 0 && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Question List */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-gray-400 mb-2">
              {questions.length} Questions Generated
            </h3>
            {questions.map((q, i) => (
              <div
                key={i}
                onClick={() => { 
                  setActiveQuestionIdx(i); 
                  setFeedback(null); 
                  setShowIdealAnswer(false);
                }}
                className={`cursor-pointer transition-all duration-200 rounded-2xl
                  ${activeQuestionIdx === i ? 'ring-1 ring-accent/30' : ''}`}
              >
                <QuestionCard question={q} index={i} />
              </div>
            ))}
          </div>

          {/* Answer + Feedback Panel */}
          <div className="space-y-4">
            {activeQuestionIdx !== null ? (
              <>
                {/* Question Details Card */}
                <Card>
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <MessageSquare size={16} className="text-accent-light" />
                      <h3 className="text-sm font-semibold text-gray-200">
                        Question {activeQuestionIdx + 1}
                      </h3>
                    </div>
                    <div className="flex gap-2">
                      <Badge color={questions[activeQuestionIdx].difficulty === 'easy' ? 'green' : questions[activeQuestionIdx].difficulty === 'hard' ? 'red' : 'yellow'}>
                        {questions[activeQuestionIdx].difficulty}
                      </Badge>
                      <Badge color="blue">{questions[activeQuestionIdx].topic}</Badge>
                    </div>
                  </div>
                  <p className="text-sm text-gray-300 mb-4 leading-relaxed">
                    {questions[activeQuestionIdx].question}
                  </p>

                  {/* Evaluation Criteria */}
                  {questions[activeQuestionIdx].evaluationCriteria?.length > 0 && (
                    <div className="mb-4 p-3 bg-surface-200/30 rounded-lg border border-white/[0.06]">
                      <h4 className="text-xs font-semibold text-gray-400 mb-2 uppercase tracking-wider">
                        Evaluation Criteria
                      </h4>
                      <ul className="space-y-1">
                        {questions[activeQuestionIdx].evaluationCriteria.map((criteria, i) => (
                          <li key={i} className="text-xs text-gray-400 flex items-start gap-2">
                            <span className="text-accent-light mt-0.5">•</span>
                            <span>{criteria}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Key Points */}
                  {questions[activeQuestionIdx].keyPoints?.length > 0 && (
                    <div className="mb-4 p-3 bg-violet/5 rounded-lg border border-violet/20">
                      <h4 className="text-xs font-semibold text-violet mb-2 uppercase tracking-wider">
                        Key Points to Cover
                      </h4>
                      <ul className="space-y-1">
                        {questions[activeQuestionIdx].keyPoints.map((point, i) => (
                          <li key={i} className="text-xs text-gray-300 flex items-start gap-2">
                            <CheckCircle size={12} className="text-violet mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Ideal Answer Toggle */}
                  {questions[activeQuestionIdx].idealAnswer && (
                    <div>
                      <button
                        onClick={() => setShowIdealAnswer(!showIdealAnswer)}
                        className="text-xs font-medium text-accent-light hover:text-accent transition-colors mb-2"
                      >
                        {showIdealAnswer ? '▼ Hide' : '▶ Show'} Ideal Answer
                      </button>
                      {showIdealAnswer && (
                        <div className="p-3 bg-success/5 rounded-lg border border-success/20 animate-fade-in">
                          <p className="text-xs text-gray-300 leading-relaxed">
                            {questions[activeQuestionIdx].idealAnswer}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Card>

                {/* Answer Input */}
                <Card>
                  <div className="flex items-center gap-2 mb-3">
                    <MessageSquare size={16} className="text-accent-light" />
                    <h3 className="text-sm font-semibold text-gray-200">
                      Your Answer
                    </h3>
                  </div>
                  <AnswerBox
                    onSubmit={handleSubmitAnswer}
                    loading={loading.answer}
                    placeholder="Type your answer here..."
                  />
                </Card>

                {/* Feedback */}
                {feedback && (
                  <Card className="animate-slide-up">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-sm font-semibold text-gray-200">AI Feedback</h3>
                      <Badge
                        color={feedback.score >= 7 ? 'green' : feedback.score >= 4 ? 'yellow' : 'red'}
                      >
                        {feedback.score}/10
                      </Badge>
                    </div>

                    <p className="text-sm text-gray-300 leading-relaxed mb-4">{feedback.feedback}</p>

                    {feedback.strengths?.length > 0 && (
                      <div className="mb-3">
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Strengths</span>
                        <ul className="mt-1 space-y-1">
                          {feedback.strengths.map((s, i) => (
                            <li key={i} className="text-xs text-success flex items-start gap-1.5">
                              <CheckCircle size={12} className="mt-0.5" /> {s}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.corrections?.length > 0 && (
                      <div className="mb-3">
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Corrections</span>
                        <ul className="mt-1 space-y-1">
                          {feedback.corrections.map((c, i) => (
                            <li key={i} className="text-xs text-warning flex items-start gap-1.5">
                              <span className="mt-0.5">→</span> {c}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {feedback.missingPoints?.length > 0 && (
                      <div>
                        <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">Missing Points</span>
                        <ul className="mt-1 space-y-1">
                          {feedback.missingPoints.map((m, i) => (
                            <li key={i} className="text-xs text-gray-400 flex items-start gap-1.5">
                              <span className="mt-0.5 text-red-400">✗</span> {m}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </Card>
                )}
              </>
            ) : (
              <Card className="flex flex-col items-center justify-center min-h-[300px] text-center">
                <MessageSquare size={40} className="text-gray-700 mb-3" />
                <p className="text-sm text-gray-500">Select a question to start practicing</p>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading.questions && questions.length === 0 && (
        <Card className="flex flex-col items-center justify-center min-h-[300px] text-center">
          <Sparkles size={48} className="text-gray-700 mb-4" />
          <h3 className="text-gray-400 font-medium">No Questions Yet</h3>
          <p className="text-sm text-gray-600 mt-1">Select a topic and difficulty, then generate questions.</p>
        </Card>
      )}
        </>
      )}
    </PageWrapper>
  );
}
