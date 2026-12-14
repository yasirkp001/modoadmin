import { apiErrorMessage } from '../api/errors';
import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import apiClient from '../api/client';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const response = await apiClient.post('/api/auth/login', {
        email,
        password
      });

      // Extract token from response
      const token = response.data?.token;
      if (typeof token !== 'string' || !token.trim()) {
        setError('Invalid sign-in response. Check the backend URL and API routing.');
        setLoading(false);
        return;
      }

      // Store token in localStorage
      localStorage.setItem('adminToken', token);

      // Navigate to dashboard
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Sign-in API not found. Check VITE_API_URL and the /api/auth/login route.');
      } else {
        setError(apiErrorMessage(err, 'Login failed. Please try again.'));
      }
      setLoading(false);
    }
  };

  return (
    <div className="login-screen min-h-screen flex items-center justify-center bg-black">
      <div className="w-full max-w-md px-6">
        <div className="bg-[#1a1a1a] rounded-lg shadow-xl p-8">
          {/* Title */}
          <h1 className="text-3xl font-bold text-white mb-8 text-center">
            Modo Admin
          </h1>

          {location.state?.credentialsChanged && (
            <p role="status" className="mb-5 text-sm">Login details updated. Sign in with your new details.</p>
          )}
          {error && (
            <div role="alert" className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-3 rounded mb-6">
              {error}
            </div>
          )}

          {/* Login Form */}
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email Field */}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-white mb-2">
                Email
              </label>
              <input
                id="email" autoComplete="username"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors"
                placeholder="admin@example.com"
                disabled={loading}
              />
            </div>

            {/* Password Field */}
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-white mb-2">
                Password
              </label>
              <input
                id="password" autoComplete="current-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 bg-[#1a1a1a] border border-gray-700 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-white focus:ring-1 focus:ring-white transition-colors"
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black font-semibold py-3 px-4 rounded-lg hover:bg-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Sign In'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
