import React from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, ArrowLeft, Home } from 'lucide-react';

const NotFoundPage: React.FC = () => (
  <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex items-center justify-center px-4">
    <div className="text-center">
      <div className="flex justify-center mb-6">
        <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center">
          <BookOpen size={32} className="text-white" />
        </div>
      </div>
      <h1 className="text-8xl font-extrabold text-primary-600 mb-2">404</h1>
      <h2 className="text-2xl font-bold text-gray-900 mb-3">Page Not Found</h2>
      <p className="text-gray-500 mb-8 max-w-sm mx-auto">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link to="/" className="btn-secondary flex items-center gap-2 justify-center">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <Link to="/dashboard" className="btn-primary flex items-center gap-2 justify-center">
          <Home size={16} /> Go to Dashboard
        </Link>
      </div>
    </div>
  </div>
);

export default NotFoundPage;
