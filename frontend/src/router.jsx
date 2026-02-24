import { createBrowserRouter } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import App from './App';
import Loader from '@components/common/Loader';

// Import components that are needed immediately (above the fold)
import Home from '@pages/Home';
import Login from '@pages/Login';
import Register from '@pages/Register';
import ProtectedRoute from '@components/common/ProtectedRoute';

// Lazy load other pages for code splitting
const Dashboard = lazy(() => import('@pages/Dashboard'));
const Exams = lazy(() => import('@pages/Exams'));
const ExamAttempt = lazy(() => import('@pages/ExamAttempt'));
const Result = lazy(() => import('@pages/Result'));
const AdminPanel = lazy(() => import('@pages/AdminPanel'));
const Leaderboard = lazy(() => import('@pages/Leaderboard'));
const AIPractice = lazy(() => import('@pages/AIPractice'));
const RoleSelection = lazy(() => import('@pages/RoleSelection'));
const NotFound = lazy(() => import('@pages/NotFound'));

// Wrapper component for Suspense
const SuspenseWrapper = ({ children }) => (
  <Suspense fallback={<Loader fullScreen message="Loading..." />}>
    {children}
  </Suspense>
);

export const router = createBrowserRouter([
  {
    path: '/',
    element: <App />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'login/*',
        element: <Login />,
      },
      {
        path: 'register/*',
        element: <Register />,
      },
      {
        path: 'role-selection',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <RoleSelection />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'exams',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <Exams />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'exam/:examId',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <ExamAttempt />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'exams/:examId',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <ExamAttempt />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'result/:attemptId',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <Result />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'leaderboard',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <Leaderboard />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'ai-practice',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute>
              <AIPractice />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: 'admin',
        element: (
          <SuspenseWrapper>
            <ProtectedRoute requireAdmin>
              <AdminPanel />
            </ProtectedRoute>
          </SuspenseWrapper>
        ),
      },
      {
        path: '*',
        element: (
          <SuspenseWrapper>
            <NotFound />
          </SuspenseWrapper>
        ),
      },
    ],
  },
]);
