import { createBrowserRouter } from 'react-router-dom';
import App from './App';
import Home from '@pages/Home';
import Login from '@pages/Login';
import Register from '@pages/Register';
import RoleSelection from '@pages/RoleSelection';
import Dashboard from '@pages/Dashboard';
import Exams from '@pages/Exams';
import ExamAttempt from '@pages/ExamAttempt';
import Result from '@pages/Result';
import AdminPanel from '@pages/AdminPanel';
import Leaderboard from '@pages/Leaderboard';
import AIPractice from '@pages/AIPractice';
import NotFound from '@pages/NotFound';
import ProtectedRoute from '@components/common/ProtectedRoute';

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
          <ProtectedRoute>
            <RoleSelection />
          </ProtectedRoute>
        ),
      },
      {
        path: 'dashboard',
        element: (
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'exams',
        element: (
          <ProtectedRoute>
            <Exams />
          </ProtectedRoute>
        ),
      },
      {
        path: 'exam/:examId',
        element: (
          <ProtectedRoute>
            <ExamAttempt />
          </ProtectedRoute>
        ),
      },
      {
        path: 'exams/:examId',
        element: (
          <ProtectedRoute>
            <ExamAttempt />
          </ProtectedRoute>
        ),
      },
      {
        path: 'result/:attemptId',
        element: (
          <ProtectedRoute>
            <Result />
          </ProtectedRoute>
        ),
      },
      {
        path: 'leaderboard',
        element: (
          <ProtectedRoute>
            <Leaderboard />
          </ProtectedRoute>
        ),
      },
      {
        path: 'ai-practice',
        element: (
          <ProtectedRoute>
            <AIPractice />
          </ProtectedRoute>
        ),
      },
      {
        path: 'admin',
        element: (
          <ProtectedRoute requireAdmin>
            <AdminPanel />
          </ProtectedRoute>
        ),
      },
      {
        path: '*',
        element: <NotFound />,
      },
    ],
  },
]);
