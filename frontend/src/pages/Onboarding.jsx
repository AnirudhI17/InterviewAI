import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';
import Button from '../components/ui/Button';
import { evaluateProfile } from '../api/client';
import {
  Plus, X, ArrowRight, ArrowLeft, Sparkles, Check,
  Monitor, Palette, Server, Layers, Rocket, BarChart3, Bot,
  Trophy, Target, Sprout,
} from 'lucide-react';

const steps = [
  { key: 'role', label: 'Role' },
  { key: 'tier', label: 'Tier' },
  { key: 'skills', label: 'Skills' },
  { key: 'certifications', label: 'Certifications' },
  { key: 'complete', label: 'Complete' },
];

const roleOptions = [
  { value: 'SDE', icon: Monitor },
  { value: 'Frontend Developer', icon: Palette },
  { value: 'Backend Developer', icon: Server },
  { value: 'Full Stack Developer', icon: Layers },
  { value: 'DevOps Engineer', icon: Rocket },
  { value: 'Data Scientist', icon: BarChart3 },
  { value: 'ML Engineer', icon: Bot },
];

const tierOptions = [
  { value: 'Tier 1', icon: Trophy, desc: 'FAANG / Top Product Companies' },
  { value: 'Tier 2', icon: Target, desc: 'Mid-level Product / Service Cos' },
  { value: 'Tier 3', icon: Sprout, desc: 'Startups / Service Companies' },
];

// Role-based skill suggestions
const skillSuggestions = {
  'SDE': ['C++', 'Java', 'Python', 'DSA', 'OS', 'DBMS', 'System Design', 'OOP', 'SQL', 'Git'],
  'Frontend Developer': ['HTML', 'CSS', 'JavaScript', 'React', 'TypeScript', 'Next.js', 'Tailwind CSS', 'Redux', 'Figma', 'REST APIs'],
  'Backend Developer': ['Node.js', 'Python', 'Java', 'SQL', 'MongoDB', 'REST APIs', 'Docker', 'System Design', 'Redis', 'GraphQL'],
  'Full Stack Developer': ['React', 'Node.js', 'JavaScript', 'TypeScript', 'SQL', 'MongoDB', 'Docker', 'Git', 'REST APIs', 'CSS'],
  'DevOps Engineer': ['Docker', 'Kubernetes', 'AWS', 'CI/CD', 'Linux', 'Terraform', 'Jenkins', 'Ansible', 'Python', 'Bash'],
  'Data Scientist': ['Python', 'Pandas', 'NumPy', 'Scikit-learn', 'SQL', 'Statistics', 'Machine Learning', 'Data Visualization', 'R', 'TensorFlow'],
  'ML Engineer': ['Python', 'TensorFlow', 'PyTorch', 'Deep Learning', 'NLP', 'Computer Vision', 'MLOps', 'Docker', 'SQL', 'Statistics'],
};

export default function Onboarding() {
  const navigate = useNavigate();
  const { profile, setProfile, setEvaluation, updateSkillMap, setLoading, loading, completeProfile } = useAppStore();

  const [step, setStep] = useState(0);
  const [role, setRole] = useState(profile.role || '');
  const [tier, setTier] = useState(profile.tier || '');
  const [skills, setSkills] = useState(profile.skills || []);
  const [skillInput, setSkillInput] = useState('');
  
  const [certifications, setCertifications] = useState(profile.certifications || []);
  const [certInput, setCertInput] = useState('');

  const suggestions = skillSuggestions[role] || skillSuggestions['SDE'];

  const addSkill = (skill) => {
    const s = (skill || skillInput).trim();
    if (s && !skills.includes(s)) {
      setSkills([...skills, s]);
    }
    if (!skill) setSkillInput('');
  };

  const removeSkill = (skill) => {
    setSkills(skills.filter((s) => s !== skill));
  };

  const addCert = (cert) => {
    const c = (cert || certInput).trim();
    if (c && !certifications.includes(c)) {
      setCertifications([...certifications, c]);
    }
    if (!cert) setCertInput('');
  };

  const removeCert = (cert) => {
    setCertifications(certifications.filter((c) => c !== cert));
  };

  const canNext = () => {
    if (step === 0) return !!role;
    if (step === 1) return !!tier;
    if (step === 2) return skills.length >= 1;
    if (step === 3) return true; // optional
    return true;
  };

  const handleFinish = async () => {
    const updates = { role, tier, skills, certifications };
    setProfile(updates);
    setLoading('onboarding', true);
    try {
      const result = await evaluateProfile({
        name: profile.name,
        role,
        tier,
        skills,
        certifications,
        projects: [],
        experience: 'Fresher',
      });
      setEvaluation({
        readinessScore: result.readinessScore || 0,
        strengths: result.strengths || [],
        weaknesses: result.weaknesses || [],
        suggestions: result.suggestions || [],
      });
      if (result.skillLevels) updateSkillMap(result.skillLevels);
    } catch (err) {
      console.error('Profile evaluation failed:', err);
    } finally {
      setLoading('onboarding', false);
      completeProfile();
      navigate('/');
    }
  };

  const next = () => {
    if (step === 3) {
      handleFinish();
    } else {
      setStep(step + 1);
    }
  };

  return (
    <div className="min-h-screen bg-surface-300 flex flex-col">
      {/* ─── Horizontal Stepper ─── */}
      <div className="pt-10 pb-6 px-4">
        <div className="max-w-xl mx-auto flex items-center justify-between">
          {steps.map((s, i) => (
            <div key={s.key} className="flex items-center flex-1 last:flex-none">
              <div className="flex flex-col items-center">
                <div
                  className={`w-4 h-4 rounded-full border-2 transition-all duration-300 flex items-center justify-center
                    ${i < step
                      ? 'bg-accent border-accent'
                      : i === step
                        ? 'border-accent bg-accent shadow-lg shadow-accent/30'
                        : 'border-gray-700 bg-transparent'
                    }`}
                >
                  {i < step && <Check size={10} className="text-white" />}
                </div>
                <span
                  className={`text-[11px] mt-2 font-medium transition-colors
                    ${i <= step ? 'text-gray-300' : 'text-gray-600'}`}
                >
                  {s.label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="flex-1 mx-3 mt-[-18px]">
                  <div
                    className={`h-[2px] rounded-full transition-all duration-500
                      ${i < step ? 'bg-accent' : 'bg-gray-700'}`}
                  />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* ─── Question Area ─── */}
      <div className="flex-1 flex items-start justify-center px-4 pt-4 pb-8">
        <div className="w-full max-w-lg animate-fade-in" key={step}>

          {/* Step 0: Role */}
          {step === 0 && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-100 mb-2">
                What Role Are You Preparing For?
              </h2>
              <p className="text-sm text-gray-500 mb-8">
                Select the position you're targeting
              </p>
              <div className="space-y-3">
                {roleOptions.map((r) => {
                  const Icon = r.icon;
                  return (
                    <button
                      key={r.value}
                      onClick={() => setRole(r.value)}
                      className={`w-full flex items-center gap-4 px-5 py-4 rounded-2xl border transition-all duration-200
                        ${role === r.value
                          ? 'bg-accent/10 border-accent/40 shadow-lg shadow-accent/5'
                          : 'bg-surface/60 border-white/[0.06] hover:border-white/[0.12] hover:bg-surface-50/40'
                        }`}
                    >
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center
                        ${role === r.value ? 'bg-accent/20' : 'bg-surface-200/60'}`}>
                        <Icon size={20} className={role === r.value ? 'text-accent-light' : 'text-gray-400'} />
                      </div>
                      <span className={`text-sm font-semibold ${role === r.value ? 'text-accent-light' : 'text-gray-300'}`}>
                        {r.value}
                      </span>
                      <div className="ml-auto">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                          ${role === r.value ? 'border-accent bg-accent' : 'border-gray-600 bg-transparent'}`}>
                          {role === r.value && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 1: Tier */}
          {step === 1 && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-100 mb-2">
                What Tier Are You Targeting?
              </h2>
              <p className="text-sm text-gray-500 mb-8">
                This controls the depth and difficulty of your preparation
              </p>
              <div className="space-y-3">
                {tierOptions.map((t) => {
                  const Icon = t.icon;
                  return (
                    <button
                      key={t.value}
                      onClick={() => setTier(t.value)}
                      className={`w-full flex items-center gap-4 px-5 py-5 rounded-2xl border transition-all duration-200
                        ${tier === t.value
                          ? 'bg-accent/10 border-accent/40 shadow-lg shadow-accent/5'
                          : 'bg-surface/60 border-white/[0.06] hover:border-white/[0.12] hover:bg-surface-50/40'
                        }`}
                    >
                      <div className={`w-12 h-12 rounded-xl flex items-center justify-center
                        ${tier === t.value ? 'bg-accent/20' : 'bg-surface-200/60'}`}>
                        <Icon size={24} className={tier === t.value ? 'text-accent-light' : 'text-gray-400'} />
                      </div>
                      <div className="text-left">
                        <span className={`text-sm font-semibold block ${tier === t.value ? 'text-accent-light' : 'text-gray-200'}`}>
                          {t.value}
                        </span>
                        <span className="text-xs text-gray-500">{t.desc}</span>
                      </div>
                      <div className="ml-auto">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                          ${tier === t.value ? 'border-accent bg-accent' : 'border-gray-600 bg-transparent'}`}>
                          {tier === t.value && <Check size={12} className="text-white" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Skills */}
          {step === 2 && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-100 mb-2">
                What Are Your Key Skills?
              </h2>
              <p className="text-sm text-gray-500 mb-6">
                Select from suggestions or type your own
              </p>

              {/* Suggestions */}
              <div className="mb-5">
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                  Suggested for {role || 'SDE'}
                </span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {suggestions.filter((s) => !skills.includes(s)).map((s) => (
                    <button
                      key={s}
                      onClick={() => addSkill(s)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium bg-surface-50/40 text-gray-400
                        border border-white/[0.06] hover:border-accent/30 hover:text-accent-light hover:bg-accent/5 transition-all"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom input */}
              <div className="flex gap-2 mb-5">
                <input
                  value={skillInput}
                  onChange={(e) => setSkillInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); addSkill(); }
                  }}
                  placeholder="Type a custom skill..."
                  className="input-field flex-1"
                />
                <button
                  onClick={() => addSkill()}
                  disabled={!skillInput.trim()}
                  className="px-4 rounded-xl bg-accent/10 text-accent-light border border-accent/20
                    hover:bg-accent/20 disabled:opacity-30 transition-all"
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Selected skills */}
              <div>
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                  Selected ({skills.length})
                </span>
                <div className="flex flex-wrap gap-2 mt-2 min-h-[40px]">
                  {skills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-accent/10 text-accent-light
                        border border-accent/20 rounded-xl text-sm font-medium animate-fade-in"
                    >
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="hover:text-white transition-colors">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                  {skills.length === 0 && (
                    <p className="text-sm text-gray-600 py-2">Select or type at least 1 skill</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Certifications */}
          {step === 3 && (
            <div>
              <h2 className="text-2xl font-semibold text-gray-100 mb-2">
                Any Certifications? (Optional)
              </h2>
              <p className="text-sm text-gray-500 mb-8">
                Add any relevant professional certifications
              </p>

              {/* Custom input */}
              <div className="flex gap-2 mb-5">
                <input
                  value={certInput}
                  onChange={(e) => setCertInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') { e.preventDefault(); addCert(); }
                  }}
                  placeholder="e.g. AWS Certified Solutions Architect..."
                  className="input-field flex-1"
                />
                <button
                  onClick={() => addCert()}
                  disabled={!certInput.trim()}
                  className="px-4 rounded-xl bg-accent/10 text-accent-light border border-accent/20
                    hover:bg-accent/20 disabled:opacity-30 transition-all"
                >
                  <Plus size={20} />
                </button>
              </div>

              {/* Selected certifications */}
              <div>
                <span className="text-xs text-gray-500 font-medium uppercase tracking-wider">
                  Added ({certifications.length})
                </span>
                <div className="flex flex-wrap gap-2 mt-2 min-h-[40px]">
                  {certifications.map((cert) => (
                    <span
                      key={cert}
                      className="inline-flex items-center gap-2 px-4 py-2 bg-surface-200 text-gray-300
                        border border-white/[0.06] rounded-xl text-sm font-medium animate-fade-in"
                    >
                      {cert}
                      <button onClick={() => removeCert(cert)} className="hover:text-danger transition-colors">
                        <X size={14} />
                      </button>
                    </span>
                  ))}
                  {certifications.length === 0 && (
                    <p className="text-sm text-gray-600 py-2">No certifications added</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* ─── Navigation ─── */}
          <div className="flex items-center justify-between mt-10">
            {step > 0 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-300 transition-colors"
              >
                <ArrowLeft size={16} /> Back
              </button>
            ) : (
              <div />
            )}

            <Button onClick={next} disabled={!canNext()} loading={loading.onboarding} size="lg">
              {step === 3 ? (
                <><Sparkles size={18} /> Complete Setup</>
              ) : (
                <>Next <ArrowRight size={16} /></>
              )}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
