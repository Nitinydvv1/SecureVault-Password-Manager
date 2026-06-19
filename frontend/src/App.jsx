import React, { useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { useVaultStore } from "./store/vaultStore";

// Pages
import LandingPage from "./pages/LandingPage";
import AuthPage from "./pages/AuthPage";
import VaultDashboard from "./pages/VaultDashboard";
import PasswordGeneratorPage from "./pages/PasswordGeneratorPage";
import SettingsPage from "./pages/SettingsPage";

// Protected Route wrapper component
function ProtectedRoute({ children }) {
  const { token } = useVaultStore();
  if (!token) {
    return <Navigate to="/auth" replace />;
  }
  return children;
}

// Wrapper for slide/fade page transitions
function PageTransition({ children }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.3, ease: "easeInOut" }}
      className="flex-grow flex flex-col"
    >
      {children}
    </motion.div>
  );
}

function AnimatedRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route
          path="/"
          element={
            <PageTransition>
              <LandingPage />
            </PageTransition>
          }
        />
        <Route
          path="/auth"
          element={
            <PageTransition>
              <AuthPage />
            </PageTransition>
          }
        />
        <Route
          path="/vault"
          element={
            <ProtectedRoute>
              <PageTransition>
                <VaultDashboard />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route
          path="/generator"
          element={
            <PageTransition>
              <PasswordGeneratorPage />
            </PageTransition>
          }
        />
        <Route
          path="/settings"
          element={
            <ProtectedRoute>
              <PageTransition>
                <SettingsPage />
              </PageTransition>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  const { startInactivityTimer, stopInactivityTimer } = useVaultStore();

  // Boot up the 5-minute inactivity monitor on app mount
  useEffect(() => {
    startInactivityTimer();
    return () => stopInactivityTimer();
  }, [startInactivityTimer, stopInactivityTimer]);

  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-navy-dark text-slate-100">
        <AnimatedRoutes />
      </div>
    </BrowserRouter>
  );
}
