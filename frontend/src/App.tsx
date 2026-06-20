import { useState } from 'react';
import { useAuth } from './hooks/useAuth';
import { useTheme } from './hooks/useTheme';
import LoginPage from './pages/LoginPage';
import SignupPage from './pages/SignupPage';
import DashboardPage from './pages/DashboardPage';
import SuccessStoriesPage from './pages/SuccessStoriesPage';
import EmergencyButton from './components/EmergencyButton';
import EmergencyModal from './components/EmergencyModal';
import ChatWidget from './components/ChatWidget';
import LoadingSpinner from './components/LoadingSpinner';
import * as Icons from './components/Icons';

type AuthView = 'login' | 'signup';
type AppView = 'dashboard' | 'stories';

function App() {
  const { user, isLoading, login, signup, logout } = useAuth();
  const { mode, toggleTheme } = useTheme();

  const [authView, setAuthView] = useState<AuthView>('login');
  const [appView, setAppView] = useState<AppView>('dashboard');
  const [emergencyOpen, setEmergencyOpen] = useState(false);
  const [chatOpen, setChatOpen] = useState(false);

  // Initial getMe() check — brief loading state, never a flash of the login page.
  if (isLoading) {
    return (
      <div className="theme-ocean" style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '1rem', background: 'hsl(var(--bg-primary))', color: 'hsl(var(--text-primary))' }}>
        <div className="animate-float" style={{ width: 52, height: 52, borderRadius: 16, background: 'linear-gradient(135deg, hsl(var(--primary)), hsl(var(--secondary)))', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icons.Heart size={26} color="white" />
        </div>
        <LoadingSpinner size={22} color="hsl(var(--primary))" />
        <p style={{ fontSize: '0.85rem', color: 'hsl(var(--text-muted))' }}>Loading your calm corner…</p>
      </div>
    );
  }

  // Logged out → auth flow
  if (!user) {
    return (
      <div className="theme-ocean" style={{ minHeight: '100vh', background: 'hsl(var(--bg-primary))', color: 'hsl(var(--text-primary))' }}>
        {authView === 'login' ? (
          <LoginPage onLogin={login} onGoSignup={() => setAuthView('signup')} />
        ) : (
          <SignupPage onSignup={signup} onGoLogin={() => setAuthView('login')} />
        )}
      </div>
    );
  }

  // Logged in → app shell with always-present Emergency button + Chat widget
  const handleLogout = async () => {
    await logout();
    setAppView('dashboard');
    setAuthView('login');
    setEmergencyOpen(false);
    setChatOpen(false);
  };

  return (
    <div className="theme-ocean" style={{ minHeight: '100vh', background: 'hsl(var(--bg-primary))', color: 'hsl(var(--text-primary))', paddingBottom: '2rem' }}>
      {appView === 'dashboard' ? (
        <DashboardPage
          profile={user}
          onLogout={handleLogout}
          onSeeAllStories={() => setAppView('stories')}
          themeMode={mode}
          onToggleTheme={toggleTheme}
        />
      ) : (
        <SuccessStoriesPage onBack={() => setAppView('dashboard')} />
      )}

      {/* Always-present crisis affordances */}
      <EmergencyButton onClick={() => setEmergencyOpen(true)} />
      <ChatWidget open={chatOpen} onOpenChange={setChatOpen} />
      <EmergencyModal
        open={emergencyOpen}
        onClose={() => setEmergencyOpen(false)}
        profile={user}
        onTalkToHelp={() => {
          setEmergencyOpen(false);
          setChatOpen(true);
        }}
      />
    </div>
  );
}

export default App;
