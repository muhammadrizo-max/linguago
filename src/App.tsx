import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Shield } from 'lucide-react';
import { TeacherGuard } from './components/layout/TeacherGuard';
import { UserLayout } from './components/layout/UserLayout';
import { Card } from './components/ui/Card';
import { ErrorBoundary } from './components/ui/ErrorBoundary';
import { ToastContainer } from './components/ui/ToastContainer';
import { useAuthBootstrap } from './hooks/useAuthBootstrap';
import { useT } from './i18n';
import { AuthGatePage } from './pages/AuthGatePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { TeacherBroadcastsPage } from './pages/teacher/TeacherBroadcastsPage';
import { TeacherDashboardPage } from './pages/teacher/TeacherDashboardPage';
import { TeacherMorePage } from './pages/teacher/TeacherMorePage';
import { TeacherReferralPage } from './pages/teacher/TeacherReferralPage';
import { TeacherSettingsPage } from './pages/teacher/TeacherSettingsPage';
import { TeacherStudentDetailPage } from './pages/teacher/TeacherStudentDetailPage';
import { TeacherStudentsPage } from './pages/teacher/TeacherStudentsPage';
import { TeacherTestFormPage } from './pages/teacher/TeacherTestFormPage';
import { TeacherTestResultsPage } from './pages/teacher/TeacherTestResultsPage';
import { TeacherTestsPage } from './pages/teacher/TeacherTestsPage';
import { TeacherWordSetDetailPage } from './pages/teacher/TeacherWordSetDetailPage';
import { TeacherWordSetsPage } from './pages/teacher/TeacherWordSetsPage';
import { TeacherWordsPage } from './pages/teacher/TeacherWordsPage';
import { IeltsPage } from './pages/user/IeltsPage';
import { IeltsSectionPage } from './pages/user/IeltsSectionPage';
import { LanguagesPage } from './pages/user/LanguagesPage';
import { MentorPage } from './pages/user/MentorPage';
import { MorePage } from './pages/user/MorePage';
import { PremiumPage } from './pages/user/PremiumPage';
import { ProfilePage } from './pages/user/ProfilePage';
import { RemindersPage } from './pages/user/RemindersPage';
import { SavedPage } from './pages/user/SavedPage';
import { StatusPage } from './pages/user/StatusPage';
import { StudentTeacherTestPage } from './pages/user/StudentTeacherTestPage';
import { TestResultPage } from './pages/user/TestResultPage';
import { TestsPage } from './pages/user/TestsPage';
import { WordsPage } from './pages/user/WordsPage';
import { useAuthStore } from './store/authStore';

function AppRoutes() {
  const status = useAuthStore((s) => s.status);
  const errorMessage = useAuthStore((s) => s.errorMessage);
  const user = useAuthStore((s) => s.user);
  const t = useT();
  const { retry, loginDev } = useAuthBootstrap();

  if (status !== 'authenticated' || !user) {
    return (
      <AuthGatePage
        status={status}
        errorMessage={errorMessage}
        onRetry={() => void retry()}
        onDevLogin={(telegramId) => void loginDev(telegramId)}
      />
    );
  }

  if (user.role === 'admin') {
    return (
      <div className="min-h-dvh flex items-center justify-center bg-tg-bg p-5 safe-top safe-bottom">
        <Card className="w-full max-w-sm p-6 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-accent-primary/15 text-accent-primary flex items-center justify-center">
            <Shield className="w-6 h-6" />
          </div>
          <p className="text-base font-semibold text-tg-text">
            {t.adminSeparateApp}
          </p>
        </Card>
      </div>
    );
  }

  return (
    <Routes>
      <Route element={<UserLayout />}>
        <Route path="/" element={<WordsPage />} />
        <Route path="/words" element={<WordsPage />} />
        <Route path="/words/:level" element={<WordsPage />} />
        <Route path="/tests" element={<TestsPage />} />
        <Route path="/tests/teacher/:id" element={<StudentTeacherTestPage />} />
        <Route path="/tests/:testId/result" element={<TestResultPage />} />
        <Route path="/saved" element={<SavedPage />} />
        <Route path="/status" element={<StatusPage />} />
        <Route path="/ielts" element={<IeltsPage />} />
        <Route path="/ielts/:sectionId" element={<IeltsSectionPage />} />
        <Route path="/mentor" element={<MentorPage />} />
        <Route path="/reminders" element={<RemindersPage />} />
        <Route path="/languages" element={<LanguagesPage />} />
        <Route path="/premium" element={<PremiumPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="/more" element={<MorePage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      <Route path="/teacher" element={<TeacherGuard />}>
        <Route index element={<TeacherDashboardPage />} />
        <Route path="word-sets" element={<TeacherWordSetsPage />} />
        <Route path="word-sets/:id" element={<TeacherWordSetDetailPage />} />
        <Route path="words" element={<TeacherWordsPage />} />
        <Route path="broadcasts" element={<TeacherBroadcastsPage />} />
        <Route path="students" element={<TeacherStudentsPage />} />
        <Route path="students/:id" element={<TeacherStudentDetailPage />} />
        <Route path="referral" element={<TeacherReferralPage />} />
        <Route path="tests" element={<TeacherTestsPage />} />
        <Route path="tests/new" element={<TeacherTestFormPage />} />
        <Route path="tests/:id" element={<TeacherTestResultsPage />} />
        <Route path="settings" element={<TeacherSettingsPage />} />
        <Route path="more" element={<TeacherMorePage />} />
        <Route path="*" element={<Navigate to="/teacher" replace />} />
      </Route>
    </Routes>
  );
}

export function App() {
  return (
    <ErrorBoundary scopeLabel="root">
      <BrowserRouter>
        <AppRoutes />
        <ToastContainer />
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
