import { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AccountGate } from '@/components/AccountGate';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { useTheme } from '@/hooks/useTheme';

const RoadmapPage = lazy(() =>
  import('@/features/learn/RoadmapPage').then((m) => ({ default: m.RoadmapPage })),
);
const LessonPage = lazy(() =>
  import('@/features/lesson/LessonPage').then((m) => ({ default: m.LessonPage })),
);
const PracticePage = lazy(() =>
  import('@/features/practice/PracticePage').then((m) => ({ default: m.PracticePage })),
);
const FormulasPage = lazy(() =>
  import('@/features/formulas/FormulasPage').then((m) => ({ default: m.FormulasPage })),
);
const FlashcardPage = lazy(() =>
  import('@/features/formulas/FlashcardPage').then((m) => ({ default: m.FlashcardPage })),
);
const SettingsPage = lazy(() =>
  import('@/features/settings/SettingsPage').then((m) => ({ default: m.SettingsPage })),
);
const DiagnosticPage = lazy(() =>
  import('@/features/diagnostic/DiagnosticPage').then((m) => ({ default: m.DiagnosticPage })),
);
const ExamHubPage = lazy(() =>
  import('@/features/mock-exam/ExamHubPage').then((m) => ({ default: m.ExamHubPage })),
);
const ExamSessionPage = lazy(() =>
  import('@/features/mock-exam/ExamSessionPage').then((m) => ({ default: m.ExamSessionPage })),
);
const CustomImportPage = lazy(() =>
  import('@/features/custom-import/CustomImportPage').then((m) => ({ default: m.CustomImportPage })),
);
const Sprint7DaysPage = lazy(() =>
  import('@/features/sprint/Sprint7DaysPage').then((m) => ({ default: m.Sprint7DaysPage })),
);
const AdminReviewPage = lazy(() =>
  import('@/features/admin/AdminReviewPage').then((m) => ({ default: m.AdminReviewPage })),
);
const AiTutorPage = lazy(() =>
  import('@/features/tutor/AiTutorPage').then((m) => ({ default: m.AiTutorPage })),
);

function RouteLoadingFallback() {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--bg-card)] p-5 text-base text-[var(--text-secondary)]">
      Đang tải...
    </div>
  );
}

export function App() {
  const { theme, resolvedTheme, setTheme, toggleQuick, fontScale, setFontScale } = useTheme();

  return (
    <AccountGate>
      <AppShell
        resolvedTheme={resolvedTheme}
        onToggleTheme={toggleQuick}
        fontScale={fontScale}
        onChangeFontScale={setFontScale}
      >
      <Suspense fallback={<RouteLoadingFallback />}>
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/chan-doan" element={<DiagnosticPage />} />
          <Route path="/hoc" element={<RoadmapPage />} />
          <Route path="/hoc/:chapterId/:lessonId" element={<LessonPage />} />
          <Route path="/luyen" element={<PracticePage />} />
          <Route path="/thi" element={<ExamHubPage />} />
          <Route path="/thi/:sessionId" element={<ExamSessionPage />} />
          <Route path="/cong-thuc" element={<FormulasPage />} />
          <Route path="/flashcard" element={<FlashcardPage />} />
          <Route path="/de-cuong" element={<CustomImportPage />} />
          <Route path="/cap-toc-7-ngay" element={<Sprint7DaysPage />} />
          <Route path="/quan-tri" element={<AdminReviewPage />} />
          <Route path="/gia-su" element={<AiTutorPage />} />
          <Route
            path="/toi"
            element={
              <SettingsPage
                theme={theme}
                resolvedTheme={resolvedTheme}
                onChangeTheme={setTheme}
                fontScale={fontScale}
                onChangeFontScale={setFontScale}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </AppShell>
    </AccountGate>
  );
}
