import React, { useState, useEffect } from 'react';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ToastContainer } from './components/common/ToastContainer';
import { LandingPage } from './components/landing/LandingPage';
import { DashboardLayout } from './components/dashboard/DashboardLayout';
import { PromptStorageService } from './services/PromptStorageService';
import { ErrorBoundary } from './components/common/ErrorBoundary';

const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');

  useEffect(() => {
    PromptStorageService.migrateLegacyData();
  }, []);

  const handleEnterApp = () => {
    setCurrentView('app');
  };

  return (
    <div className="min-h-screen bg-neutral-50 dark:bg-neutral-950 text-neutral-900 dark:text-neutral-100 font-sans antialiased transition-colors">
      {currentView === 'landing' ? (
        <LandingPage
          onEnterApp={handleEnterApp}
        />
      ) : (
        <DashboardLayout onBackToLanding={() => setCurrentView('landing')} />
      )}

      {/* Global Toast Notifications */}
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <AppContent />
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
