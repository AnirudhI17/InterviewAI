import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Badge from '../components/ui/Badge';
import ReadinessGauge from '../components/ReadinessGauge';
import ProgressBar from '../components/ui/ProgressBar';
import { FileText, BookOpen, MessageSquare, Mic, User, TrendingUp, TrendingDown } from 'lucide-react';

const quickActions = [
  { path: '/resume', label: 'Resume', description: 'Generate or improve your resume', icon: FileText, color: 'from-blue-500 to-cyan-400' },
  { path: '/study-plan', label: 'Study Plan', description: 'Personalized preparation roadmap', icon: BookOpen, color: 'from-violet to-purple-400' },
  { path: '/practice', label: 'Practice', description: 'Q&A with AI evaluation', icon: MessageSquare, color: 'from-emerald-500 to-teal-400' },
  { path: '/mock-interview', label: 'Mock Interview', description: 'Simulate a real interview', icon: Mic, color: 'from-orange-500 to-amber-400' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { profile, evaluation, skillMap } = useAppStore();

  const hasProfile = profile.name && profile.skills.length > 0;

  return (
    <PageWrapper>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-semibold text-gray-100 tracking-tight">
            {profile.name ? `Welcome back, ${profile.name}` : 'Welcome to InterviewAI'}
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {hasProfile
              ? 'Your personalized interview preparation dashboard'
              : 'Set up your profile to get started'}
          </p>
        </div>
        {profile.tier && (
          <Badge color="purple">{profile.tier}</Badge>
        )}
      </div>

      {/* Top Section: Gauge + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Readiness Score */}
        <Card className="flex flex-col items-center justify-center py-8" glow={evaluation.readinessScore >= 70}>
          <h2 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-4">
            Interview Readiness
          </h2>
          <ReadinessGauge score={evaluation.readinessScore} />
          {!hasProfile && (
            <button
              onClick={() => navigate('/profile')}
              className="mt-4 text-sm text-accent-light hover:text-accent transition-colors flex items-center gap-1"
            >
              <User size={14} />
              Set up your profile
            </button>
          )}
        </Card>

        {/* Quick Actions */}
        <div className="lg:col-span-2 grid grid-cols-2 gap-4">
          {quickActions.map(({ path, label, description, icon: Icon, color }) => (
            <Card key={path} hover onClick={() => navigate(path)} className="group">
              <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center mb-3
                group-hover:scale-110 transition-transform duration-300`}>
                <Icon size={20} className="text-white" />
              </div>
              <h3 className="text-sm font-semibold text-gray-200">{label}</h3>
              <p className="text-xs text-gray-500 mt-1">{description}</p>
            </Card>
          ))}
        </div>
      </div>

      {/* Strengths & Weaknesses */}
      {hasProfile && (evaluation.strengths.length > 0 || evaluation.weaknesses.length > 0) && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={18} className="text-success" />
              <h3 className="text-sm font-semibold text-gray-200">Strengths</h3>
            </div>
            <ul className="space-y-2">
              {evaluation.strengths.map((s, i) => (
                <li key={i} className="text-sm text-gray-400 flex items-start gap-2 animate-slide-up"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  <span className="text-success mt-0.5">✓</span>
                  {s}
                </li>
              ))}
            </ul>
          </Card>

          {/* Weaknesses */}
          <Card>
            <div className="flex items-center gap-2 mb-4">
              <TrendingDown size={18} className="text-warning" />
              <h3 className="text-sm font-semibold text-gray-200">Areas to Improve</h3>
            </div>
            <ul className="space-y-2">
              {evaluation.weaknesses.map((w, i) => (
                <li key={i} className="text-sm text-gray-400 flex items-start gap-2 animate-slide-up"
                  style={{ animationDelay: `${i * 50}ms` }}>
                  <span className="text-warning mt-0.5">!</span>
                  {w}
                </li>
              ))}
            </ul>
          </Card>
        </div>
      )}

      {/* Skill Map */}
      {Object.keys(skillMap).length > 0 && (
        <Card>
          <h3 className="text-sm font-semibold text-gray-200 mb-4">Skill Proficiency</h3>
          <div className="space-y-3">
            {Object.entries(skillMap).map(([skill, level]) => {
              const numericLevel = typeof level === 'number' ? level :
                level === 'advanced' ? 80 : level === 'intermediate' ? 55 : 30;
              return (
                <ProgressBar
                  key={skill}
                  value={numericLevel}
                  label={skill}
                />
              );
            })}
          </div>
        </Card>
      )}
    </PageWrapper>
  );
}
