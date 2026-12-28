import { Link, Route, Routes } from 'react-router-dom';
import { FlowerIllustration } from './components/FlowerIllustration';
import { Party } from './components/Party';
import { ToastRegion } from './components/ToastRegion';
import { AuthPage } from './pages/AuthPage';
import { DashboardPage } from './pages/DashboardPage';
import { HomePage } from './pages/HomePage';
import { GardenPage, SkincarePage, WaterPage, SleepPage, MoodPage, HistoryPage, SettingsPage } from './pages/MorePages';

function NotFoundPage() {
  return (
    <main
      id="main-content"
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 24,
        textAlign: 'center',
        gap: 16,
      }}
    >
      <FlowerIllustration pillar="mood" stage={1} isResting size={132} />
      <h1 className="gc-display-sm">Garden path not found</h1>
      <p className="gc-body-muted" style={{ margin: 0 }}>
        That page does not exist.
      </p>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
        <Link to="/" className="gc-btn gc-btn--outlined">
          Back to Home
        </Link>
        <Link to="/dashboard" className="gc-btn gc-btn--filled">
          Open Dashboard
        </Link>
      </div>
    </main>
  );
}

export function App() {
  return (
    <>
      <a href="#main-content" className="gc-skip-link">
        Skip to main content
      </a>

      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/auth" element={<AuthPage />} />
        <Route path="/login" element={<AuthPage defaultMode="login" />} />
        <Route path="/signup" element={<AuthPage defaultMode="signup" />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/garden" element={<GardenPage />} />
        <Route path="/skincare" element={<SkincarePage />} />
        <Route path="/water" element={<WaterPage />} />
        <Route path="/sleep" element={<SleepPage />} />
        <Route path="/mood" element={<MoodPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>

      <ToastRegion />
      <Party />
    </>
  );
}

export default App;
