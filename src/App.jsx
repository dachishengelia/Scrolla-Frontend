import React, { useContext, useEffect } from "react";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./components/Sidebar.jsx";
import Feed from "./pages/Feed.jsx";
import AddPostPage from "./pages/AddPostPage.jsx";
import Explore from "./pages/Explore.jsx";
import Notifications from "./pages/Notifications.jsx";
import Messages from "./pages/Messages.jsx";
import Profile from "./pages/Profile.jsx";
import PostDetails from "./pages/PostDetails.jsx";
import LogIn from "./pages/LogIn.jsx";
import SignUp from "./pages/SignUp.jsx";
import CompleteGoogleProfile from "./pages/CompleteGoogleProfile.jsx";
import AccountSettings from "./pages/AccountSettings.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ThemeProvider, ThemeContext } from "./context/ThemeContext.jsx";

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppContent />
      </AuthProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const { theme } = useContext(ThemeContext);
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    setTimeout(() => window.scrollTo(0, 0), 100);
  }, [location]);

  const isAuthPage = ["/auth", "/log-in", "/sign-up", "/complete-profile"].includes(location.pathname);

  const pageVariants = {
    initial: {
      opacity: 0,
      y: 10,
    },
    animate: {
      opacity: 1,
      y: 0,
    },
    exit: {
      opacity: 0,
      y: -10,
    },
  };

  return (
    <div 
      className="min-h-screen"
      style={{ 
        backgroundColor: 'var(--bg-primary)',
        color: 'var(--text-primary)'
      }}
    >
      {!isAuthPage ? (
        <div className="flex">
          {/* Left Sidebar */}
          <Sidebar />
          
          {/* Main Content */}
          <main className="flex-1 ml-16 md:ml-64 min-h-screen">
            <AnimatePresence mode="wait">
              <motion.div
                key={location.pathname}
                initial="initial"
                animate="animate"
                exit="exit"
                variants={pageVariants}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                <Routes>
                  <Route
                    path="/"
                    element={
                      <ErrorBoundary>
                        <Feed />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/compose"
                    element={
                      <AddPostPage />
                    }
                  />
                  
                  <Route
                    path="/explore"
                    element={
                      <ErrorBoundary>
                        <Explore />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/notifications"
                    element={
                      <ErrorBoundary>
                        <Notifications />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/messages"
                    element={
                      <ErrorBoundary>
                        <Messages />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/messages/:userId"
                    element={
                      <ErrorBoundary>
                        <Messages />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/profile/:userId"
                    element={
                      <ErrorBoundary>
                        <Profile />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/post/:postId"
                    element={
                      <ErrorBoundary>
                        <PostDetails />
                      </ErrorBoundary>
                    }
                  />
                  
                  <Route
                    path="/settings"
                    element={
                      <AccountSettings />
                    }
                  />
                  
                  {/* Redirect old routes */}
                  <Route path="/home" element={<Navigate to="/" replace />} />
                  
                  {/* Catch all - redirect to home */}
                  <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
              </motion.div>
            </AnimatePresence>
          </main>
          
          {/* Right Sidebar */}
        </div>
      ) : (
        <Routes>
          <Route path="/auth" element={<LogIn />} />
          <Route path="/log-in" element={<LogIn />} />
          <Route path="/sign-up" element={<SignUp />} />
          <Route path="/complete-profile" element={<CompleteGoogleProfile />} />
          <Route path="*" element={<Navigate to="/auth" replace />} />
        </Routes>
      )}
      
      <ToastContainer
        position="top-right"
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme={theme}
        style={{ zIndex: 9999 }}
      />
    </div>
  );
}

