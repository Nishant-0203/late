import { Link } from 'react-router-dom';
import { Home, Search } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-dark-950 flex items-center justify-center px-4">
      <div className="text-center">
        <div className="mb-8">
          <h1 className="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-primary-500 to-primary-700">
            404
          </h1>
          <h2 className="text-3xl font-bold text-white mt-4 mb-2">Page Not Found</h2>
          <p className="text-dark-400 text-lg">
            The page you're looking for doesn't exist or has been moved.
          </p>
        </div>

        <div className="flex items-center justify-center space-x-4">
          <Link
            to="/"
            className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white font-medium rounded-lg transition-colors flex items-center space-x-2"
          >
            <Home className="w-5 h-5" />
            <span>Go Home</span>
          </Link>
          <Link
            to="/exams"
            className="px-6 py-3 bg-dark-800 hover:bg-dark-700 text-white font-medium rounded-lg border border-dark-700 transition-colors flex items-center space-x-2"
          >
            <Search className="w-5 h-5" />
            <span>Browse Exams</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
