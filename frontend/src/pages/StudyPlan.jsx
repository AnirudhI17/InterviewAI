import { useState } from 'react';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import Badge from '../components/ui/Badge';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import { generateStudyPlan } from '../api/client';
import { BookOpen, Clock, Target, CheckCircle2, Calendar, ExternalLink, Video, FileText, Code, Book } from 'lucide-react';

const priorityColor = {
  high: 'red',
  medium: 'yellow',
  low: 'green',
};

const TIME_PERIODS = [
  { weeks: 2, label: '2 Weeks', description: 'Intensive crash course' },
  { weeks: 4, label: '1 Month', description: 'Balanced preparation' },
  { weeks: 6, label: '6 Weeks', description: 'Comprehensive coverage' },
  { weeks: 8, label: '2 Months', description: 'In-depth mastery' },
  { weeks: 12, label: '3 Months', description: 'Thorough preparation' },
];

const getResourceIcon = (type) => {
  switch (type) {
    case 'video':
      return <Video size={14} className="text-red-400" />;
    case 'practice':
      return <Code size={14} className="text-green-400" />;
    case 'article':
      return <FileText size={14} className="text-blue-400" />;
    case 'documentation':
      return <Book size={14} className="text-purple-400" />;
    default:
      return <ExternalLink size={14} className="text-gray-400" />;
  }
};

export default function StudyPlan() {
  const { profile, evaluation, studyPlan, setStudyPlan, loading, setLoading } = useAppStore();
  const [selectedWeeks, setSelectedWeeks] = useState(4);
  const [showConfig, setShowConfig] = useState(!studyPlan);

  const handleGenerate = async () => {
    setLoading('studyPlan', true);
    try {
      const result = await generateStudyPlan({
        role: profile.role,
        tier: profile.tier,
        weaknesses: evaluation.weaknesses || [],
        skills: profile.skills,
        availableWeeks: selectedWeeks,
      });
      setStudyPlan(result);
      setShowConfig(false);
    } catch (err) {
      console.error('Study plan generation failed:', err);
      alert('Failed to generate study plan. Make sure the backend is running.');
    } finally {
      setLoading('studyPlan', false);
    }
  };

  if (loading.studyPlan) {
    return (
      <PageWrapper title="Study Plan">
        <Card className="flex items-center justify-center min-h-[400px]">
          <LoadingSpinner 
            messages={[
              "📚 Analyzing your skill gaps...",
              "🎯 Identifying priority topics...",
              "📅 Structuring your timeline...",
              "🔗 Finding best learning resources...",
              "✨ Creating your personalized roadmap..."
            ]}
          />
        </Card>
      </PageWrapper>
    );
  }

  if (!studyPlan || showConfig) {
    return (
      <PageWrapper title="Study Plan" subtitle="Get a personalized preparation roadmap">
        <div className="max-w-2xl mx-auto">
          <Card>
            <div className="flex items-start gap-3 mb-6">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-violet flex items-center justify-center flex-shrink-0">
                <Calendar size={24} className="text-white" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-100 mb-1">Choose Your Timeline</h3>
                <p className="text-sm text-gray-500">
                  Select how much time you have to prepare for your interviews
                </p>
              </div>
            </div>

            <div className="space-y-3 mb-6">
              {TIME_PERIODS.map((period) => (
                <button
                  key={period.weeks}
                  onClick={() => setSelectedWeeks(period.weeks)}
                  className={`w-full p-4 rounded-xl border-2 transition-all text-left
                    ${selectedWeeks === period.weeks
                      ? 'border-accent/50 bg-accent/5'
                      : 'border-white/[0.06] bg-surface-200/30 hover:border-white/[0.12]'
                    }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-semibold text-gray-200">{period.label}</span>
                        {selectedWeeks === period.weeks && (
                          <CheckCircle2 size={16} className="text-accent-light" />
                        )}
                      </div>
                      <p className="text-xs text-gray-500">{period.description}</p>
                    </div>
                    <Clock size={20} className={selectedWeeks === period.weeks ? 'text-accent-light' : 'text-gray-600'} />
                  </div>
                </button>
              ))}
            </div>

            <div className="p-4 bg-violet/5 rounded-xl border border-violet/20 mb-6">
              <p className="text-xs text-gray-400 leading-relaxed">
                💡 <strong>Tip:</strong> Longer preparation periods allow for deeper understanding and better retention. 
                Choose based on your interview timeline and current skill level.
              </p>
            </div>

            <Button onClick={handleGenerate} size="lg" className="w-full">
              <Target size={18} />
              Generate {selectedWeeks}-Week Study Plan
            </Button>

            {studyPlan && (
              <Button 
                onClick={() => setShowConfig(false)} 
                variant="secondary" 
                className="w-full mt-3"
              >
                Cancel
              </Button>
            )}
          </Card>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title="Study Plan" subtitle={`${studyPlan.totalWeeks || '—'} week personalized roadmap`}>
      {/* Daily schedule info */}
      {studyPlan.dailySchedule && (
        <Card className="mb-6">
          <div className="flex items-center gap-4">
            <Clock size={20} className="text-accent-light" />
            <div>
              <span className="text-sm font-medium text-gray-200">
                {studyPlan.dailySchedule.hoursPerDay} hours/day recommended
              </span>
              <p className="text-xs text-gray-500 mt-0.5">{studyPlan.dailySchedule.suggestion}</p>
            </div>
          </div>
        </Card>
      )}

      {/* Timeline */}
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px bg-gradient-to-b from-accent/40 via-violet/30 to-transparent" />

        <div className="space-y-6">
          {studyPlan.plan?.map((week, weekIdx) => (
            <div key={weekIdx} className="relative pl-12 animate-slide-up" style={{ animationDelay: `${weekIdx * 100}ms` }}>
              {/* Timeline dot */}
              <div className="absolute left-2.5 top-6 w-4 h-4 rounded-full bg-accent/20 border-2 border-accent flex items-center justify-center">
                <div className="w-1.5 h-1.5 rounded-full bg-accent" />
              </div>

              <Card>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <span className="text-xs text-accent-light font-semibold uppercase tracking-wider">
                      Week {week.week}
                    </span>
                    <h3 className="text-base font-semibold text-gray-200 mt-0.5">{week.theme}</h3>
                  </div>
                </div>

                <div className="space-y-3">
                  {week.topics?.map((topic, topicIdx) => (
                    <div key={topicIdx} className="p-3 bg-surface-200/30 rounded-xl">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="text-sm font-medium text-gray-300">{topic.name}</h4>
                        <div className="flex items-center gap-2">
                          <Badge color={priorityColor[topic.priority] || 'gray'}>
                            {topic.priority}
                          </Badge>
                          <span className="text-xs text-gray-500">{topic.estimatedHours}h</span>
                        </div>
                      </div>

                      {/* Subtopics */}
                      {topic.subtopics && (
                        <div className="flex flex-wrap gap-1.5 mb-2">
                          {topic.subtopics.map((sub, i) => (
                            <span key={i} className="text-xs text-gray-500 bg-surface-200/50 px-2 py-0.5 rounded-md">
                              {sub}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Resources */}
                      {topic.resources && topic.resources.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-white/[0.04]">
                          <span className="text-xs text-gray-500 font-semibold uppercase tracking-wider mb-2 block">
                            Resources
                          </span>
                          <div className="space-y-1.5">
                            {topic.resources.map((res, i) => {
                              // Handle both old format (string) and new format (object)
                              const isObject = typeof res === 'object' && res !== null;
                              const title = isObject ? res.title : res;
                              const url = isObject ? res.url : null;
                              const type = isObject ? res.type : 'article';

                              return (
                                <div key={i} className="flex items-start gap-2">
                                  {getResourceIcon(type)}
                                  {url ? (
                                    <a
                                      href={url}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-accent-light hover:text-accent transition-colors flex items-center gap-1 group"
                                    >
                                      <span>{title}</span>
                                      <ExternalLink size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" />
                                    </a>
                                  ) : (
                                    <span className="text-xs text-gray-600">{title}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          ))}
        </div>
      </div>

      {/* Milestones */}
      {studyPlan.milestones && (
        <Card className="mt-6">
          <h3 className="text-sm font-semibold text-gray-200 mb-3">Milestones</h3>
          <div className="space-y-2">
            {studyPlan.milestones.map((m, i) => (
              <div key={i} className="flex items-start gap-2 text-sm text-gray-400">
                <CheckCircle2 size={16} className="text-accent-light mt-0.5 flex-shrink-0" />
                {m}
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Regenerate */}
      <div className="mt-6 flex justify-center gap-3">
        <Button onClick={() => setShowConfig(true)} variant="secondary">
          Change Timeline
        </Button>
        <Button onClick={handleGenerate} variant="secondary">
          Regenerate Plan
        </Button>
      </div>
    </PageWrapper>
  );
}
