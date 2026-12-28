import { Suspense, lazy, useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AccountGate } from '@/components/AccountGate';
import { AppShell } from '@/components/AppShell';
import { DashboardPage } from '@/features/dashboard/DashboardPage';
import { useTheme } from '@/hooks/useTheme';
import { LAST_SUBJECT_KEY } from '@/subjects/registry';

let launchChecked = false;
let launchRedirectTarget: string | null = null;

function getLaunchRedirectTarget(pathname: string): string | null {
  if (!launchChecked) {
    launchChecked = true;
    try {
      if (!sessionStorage.getItem('hoc11.launched')) {
        sessionStorage.setItem('hoc11.launched', '1');
        if (pathname === '/') {
          const last = localStorage.getItem(LAST_SUBJECT_KEY);
          if (last === 'anh11') launchRedirectTarget = '/anh';
          else if (last === 'hoa11') launchRedirectTarget = '/hoa';
        }
      }
    } catch {
      // ignore storage errors
    }
  }
  return pathname === '/' ? launchRedirectTarget : null;
}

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
const FunZonePage = lazy(() =>
  import('@/features/fun/FunZonePage').then((m) => ({ default: m.FunZonePage })),
);
const EnglishDashboardPage = lazy(() =>
  import('@/features/english/EnglishDashboardPage').then((m) => ({ default: m.EnglishDashboardPage })),
);
const EnglishRoadmapPage = lazy(() =>
  import('@/features/english/EnglishRoadmapPage').then((m) => ({ default: m.EnglishRoadmapPage })),
);
const EnglishLessonPage = lazy(() =>
  import('@/features/english/EnglishLessonPage').then((m) => ({ default: m.EnglishLessonPage })),
);
const EnglishVaultPage = lazy(() =>
  import('@/features/english/EnglishVaultPage').then((m) => ({ default: m.EnglishVaultPage })),
);
const EnglishPracticePage = lazy(() =>
  import('@/features/english/EnglishPracticePage').then((m) => ({ default: m.EnglishPracticePage })),
);
const EnglishExamPage = lazy(() =>
  import('@/features/english/EnglishExamPage').then((m) => ({ default: m.EnglishExamPage })),
);
const ChemistryDashboardPage = lazy(() =>
  import('@/features/chemistry/ChemistryDashboardPage').then((m) => ({
    default: m.ChemistryDashboardPage,
  })),
);
const ChemistryRoadmapPage = lazy(() =>
  import('@/features/chemistry/ChemistryRoadmapPage').then((m) => ({
    default: m.ChemistryRoadmapPage,
  })),
);
const ChemistryLessonPage = lazy(() =>
  import('@/features/chemistry/ChemistryLessonPage').then((m) => ({
    default: m.ChemistryLessonPage,
  })),
);
const ChemistryTheoryPage = lazy(() =>
  import('@/features/chemistry/ChemistryTheoryPage').then((m) => ({
    default: m.ChemistryTheoryPage,
  })),
);
const ChemistryPracticePage = lazy(() =>
  import('@/features/chemistry/ChemistryPracticePage').then((m) => ({
    default: m.ChemistryPracticePage,
  })),
);
const ChemistryEssayPage = lazy(() =>
  import('@/features/chemistry/ChemistryEssayPage').then((m) => ({
    default: m.ChemistryEssayPage,
  })),
);
const ChemistryExamPage = lazy(() =>
  import('@/features/chemistry/ChemistryExamPage').then((m) => ({
    default: m.ChemistryExamPage,
  })),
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
  const location = useLocation();
  const redirectTarget = getLaunchRedirectTarget(location.pathname);

  useEffect(() => {
    if (redirectTarget) {
      launchRedirectTarget = null;
    }
  }, [redirectTarget]);

  return (
    <AccountGate>
      {redirectTarget ? (
        <Navigate to={redirectTarget} replace />
      ) : (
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
          <Route path="/vui" element={<FunZonePage />} />
          <Route path="/anh" element={<EnglishDashboardPage />} />
          <Route path="/anh/hoc" element={<EnglishRoadmapPage />} />
          <Route path="/anh/hoc/:lessonId" element={<EnglishLessonPage />} />
          <Route path="/anh/luyen" element={<EnglishPracticePage />} />
          <Route path="/anh/thi" element={<EnglishExamPage />} />
          <Route path="/anh/tu-vung" element={<EnglishVaultPage />} />
          <Route path="/hoa" element={<ChemistryDashboardPage />} />
          <Route path="/hoa/hoc" element={<ChemistryRoadmapPage />} />
          <Route path="/hoa/hoc/:lessonId" element={<ChemistryLessonPage />} />
          <Route path="/hoa/ly-thuyet" element={<ChemistryTheoryPage />} />
          <Route path="/hoa/luyen" element={<ChemistryPracticePage />} />
          <Route path="/hoa/tu-luan" element={<ChemistryEssayPage />} />
          <Route path="/hoa/thi" element={<ChemistryExamPage />} />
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
      )}
    </AccountGate>
  );
}
