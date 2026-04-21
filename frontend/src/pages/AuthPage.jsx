import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import useAppStore from '../store/useAppStore';
import Button from '../components/ui/Button';
import InputField from '../components/ui/InputField';
import { Sparkles, LogIn, UserPlus, ArrowRight } from 'lucide-react';

export default function AuthPage() {
  const navigate = useNavigate();
  const { login, signup } = useAppStore();
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (mode === 'signup') {
        if (!form.name.trim() || !form.email.trim() || !form.password.trim()) {
          setError('All fields are required');
          setLoading(false);
          return;
        }
        if (form.password.length < 4) {
          setError('Password must be at least 4 characters');
          setLoading(false);
          return;
        }
        const result = await signup(form.name.trim(), form.email.trim().toLowerCase(), form.password);
        if (!result.success) {
          setError(result.message);
          setLoading(false);
          return;
        }
        // New user → go to onboarding
        navigate('/onboarding');
      } else {
        if (!form.email.trim() || !form.password.trim()) {
          setError('Email and password are required');
          setLoading(false);
          return;
        }
        const result = await login(form.email.trim().toLowerCase(), form.password);
        if (!result.success) {
          setError(result.message);
          setLoading(false);
          return;
        }
        // Existing user → check if profile is complete
        if (result.hasProfile) {
          navigate('/');
        } else {
          navigate('/onboarding');
        }
      }
    } catch (err) {
      setError('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-surface-300 px-4">
      <div className="w-full max-w-md animate-slide-up">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-violet flex items-center justify-center mb-4 shadow-lg shadow-accent/20">
            <Sparkles size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold gradient-text">InterviewAI</h1>
          <p className="text-sm text-gray-500 mt-1">AI-powered interview preparation</p>
        </div>

        {/* Card */}
        <div className="glass p-8">
          {/* Tabs */}
          <div className="flex mb-6 bg-surface-200/50 rounded-xl p-1">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${mode === 'login'
                  ? 'bg-surface-50 text-gray-100 shadow-sm'
                  : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              Log In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); }}
              className={`flex-1 py-2.5 rounded-lg text-sm font-medium transition-all duration-200
                ${mode === 'signup'
                  ? 'bg-surface-50 text-gray-100 shadow-sm'
                  : 'text-gray-500 hover:text-gray-300'
                }`}
            >
              Sign Up
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'signup' && (
              <InputField
                label="Full Name"
                placeholder="Enter your name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                autoComplete="name"
              />
            )}

            <InputField
              label="Email"
              type="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              autoComplete="email"
            />

            <InputField
              label="Password"
              type="password"
              placeholder="••••••••"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
            />

            {error && (
              <div className="px-3 py-2 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm animate-fade-in">
                {error}
              </div>
            )}

            <Button type="submit" loading={loading} size="lg" className="w-full">
              {loading ? (
                mode === 'signup' ? 'Creating your account...' : 'Signing you in...'
              ) : mode === 'signup' ? (
                <>
                  <UserPlus size={18} />
                  Create Account
                </>
              ) : (
                <>
                  <LogIn size={18} />
                  Log In
                </>
              )}
            </Button>
          </form>

          {/* Footer */}
          <p className="text-center text-xs text-gray-600 mt-6">
            {mode === 'login' ? (
              <>
                Don't have an account?{' '}
                <button onClick={() => { setMode('signup'); setError(''); }} className="text-accent-light hover:text-accent transition-colors">
                  Sign up
                </button>
              </>
            ) : (
              <>
                Already have an account?{' '}
                <button onClick={() => { setMode('login'); setError(''); }} className="text-accent-light hover:text-accent transition-colors">
                  Log in
                </button>
              </>
            )}
          </p>
        </div>
      </div>
    </div>
  );
}
