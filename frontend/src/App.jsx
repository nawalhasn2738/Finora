import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import HomePage from './pages/HomePage';
import ExpensesPage from './pages/ExpensesPage';
import ForecastPage from './pages/ForecastPage';
import StatsPage from './pages/StatsPage';
import BottomNav from './components/BottomNav';
import SideNav from './components/SideNav';
import { ThemeProvider, useTheme } from './ThemeContext';
import './App.css';

function MainLayout({ children }) {
  const { isDark } = useTheme();
  const location = useLocation();
  const isLogin = location.pathname === '/';

  if (isLogin) {
    return (
      <div className="login-layout">
        {children}
      </div>
    );
  }

  return (
    <div className="main-layout">
      <SideNav isDark={isDark} />
      <div className="page-content">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <MainLayout>
          <Routes>
            <Route path="/" element={<LoginPage />} />
            <Route path="/home" element={<HomePage />} />
            <Route path="/add" element={<ExpensesPage />} />
            <Route path="/forecast" element={<ForecastPage />} />
            <Route path="/stats" element={<StatsPage />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </MainLayout>
      </BrowserRouter>
    </ThemeProvider>
  );
}
