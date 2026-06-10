import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './layouts/ProtectedRoute';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import { ForgotPasswordPage, ResetPasswordPage } from './pages/PasswordPages';
import DashboardPage from './pages/DashboardPage';
import CurriculumGeneratorPage from './pages/CurriculumGeneratorPage';
import CurriculumViewPage from './pages/CurriculumViewPage';
import CurriculumHistoryPage from './pages/CurriculumHistoryPage';
import LearningOutcomesPage from './pages/LearningOutcomesPage';
import AssessmentGeneratorPage from './pages/AssessmentGeneratorPage';
import ProjectGeneratorPage from './pages/ProjectGeneratorPage';
import IndustryAlignmentPage from './pages/IndustryAlignmentPage';
import ExportCenterPage from './pages/ExportCenterPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import AdminDashboardPage from './pages/AdminDashboardPage';
import NotFoundPage from './pages/NotFoundPage';
import AcademicGeneratorPage from './pages/AcademicGeneratorPage';
import AcademicViewPage from './pages/AcademicViewPage';
import AcademicHistoryPage from './pages/AcademicHistoryPage';

import VerifyEmailPage from './pages/VerifyEmailPage';

const App: React.FC = () => (
  <BrowserRouter>
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { borderRadius: '10px', fontSize: '14px' },
          success: { iconTheme: { primary: '#6366f1', secondary: '#fff' } },
        }}
      />
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        {/* Protected - Educator + Admin */}
        <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
        <Route path="/curriculum/generate" element={<ProtectedRoute><CurriculumGeneratorPage /></ProtectedRoute>} />
        <Route path="/curriculum/:id" element={<ProtectedRoute><CurriculumViewPage /></ProtectedRoute>} />
        <Route path="/history" element={<ProtectedRoute><CurriculumHistoryPage /></ProtectedRoute>} />
        <Route path="/outcomes" element={<ProtectedRoute><LearningOutcomesPage /></ProtectedRoute>} />
        <Route path="/assessments" element={<ProtectedRoute><AssessmentGeneratorPage /></ProtectedRoute>} />
        <Route path="/projects" element={<ProtectedRoute><ProjectGeneratorPage /></ProtectedRoute>} />
        <Route path="/industry" element={<ProtectedRoute><IndustryAlignmentPage /></ProtectedRoute>} />
        <Route path="/exports" element={<ProtectedRoute><ExportCenterPage /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

        <Route path="/academic" element={<ProtectedRoute><AcademicHistoryPage /></ProtectedRoute>} />
        <Route path="/academic/generate" element={<ProtectedRoute><AcademicGeneratorPage /></ProtectedRoute>} />
        <Route path="/academic/:id" element={<ProtectedRoute><AcademicViewPage /></ProtectedRoute>} />

        {/* Admin only */}
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboardPage /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="/404" element={<NotFoundPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
