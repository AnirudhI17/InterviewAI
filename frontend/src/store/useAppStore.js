import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  signupUser,
  loginUser,
  loadState as apiLoadState,
  syncState as apiSyncState,
} from '../api/client';

// ─── Helper: save token ───
function setToken(token) {
  localStorage.setItem('interviewai-token', token);
}

function clearToken() {
  localStorage.removeItem('interviewai-token');
}

const useAppStore = create(
  persist(
    (set, get) => ({
      // ─── Auth ───
      isAuthenticated: false,
      currentUser: null, // { id, email, name }
      hasCompletedProfile: false,

      signup: async (name, email, password) => {
        try {
          const data = await signupUser({ name, email, password });
          setToken(data.token);
          set({
            isAuthenticated: true,
            currentUser: data.user,
            hasCompletedProfile: data.user.hasCompletedProfile || false,
            profile: { ...get().profile, name: data.user.name },
          });
          return { success: true };
        } catch (err) {
          const msg =
            err.response?.data?.detail || 'Signup failed. Please try again.';
          return { success: false, message: msg };
        }
      },

      login: async (email, password) => {
        try {
          const data = await loginUser({ email, password });
          setToken(data.token);
          set({
            isAuthenticated: true,
            currentUser: data.user,
            hasCompletedProfile: data.user.hasCompletedProfile || false,
            profile: { ...get().profile, name: data.user.name },
          });

          // Load persisted state from DB
          try {
            const state = await apiLoadState();
            set({
              profile: state.profile,
              evaluation: state.evaluation,
              skillMap: state.skillMap,
              mode: state.mode,
              resume: state.resume,
              studyPlan: state.studyPlan,
              questions: state.questions,
              mockSession: state.mockSession,
              hasCompletedProfile: state.hasCompletedProfile,
            });
          } catch (loadErr) {
            console.warn('Could not load saved state:', loadErr);
          }

          return {
            success: true,
            hasProfile: data.user.hasCompletedProfile || false,
          };
        } catch (err) {
          const msg =
            err.response?.data?.detail || 'Login failed. Please try again.';
          return { success: false, message: msg };
        }
      },

      logout: () => {
        clearToken();
        set({
          isAuthenticated: false,
          currentUser: null,
          hasCompletedProfile: false,
          profile: {
            name: '',
            role: 'SDE',
            tier: 'Tier 2',
            skills: [],
            certifications: [],
            projects: [],
            experience: 'Fresher',
            education: 'B.Tech Computer Science',
          },
          evaluation: {
            readinessScore: 0,
            strengths: [],
            weaknesses: [],
            suggestions: [],
          },
          skillMap: {},
          mode: 'guided',
          resume: null,
          studyPlan: null,
          questions: [],
          mockSession: {
            questions: [],
            currentIndex: 0,
            answers: [],
            evaluations: [],
            isActive: false,
            isComplete: false,
          },
          loading: {},
        });
      },

      completeProfile: () => {
        set({ hasCompletedProfile: true });
        // Persist to DB
        apiSyncState({ hasCompletedProfile: true }).catch(console.error);
      },

      // ─── Profile ───
      profile: {
        name: '',
        role: 'SDE',
        tier: 'Tier 2',
        skills: [],
        certifications: [],
        projects: [],
        experience: 'Fresher',
        education: 'B.Tech Computer Science',
      },

      // ─── AI Evaluation Results ───
      evaluation: {
        readinessScore: 0,
        strengths: [],
        weaknesses: [],
        suggestions: [],
      },

      // ─── Skill Proficiency Map ───
      skillMap: {},

      // ─── Mode ───
      mode: 'guided', // 'guided' | 'override'

      // ─── Generated Content ───
      resume: null,
      studyPlan: null,
      questions: [],

      // ─── Mock Interview Session ───
      mockSession: {
        questions: [],
        currentIndex: 0,
        answers: [],
        evaluations: [],
        isActive: false,
        isComplete: false,
      },

      // ─── Loading States ───
      loading: {},

      // ─── Sync helper (debounced call to backend) ───
      _syncToDb: (partialState) => {
        if (!get().isAuthenticated) return;
        apiSyncState(partialState).catch((err) =>
          console.error('State sync failed:', err)
        );
      },

      // ─── Profile Actions ───
      setProfile: (updates) => {
        set((state) => ({
          profile: { ...state.profile, ...updates },
        }));
        const newProfile = { ...get().profile, ...updates };
        get()._syncToDb({ profile: newProfile });
      },

      // ─── Evaluation Actions ───
      setEvaluation: (evaluation) => {
        set({ evaluation });
        get()._syncToDb({ evaluation });
      },

      // ─── Skill Map ───
      updateSkillMap: (updates) => {
        set((state) => ({
          skillMap: { ...state.skillMap, ...updates },
        }));
        get()._syncToDb({ skillMap: { ...get().skillMap, ...updates } });
      },

      // ─── Content Actions ───
      setResume: (resume) => {
        set({ resume });
        get()._syncToDb({ resume });
      },

      setStudyPlan: (studyPlan) => {
        set({ studyPlan });
        get()._syncToDb({ studyPlan });
      },

      setQuestions: (questions) => {
        set({ questions });
        get()._syncToDb({ questions });
      },

      // ─── Mock Session Actions ───
      startMockSession: (questions) => {
        const session = {
          questions,
          currentIndex: 0,
          answers: [],
          evaluations: [],
          isActive: true,
          isComplete: false,
        };
        set({ mockSession: session });
        get()._syncToDb({ mockSession: session });
      },

      submitMockAnswer: (answer, evaluation) =>
        set((state) => {
          const newAnswers = [...state.mockSession.answers, answer];
          const newEvals = [...state.mockSession.evaluations, evaluation];
          const nextIndex = state.mockSession.currentIndex + 1;
          const isComplete =
            nextIndex >= state.mockSession.questions.length;

          const newSession = {
            ...state.mockSession,
            answers: newAnswers,
            evaluations: newEvals,
            currentIndex: isComplete
              ? state.mockSession.currentIndex
              : nextIndex,
            isComplete,
            isActive: !isComplete,
          };

          // Fire-and-forget sync
          get()._syncToDb({ mockSession: newSession });

          return { mockSession: newSession };
        }),

      resetMockSession: () => {
        const session = {
          questions: [],
          currentIndex: 0,
          answers: [],
          evaluations: [],
          isActive: false,
          isComplete: false,
        };
        set({ mockSession: session });
        get()._syncToDb({ mockSession: session });
      },

      // ─── Loading ───
      setLoading: (key, value) =>
        set((state) => ({
          loading: { ...state.loading, [key]: value },
        })),

      // ─── Mode ───
      setMode: (mode) => {
        set({ mode });
        get()._syncToDb({ mode });
      },

      // ─── Reset All ───
      resetAll: () =>
        set({
          profile: {
            name: '',
            role: 'SDE',
            tier: 'Tier 2',
            skills: [],
            certifications: [],
            projects: [],
            experience: 'Fresher',
            education: 'B.Tech Computer Science',
          },
          evaluation: {
            readinessScore: 0,
            strengths: [],
            weaknesses: [],
            suggestions: [],
          },
          skillMap: {},
          mode: 'guided',
          resume: null,
          studyPlan: null,
          questions: [],
          mockSession: {
            questions: [],
            currentIndex: 0,
            answers: [],
            evaluations: [],
            isActive: false,
            isComplete: false,
          },
          loading: {},
        }),
    }),
    {
      name: 'interviewai-storage',
    }
  )
);

export default useAppStore;
