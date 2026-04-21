import { useState, useRef, useEffect } from 'react';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import AnswerBox from '../components/AnswerBox';
import ReadinessGauge from '../components/ReadinessGauge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { generateQuestions, evaluateAnswer, getFeedback } from '../api/client';
import { Mic, Play, ArrowRight, Trophy, RotateCcw, CheckCircle, MicOff, Square } from 'lucide-react';

// AI Interviewer Personas
const PERSONAS = [
  {
    id: 'friendly',
    name: 'Alex - The Friendly Mentor',
    avatar: '🤖',
    color: 'from-blue-500 to-cyan-500',
    description: 'Supportive and encouraging, focuses on your growth',
    style: 'Asks questions in a warm, encouraging manner with hints when needed'
  },
  {
    id: 'technical',
    name: 'Dr. Tech - The Technical Expert',
    avatar: '👨‍💻',
    color: 'from-purple-500 to-pink-500',
    description: 'Deep technical knowledge, expects precise answers',
    style: 'Asks detailed technical questions with focus on implementation'
  },
  {
    id: 'behavioral',
    name: 'Sarah - The HR Professional',
    avatar: '👩‍💼',
    color: 'from-green-500 to-emerald-500',
    description: 'Focuses on soft skills and cultural fit',
    style: 'Asks behavioral questions using STAR method'
  },
  {
    id: 'challenging',
    name: 'Max - The Challenger',
    avatar: '🦾',
    color: 'from-red-500 to-orange-500',
    description: 'Tough interviewer who pushes your limits',
    style: 'Asks challenging follow-up questions and edge cases'
  },
  {
    id: 'system-design',
    name: 'Architect Amy',
    avatar: '🏗️',
    color: 'from-indigo-500 to-violet-500',
    description: 'System design and architecture specialist',
    style: 'Focuses on scalability, trade-offs, and system thinking'
  }
];

export default function MockInterview() {
  const {
    profile, evaluation, skillMap, mockSession,
    startMockSession, submitMockAnswer, resetMockSession,
    setEvaluation, updateSkillMap, loading, setLoading,
  } = useAppStore();

  const [configuring, setConfiguring] = useState(true);
  const [questionCount, setQuestionCount] = useState(2);
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0]);
  const [finalFeedback, setFinalFeedback] = useState(null);
  
  // Voice recording state
  const [isRecording, setIsRecording] = useState(false);
  const [recordedText, setRecordedText] = useState('');
  const [useVoice, setUseVoice] = useState(false);
  const mediaRecorderRef = useRef(null);
  const recognitionRef = useRef(null);
  const synthRef = useRef(null);

  // Initialize speech recognition and synthesis
  useEffect(() => {
    // Speech Recognition
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = true;
      recognitionRef.current.interimResults = true;
      
      recognitionRef.current.onresult = (event) => {
        let transcript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        setRecordedText(transcript);
      };

      recognitionRef.current.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        setIsRecording(false);
      };
    }

    // Speech Synthesis
    if ('speechSynthesis' in window) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  // Speak question when it changes
  useEffect(() => {
    if (mockSession.isActive && !mockSession.isComplete && currentQuestion && synthRef.current && useVoice) {
      speakQuestion(currentQuestion.question);
    }
  }, [mockSession.currentIndex, mockSession.isActive]);

  const speakQuestion = (text) => {
    if (!synthRef.current) return;
    
    // Cancel any ongoing speech
    synthRef.current.cancel();
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    // Try to use a professional voice
    const voices = synthRef.current.getVoices();
    const preferredVoice = voices.find(v => v.name.includes('Google') || v.name.includes('Microsoft')) || voices[0];
    if (preferredVoice) {
      utterance.voice = preferredVoice;
    }
    
    synthRef.current.speak(utterance);
  };

  const startRecording = () => {
    if (recognitionRef.current) {
      setRecordedText('');
      recognitionRef.current.start();
      setIsRecording(true);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleStart = async () => {
    setLoading('mockStart', true);
    setFinalFeedback(null);
    try {
      // Adjust question type based on persona
      let questionType = 'mixed';
      let topic = 'Mixed';
      
      if (selectedPersona.id === 'behavioral') {
        questionType = 'behavioral';
        topic = 'Behavioral';
      } else if (selectedPersona.id === 'system-design') {
        topic = 'System Design';
      } else if (selectedPersona.id === 'technical') {
        questionType = 'technical';
      }

      const result = await generateQuestions({
        topic,
        domain: profile.role,
        difficulty: selectedPersona.id === 'challenging' ? 'hard' : 'medium',
        type: questionType,
        count: questionCount,
        role: profile.role,
        experience: profile.experience,
        tier: profile.tier,
        weaknesses: evaluation.weaknesses || [],
      });
      
      const questions = result.questions || [];
      if (questions.length > 0) {
        startMockSession(questions);
        setConfiguring(false);
      } else {
        alert('No questions were generated. Please try again.');
      }
    } catch (err) {
      console.error('Failed to start mock interview:', err);
      
      // Check if it's a timeout error
      if (err.code === 'ECONNABORTED' || err.message.includes('timeout')) {
        alert('Request timed out. The AI is taking longer than expected. Please try with fewer questions (2-3) or try again later.');
      } else {
        alert('Failed to generate interview questions. Please check if the backend is running and try again.');
      }
    } finally {
      setLoading('mockStart', false);
    }
  };

  const handleAnswer = async (answer) => {
    const currentQ = mockSession.questions[mockSession.currentIndex];
    setLoading('mockAnswer', true);
    setRecordedText(''); // Clear recorded text
    try {
      const result = await evaluateAnswer({
        question: currentQ.question,
        userAnswer: answer,
        idealAnswer: currentQ.idealAnswer || '',
        topic: currentQ.topic,
        difficulty: currentQ.difficulty,
        criteria: currentQ.evaluationCriteria || [],
      });
      submitMockAnswer(answer, result);

      // If this was the last question, get final feedback
      if (mockSession.currentIndex + 1 >= mockSession.questions.length) {
        await handleGetFinalFeedback([...mockSession.evaluations, result]);
      }
    } catch (err) {
      console.error('Failed to evaluate answer:', err);
      alert('Failed to evaluate answer.');
    } finally {
      setLoading('mockAnswer', false);
    }
  };

  const handleGetFinalFeedback = async (allEvals) => {
    setLoading('feedback', true);
    try {
      const scores = allEvals.map((e) => ({ score: e.score, verdict: e.overallVerdict }));
      const result = await getFeedback({
        profile,
        evaluations: allEvals,
        skillMap,
        mockScores: scores,
      });
      setFinalFeedback(result);
      
      // Update readiness score in the store
      if (result.readinessScore) {
        const newEvaluation = {
          readinessScore: result.readinessScore,
          strengths: result.strengths?.map((s) => s.area || s.detail || s) || evaluation.strengths,
          weaknesses: result.weaknesses?.map((w) => w.area || w.detail || w) || evaluation.weaknesses,
          suggestions: result.improvements || evaluation.suggestions,
        };
        setEvaluation(newEvaluation);
        
        // Speak the final verdict if voice is enabled
        if (synthRef.current && useVoice) {
          const verdict = result.readinessScore >= 70 ? 
            `Congratulations! Your interview readiness score is ${result.readinessScore} out of 100. You're ready for interviews!` :
            `Your interview readiness score is ${result.readinessScore} out of 100. Keep practicing to improve!`;
          speakQuestion(verdict);
        }
      }
    } catch (err) {
      console.error('Failed to get feedback:', err);
    } finally {
      setLoading('feedback', false);
    }
  };

  const handleReset = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    resetMockSession();
    setConfiguring(true);
    setFinalFeedback(null);
    setRecordedText('');
  };

  // ── Start Screen ──
  if (configuring && !mockSession.isActive) {
    return (
      <PageWrapper title="Mock Interview" subtitle="Simulate a real interview with AI personas">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Persona Selection */}
          <Card>
            <h3 className="text-sm font-semibold text-gray-200 mb-4">Choose Your Interviewer</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {PERSONAS.map((persona) => (
                <button
                  key={persona.id}
                  onClick={() => setSelectedPersona(persona)}
                  className={`p-4 rounded-xl border-2 transition-all text-left
                    ${selectedPersona.id === persona.id
                      ? 'border-accent/50 bg-accent/5'
                      : 'border-white/[0.06] bg-surface-200/30 hover:border-white/[0.12]'
                    }`}
                >
                  <div className="flex items-start gap-3">
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${persona.color} flex items-center justify-center text-2xl flex-shrink-0`}>
                      {persona.avatar}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-semibold text-gray-200 mb-1">{persona.name}</h4>
                      <p className="text-xs text-gray-500 leading-relaxed">{persona.description}</p>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </Card>

          {/* Configuration */}
          <Card>
            <div className="flex items-center gap-4 mb-6">
              <div className={`w-16 h-16 rounded-2xl bg-gradient-to-br ${selectedPersona.color} flex items-center justify-center text-3xl`}>
                {selectedPersona.avatar}
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-100">{selectedPersona.name}</h2>
                <p className="text-sm text-gray-500">{selectedPersona.style}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-500 mb-2">Number of Questions</label>
                <div className="flex gap-2">
                  {[2, 3].map((n) => (
                    <button
                      key={n}
                      onClick={() => setQuestionCount(n)}
                      className={`w-12 h-12 rounded-xl text-sm font-semibold border transition-all
                        ${questionCount === n
                          ? 'bg-accent/10 text-accent-light border-accent/30'
                          : 'bg-surface-200/30 text-gray-400 border-white/[0.06] hover:border-white/[0.1]'
                        }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-600 mt-2">Recommended: 2-3 questions for faster experience</p>
              </div>

              {recognitionRef.current && synthRef.current && (
                <div className="space-y-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useVoice}
                      onChange={(e) => setUseVoice(e.target.checked)}
                      className="w-4 h-4 rounded border-gray-600 bg-surface-200 text-accent focus:ring-accent"
                    />
                    <span className="text-sm text-gray-300">Enable voice mode (AI speaks questions, you can speak answers)</span>
                  </label>
                  <p className="text-xs text-gray-600 ml-6">
                    🎤 The AI interviewer will read questions aloud, and you can record your answers by voice
                  </p>
                </div>
              )}
            </div>

            <Button onClick={handleStart} loading={loading.mockStart} size="lg" className="w-full mt-6">
              {loading.mockStart ? (
                <LoadingSpinner 
                  messages={[
                    "🚀 Generating questions quickly...",
                    "⚡ AI is working fast...",
                    "🎯 Almost ready to start..."
                  ]}
                />
              ) : (
                <>
                  <Play size={18} />
                  Begin Interview with {selectedPersona.name.split(' - ')[0]}
                </>
              )}
            </Button>
          </Card>
        </div>
      </PageWrapper>
    );
  }

  // ── Interview Complete ──
  if (mockSession.isComplete) {
    const avgScore = mockSession.evaluations.reduce((sum, e) => sum + (e.score || 0), 0) / mockSession.evaluations.length;
    const passedQuestions = mockSession.evaluations.filter(e => e.score >= 7).length;
    const failedQuestions = mockSession.evaluations.filter(e => e.score < 4).length;

    return (
      <PageWrapper title="Interview Complete">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Score Overview */}
          <Card className="text-center" glow={avgScore >= 7}>
            <div className={`w-20 h-20 mx-auto rounded-2xl bg-gradient-to-br ${selectedPersona.color} flex items-center justify-center text-4xl mb-4`}>
              {selectedPersona.avatar}
            </div>
            <h2 className="text-xl font-semibold text-gray-100 mb-1">Interview Complete!</h2>
            <p className="text-sm text-gray-500 mb-6">
              {selectedPersona.name} evaluated your {mockSession.questions.length} answers
            </p>
            
            {/* Score Grid */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="p-4 bg-surface-200/30 rounded-xl">
                <div className="text-2xl font-bold text-accent-light">{avgScore.toFixed(1)}</div>
                <div className="text-xs text-gray-500 mt-1">Average Score</div>
              </div>
              <div className="p-4 bg-surface-200/30 rounded-xl">
                <div className="text-2xl font-bold text-success">{passedQuestions}</div>
                <div className="text-xs text-gray-500 mt-1">Strong Answers</div>
              </div>
              <div className="p-4 bg-surface-200/30 rounded-xl">
                <div className="text-2xl font-bold text-danger">{failedQuestions}</div>
                <div className="text-xs text-gray-500 mt-1">Need Work</div>
              </div>
            </div>

            {finalFeedback && (
              <div className="flex justify-center">
                <ReadinessGauge score={finalFeedback.readinessScore || 0} size={140} />
              </div>
            )}
          </Card>

          {/* Performance Breakdown */}
          <Card>
            <h3 className="text-sm font-semibold text-gray-200 mb-4 flex items-center gap-2">
              <Trophy size={16} className="text-warning" />
              Performance Breakdown
            </h3>
            <div className="space-y-3">
              {mockSession.questions.map((q, i) => {
                const evalResult = mockSession.evaluations[i];
                const scoreColor = evalResult?.score >= 7 ? 'success' : evalResult?.score >= 4 ? 'warning' : 'danger';
                return (
                  <div key={i} className="p-4 bg-surface-200/30 rounded-xl">
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-xs text-gray-500 font-mono">Q{i + 1}</span>
                          <Badge color="purple">{q.topic}</Badge>
                          <Badge color={q.difficulty === 'hard' ? 'red' : q.difficulty === 'easy' ? 'green' : 'yellow'}>
                            {q.difficulty}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-300 font-medium">{q.question}</p>
                      </div>
                      <Badge color={scoreColor === 'success' ? 'green' : scoreColor === 'warning' ? 'yellow' : 'red'}>
                        {evalResult?.score || 0}/10
                      </Badge>
                    </div>
                    
                    {evalResult?.feedback && (
                      <div className="mt-3 pt-3 border-t border-white/[0.06]">
                        <p className="text-xs text-gray-400 leading-relaxed">{evalResult.feedback}</p>
                      </div>
                    )}

                    {evalResult?.strengths?.length > 0 && (
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-1">
                          {evalResult.strengths.slice(0, 2).map((s, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 bg-success/10 text-success rounded">
                              ✓ {s}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {evalResult?.missingPoints?.length > 0 && (
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-1">
                          {evalResult.missingPoints.slice(0, 2).map((m, idx) => (
                            <span key={idx} className="text-xs px-2 py-1 bg-danger/10 text-danger rounded">
                              ✗ {m}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Final Feedback */}
          {loading.feedback ? (
            <LoadingSpinner 
              messages={[
                "📊 Analyzing your performance...",
                "🎯 Calculating readiness score...",
                "💪 Identifying strengths...",
                "📈 Finding improvement areas...",
                "✨ Preparing detailed feedback..."
              ]}
            />
          ) : finalFeedback && (
            <Card>
              <h3 className="text-sm font-semibold text-gray-200 mb-3">AI Assessment</h3>
              <p className="text-sm text-gray-300 leading-relaxed mb-4">{finalFeedback.summary}</p>

              {finalFeedback.improvements?.length > 0 && (
                <div>
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                    Recommended Improvements
                  </span>
                  <ul className="mt-2 space-y-1.5">
                    {finalFeedback.improvements.map((imp, i) => (
                      <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                        <ArrowRight size={14} className="text-accent-light mt-0.5 flex-shrink-0" />
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {finalFeedback.interviewTips?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-white/[0.06]">
                  <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider">
                    Interview Day Tips
                  </span>
                  <ul className="mt-2 space-y-1.5">
                    {finalFeedback.interviewTips.map((tip, i) => (
                      <li key={i} className="text-sm text-gray-400 flex items-start gap-2">
                        <CheckCircle size={14} className="text-success mt-0.5 flex-shrink-0" />
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          )}

          <Button onClick={handleReset} variant="secondary" className="w-full">
            <RotateCcw size={16} />
            Start New Interview
          </Button>
        </div>
      </PageWrapper>
    );
  }

  // ── Active Interview ──
  const currentQuestion = mockSession.questions[mockSession.currentIndex];
  const progress = ((mockSession.currentIndex) / mockSession.questions.length) * 100;
  const lastEval = mockSession.evaluations.length > 0
    ? mockSession.evaluations[mockSession.evaluations.length - 1]
    : null;

  return (
    <PageWrapper>
      {/* Progress */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm text-gray-400">
            Question {mockSession.currentIndex + 1} of {mockSession.questions.length}
          </span>
          <span className="text-sm text-gray-500">{Math.round(progress)}% complete</span>
        </div>
        <ProgressBar value={progress} showPercent={false} />
      </div>

      {/* Last answer feedback (brief) */}
      {lastEval && (
        <div className="mb-4 p-3 bg-surface/60 rounded-xl border border-white/[0.06] animate-fade-in">
          <div className="flex items-center gap-2">
            <Badge color={lastEval.score >= 7 ? 'green' : lastEval.score >= 4 ? 'yellow' : 'red'}>
              Previous: {lastEval.score}/10
            </Badge>
            <span className="text-xs text-gray-500 truncate">{lastEval.feedback?.slice(0, 80)}...</span>
          </div>
        </div>
      )}

      {/* Interviewer + Current Question */}
      <Card className="mb-6">
        <div className="flex items-start gap-4 mb-4">
          <div className={`w-16 h-16 rounded-xl bg-gradient-to-br ${selectedPersona.color} flex items-center justify-center text-3xl flex-shrink-0 ${useVoice ? 'animate-pulse' : ''}`}>
            {selectedPersona.avatar}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm font-medium text-gray-300">{selectedPersona.name}</span>
              {useVoice && (
                <Badge color="blue">
                  🔊 Voice Mode
                </Badge>
              )}
              <Badge color="purple">{currentQuestion?.topic}</Badge>
              <Badge color={currentQuestion?.difficulty === 'hard' ? 'red' : currentQuestion?.difficulty === 'easy' ? 'green' : 'yellow'}>
                {currentQuestion?.difficulty}
              </Badge>
            </div>
            <p className="text-lg text-gray-100 font-medium leading-relaxed">
              {currentQuestion?.question}
            </p>
          </div>
        </div>
      </Card>

      {/* Answer Input */}
      <Card>
        {useVoice && recognitionRef.current ? (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-200">Voice Answer</h3>
              <Button
                onClick={isRecording ? stopRecording : startRecording}
                variant={isRecording ? 'danger' : 'primary'}
                size="sm"
              >
                {isRecording ? (
                  <>
                    <Square size={16} />
                    Stop Recording
                  </>
                ) : (
                  <>
                    <Mic size={16} />
                    Start Recording
                  </>
                )}
              </Button>
            </div>

            {isRecording && (
              <div className="flex items-center gap-2 text-red-400 animate-pulse">
                <div className="w-3 h-3 rounded-full bg-red-400"></div>
                <span className="text-sm font-medium">Recording...</span>
              </div>
            )}

            <textarea
              value={recordedText}
              onChange={(e) => setRecordedText(e.target.value)}
              placeholder="Your answer will appear here as you speak... You can also edit it manually."
              className="w-full min-h-[150px] px-4 py-3 bg-surface-200/50 border border-white/[0.06] rounded-xl text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:border-accent/30 resize-none"
            />

            <Button
              onClick={() => handleAnswer(recordedText)}
              loading={loading.mockAnswer}
              disabled={!recordedText.trim()}
              className="w-full"
            >
              {loading.mockAnswer ? (
                <LoadingSpinner 
                  messages={[
                    "⚡ Evaluating your answer...",
                    "🎯 AI is scoring quickly...",
                    "📊 Almost done..."
                  ]}
                />
              ) : (
                <>
                  <ArrowRight size={16} />
                  Submit Answer
                </>
              )}
            </Button>
          </div>
        ) : (
          <AnswerBox
            onSubmit={handleAnswer}
            loading={loading.mockAnswer}
            placeholder="Type your answer... Be thorough but concise."
          />
        )}
      </Card>
    </PageWrapper>
  );
}
