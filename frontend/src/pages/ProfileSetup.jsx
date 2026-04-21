import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';
import PageWrapper from '../components/layout/PageWrapper';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import InputField from '../components/ui/InputField';
import Badge from '../components/ui/Badge';
import { evaluateProfile } from '../api/client';
import { Plus, X, Sparkles } from 'lucide-react';

const roleOptions = ['SDE', 'Frontend Developer', 'Backend Developer', 'Full Stack Developer', 'DevOps Engineer', 'Data Scientist', 'ML Engineer'];
const tierOptions = ['Tier 1', 'Tier 2', 'Tier 3'];

export default function ProfileSetup() {
  const navigate = useNavigate();
  const { profile, setProfile, setEvaluation, updateSkillMap, loading, setLoading } = useAppStore();

  const [form, setForm] = useState({
    name: profile.name || '',
    role: profile.role || 'SDE',
    tier: profile.tier || 'Tier 2',
    experience: profile.experience || 'Fresher',
    education: profile.education || 'B.Tech Computer Science',
    skills: profile.skills || [],
    certifications: profile.certifications || [],
    projects: profile.projects || [],
  });

  const [skillInput, setSkillInput] = useState('');
  const [certInput, setCertInput] = useState('');
  const [projectInput, setProjectInput] = useState({ name: '', description: '' });

  const handleAddSkill = () => {
    if (skillInput.trim() && !form.skills.includes(skillInput.trim())) {
      setForm({ ...form, skills: [...form.skills, skillInput.trim()] });
      setSkillInput('');
    }
  };

  const handleRemoveSkill = (skill) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== skill) });
  };

  const handleAddCert = () => {
    if (certInput.trim() && !form.certifications.includes(certInput.trim())) {
      setForm({ ...form, certifications: [...form.certifications, certInput.trim()] });
      setCertInput('');
    }
  };

  const handleRemoveCert = (cert) => {
    setForm({ ...form, certifications: form.certifications.filter((c) => c !== cert) });
  };

  const handleAddProject = () => {
    if (projectInput.name.trim()) {
      setForm({ ...form, projects: [...form.projects, { ...projectInput }] });
      setProjectInput({ name: '', description: '' });
    }
  };

  const handleRemoveProject = (index) => {
    setForm({ ...form, projects: form.projects.filter((_, i) => i !== index) });
  };

  const handleEvaluate = async () => {
    setProfile(form);
    setLoading('profile', true);
    try {
      const result = await evaluateProfile(form);
      setEvaluation({
        readinessScore: result.readinessScore || 0,
        strengths: result.strengths || [],
        weaknesses: result.weaknesses || [],
        suggestions: result.suggestions || [],
      });
      if (result.skillLevels) {
        updateSkillMap(result.skillLevels);
      }
      navigate('/');
    } catch (err) {
      console.error('Profile evaluation failed:', err);
      alert('Failed to evaluate profile. Make sure the backend is running.');
    } finally {
      setLoading('profile', false);
    }
  };

  return (
    <PageWrapper title="Profile Setup" subtitle="Tell us about yourself to personalize your preparation">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* Basic Info - spans 2 columns */}
        <Card className="md:col-span-2">
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Basic Information</h2>
          <div className="space-y-4">
            <InputField
              label="Full Name"
              placeholder="Enter your name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
            
            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Target Role</label>
              <select
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="input-field"
              >
                {roleOptions.map((r) => (
                  <option key={r} value={r} className="bg-surface-200">{r}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-300 mb-1.5">Company Tier</label>
              <div className="flex gap-3">
                {tierOptions.map((t) => (
                  <button
                    key={t}
                    onClick={() => setForm({ ...form, tier: t })}
                    className={`flex-1 py-2.5 rounded-xl text-sm font-medium border transition-all duration-200
                      ${form.tier === t
                        ? 'bg-accent/10 text-accent-light border-accent/30'
                        : 'bg-surface-200/30 text-gray-400 border-white/[0.06] hover:border-white/[0.1]'
                      }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <InputField
              label="Experience"
              placeholder="e.g., Fresher, 1 year, 2+ years"
              value={form.experience}
              onChange={(e) => setForm({ ...form, experience: e.target.value })}
            />

            <InputField
              label="Education"
              placeholder="e.g., B.Tech Computer Science"
              value={form.education}
              onChange={(e) => setForm({ ...form, education: e.target.value })}
            />
          </div>
        </Card>

        {/* Skills */}
        <Card>
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Skills</h2>
          <div className="flex gap-2 mb-3">
            <input
              value={skillInput}
              onChange={(e) => setSkillInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddSkill()}
              placeholder="Add a skill..."
              className="input-field flex-1"
            />
            <Button onClick={handleAddSkill} variant="secondary" size="md">
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((skill) => (
              <span
                key={skill}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 text-accent-light 
                  border border-accent/20 rounded-lg text-sm"
              >
                {skill}
                <button onClick={() => handleRemoveSkill(skill)} className="hover:text-white transition-colors">
                  <X size={14} />
                </button>
              </span>
            ))}
            {form.skills.length === 0 && (
              <span className="text-sm text-gray-600">No skills added yet</span>
            )}
          </div>
        </Card>

        {/* Projects */}
        <Card>
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Projects</h2>
          <div className="space-y-3 mb-4">
            <InputField
              placeholder="Project name"
              value={projectInput.name}
              onChange={(e) => setProjectInput({ ...projectInput, name: e.target.value })}
            />
            <textarea
              placeholder="Brief description..."
              value={projectInput.description}
              onChange={(e) => setProjectInput({ ...projectInput, description: e.target.value })}
              rows={2}
              className="input-field resize-none"
            />
            <Button onClick={handleAddProject} variant="secondary" size="sm" disabled={!projectInput.name.trim()}>
              <Plus size={14} />
              Add Project
            </Button>
          </div>
          <div className="space-y-2">
            {form.projects.map((project, i) => (
              <div key={i} className="flex items-start justify-between p-3 bg-surface-200/30 rounded-lg">
                <div>
                  <h4 className="text-sm font-medium text-gray-200">
                    {typeof project === 'string' ? project : project.name}
                  </h4>
                  {project.description && (
                    <p className="text-xs text-gray-500 mt-0.5">{project.description}</p>
                  )}
                </div>
                <button onClick={() => handleRemoveProject(i)} className="text-gray-500 hover:text-danger transition-colors">
                  <X size={16} />
                </button>
              </div>
            ))}
            {form.projects.length === 0 && (
              <span className="text-sm text-gray-600">No projects added yet</span>
            )}
          </div>
        </Card>

        {/* Certifications */}
        <Card>
          <h2 className="text-sm font-semibold text-gray-200 mb-4">Certifications</h2>
          <div className="flex gap-2 mb-3">
            <input
              value={certInput}
              onChange={(e) => setCertInput(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleAddCert()}
              placeholder="Add a certification..."
              className="input-field flex-1"
            />
            <Button onClick={handleAddCert} variant="secondary" size="md">
              <Plus size={16} />
            </Button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.certifications.map((cert) => (
              <span
                key={cert}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-surface-200 text-gray-300 
                  border border-white/[0.06] rounded-lg text-sm"
              >
                {cert}
                <button onClick={() => handleRemoveCert(cert)} className="hover:text-danger transition-colors">
                  <X size={14} />
                </button>
              </span>
            ))}
            {form.certifications.length === 0 && (
              <span className="text-sm text-gray-600">No certifications added yet</span>
            )}
          </div>
        </Card>

        {/* Evaluate Button */}
        <div className="md:col-span-2 lg:col-span-3">
          <Button
            onClick={handleEvaluate}
            loading={loading.profile}
            disabled={!form.name || form.skills.length === 0}
            size="lg"
            className="w-full"
          >
            {loading.profile ? (
              '🤖 AI is evaluating your profile...'
            ) : (
              <>
                <Sparkles size={18} />
                Evaluate My Profile
              </>
            )}
          </Button>
        </div>
        </div>
      </div>
    </PageWrapper>
  );
}
