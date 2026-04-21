import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import useAppStore from './store/useAppStore';
import Sidebar from './components/layout/Sidebar';
import AuthPage from './pages/AuthPage';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import ProfileSetup from './pages/ProfileSetup';
import ResumePage from './pages/ResumePage';
import StudyPlan from './pages/StudyPlan';
import Practice from './pages/Practice';
import MockInterview from './pages/MockInterview';

function ProtectedRoute({ children }) {
  const { isAuthenticated, hasCompletedProfile } = useAppStore();

  if (!isAuthenticated) {
    return <Navigate to="/auth" replace />;
  }
  if (!hasCompletedProfile) {
    return <Navigate to="/onboarding" replace />;
  }
  return children;
}

function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <main className="flex-1 ml-64 p-8 transition-all duration-300">
        {children}
      </main>
    </div>
  );
}

export default function App() {
  const { isAuthenticated, hasCompletedProfile } = useAppStore();

  return (
    <BrowserRouter>
      <Routes>
        {/* Auth — redirect to app if already logged in */}
        <Route
          path="/auth"
          element={
            isAuthenticated
              ? (hasCompletedProfile ? <Navigate to="/" replace /> : <Navigate to="/onboarding" replace />)
              : <AuthPage />
          }
        />

        {/* Onboarding — only for authenticated users who haven't completed profile */}
        <Route
          path="/onboarding"
          element={
            !isAuthenticated
              ? <Navigate to="/auth" replace />
              : hasCompletedProfile
                ? <Navigate to="/" replace />
                : <Onboarding />
          }
        />

        {/* Protected App Routes */}
        <Route path="/" element={<ProtectedRoute><AppLayout><Dashboard /></AppLayout></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><AppLayout><ProfileSetup /></AppLayout></ProtectedRoute>} />
        <Route path="/resume" element={<ProtectedRoute><AppLayout><ResumePage /></AppLayout></ProtectedRoute>} />
        <Route path="/study-plan" element={<ProtectedRoute><AppLayout><StudyPlan /></AppLayout></ProtectedRoute>} />
        <Route path="/practice" element={<ProtectedRoute><AppLayout><Practice /></AppLayout></ProtectedRoute>} />
        <Route path="/mock-interview" element={<ProtectedRoute><AppLayout><MockInterview /></AppLayout></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
