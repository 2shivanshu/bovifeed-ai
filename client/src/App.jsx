import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { ThemeProvider } from './contexts/ThemeContext';

// Components
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';

// Pages
import { LandingPage } from './pages/LandingPage';
import { LoginView } from './pages/LoginView';
import { RegisterView } from './pages/RegisterView';
import { DashboardView } from './pages/DashboardView';
import { FeedAnalysisView } from './pages/FeedAnalysisView';
import { SilageAnalysisView } from './pages/SilageAnalysisView';
import { AdulterationDetectionView } from './pages/AdulterationDetectionView';
import { NutritionalAnalysisView } from './pages/NutritionalAnalysisView';
import { AnimalManagementView } from './pages/AnimalManagementView';
import { NutritionAdvisorView } from './pages/NutritionAdvisorView';
import { RationPlannerView } from './pages/RationPlannerView';
import { FeedInventoryView } from './pages/FeedInventoryView';
import { StorageRiskView } from './pages/StorageRiskView';
import { ReportsView } from './pages/ReportsView';
import { ChatbotView } from './pages/ChatbotView';
import { ProfileView } from './pages/ProfileView';

// Protected Route Guard
const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 text-xs text-slate-400">
        Authenticating session...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

// Main App Layout
const AppLayout = () => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-[#07130C] text-slate-800 dark:text-slate-100 transition-colors duration-300">
      <Navbar onToggleSidebar={() => setSidebarOpen(!sidebarOpen)} />

      <div className="flex-1 flex">
        {isAuthenticated && (
          <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
        )}

        <main className="flex-1 overflow-x-hidden min-w-0">
          <Routes>
            <Route path="/" element={<LandingPage />} />
            <Route path="/login" element={<LoginView />} />
            <Route path="/register" element={<RegisterView />} />

            {/* Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute>
                  <DashboardView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/feed-analysis"
              element={
                <ProtectedRoute>
                  <FeedAnalysisView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/silage-analysis"
              element={
                <ProtectedRoute>
                  <SilageAnalysisView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/adulteration-detection"
              element={
                <ProtectedRoute>
                  <AdulterationDetectionView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/nutritional-analysis"
              element={
                <ProtectedRoute>
                  <NutritionalAnalysisView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/animals"
              element={
                <ProtectedRoute>
                  <AnimalManagementView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/nutrition-advisor"
              element={
                <ProtectedRoute>
                  <NutritionAdvisorView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/ration-planner"
              element={
                <ProtectedRoute>
                  <RationPlannerView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/inventory"
              element={
                <ProtectedRoute>
                  <FeedInventoryView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/storage-risk"
              element={
                <ProtectedRoute>
                  <StorageRiskView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/reports"
              element={
                <ProtectedRoute>
                  <ReportsView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chatbot"
              element={
                <ProtectedRoute>
                  <ChatbotView />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfileView />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>

      <Footer />
    </div>
  );
};

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <LanguageProvider>
          <AuthProvider>
            <AppLayout />
          </AuthProvider>
        </LanguageProvider>
      </ThemeProvider>
    </BrowserRouter>
  );
}
