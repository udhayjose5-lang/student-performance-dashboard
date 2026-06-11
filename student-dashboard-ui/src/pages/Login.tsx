import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import './Login.css';

export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    setTimeout(() => {
      if (!email || !password || !name) {
        setError('Please fill in all fields');
        setIsLoading(false);
        return;
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        setError('Please enter a valid email address');
        setIsLoading(false);
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters');
        setIsLoading(false);
        return;
      }

      const success = login(email, password, name);
      if (!success) {
        setError('Login failed. Please check your credentials.');
      }
      setIsLoading(false);
    }, 800);
  };

  return (
    <div className="login-container">
      <div className="login-background">
        <div className="gradient-orb gradient-orb-1"></div>
        <div className="gradient-orb gradient-orb-2"></div>
      </div>

      <div className="login-wrapper">
        {/* Left Side - Branding */}
        <div className="login-branding">
          <div className="branding-content">
            <span className="branding-emoji">🎓</span>
            <h1 className="branding-title">EduMetrics AI</h1>
            <p className="branding-subtitle">SaaS Analytics Suite</p>
            <div className="branding-divider"></div>
            <p className="branding-description">
              Advanced student performance analytics and predictive insights powered by machine learning
            </p>
            <div className="features-list">
              <div className="feature-item">
                <span className="feature-icon">📊</span>
                <span>Real-time Analytics</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🔮</span>
                <span>Predictive Insights</span>
              </div>
              <div className="feature-item">
                <span className="feature-icon">🎯</span>
                <span>Performance Tracking</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Side - Form */}
        <div className="login-content">
          <div className="login-card">
            <form onSubmit={handleSubmit} className="login-form">
              <h2>Welcome Back</h2>
              <p className="login-subtitle">
                Sign in to your account
              </p>

              {/* Full Name */}
              <div className="form-group">
                <label htmlFor="name">Full Name</label>
                <input
                  id="name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Enter your full name"
                  disabled={isLoading}
                  className="form-input"
                  autoComplete="name"
                />
              </div>

              {/* Email */}
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email"
                  disabled={isLoading}
                  className="form-input"
                  autoComplete="email"
                  inputMode="email"
                />
              </div>

              {/* Password */}
              <div className="form-group">
                <label htmlFor="password">Password</label>
                <input
                  id="password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password (min 6 characters)"
                  disabled={isLoading}
                  className="form-input"
                  autoComplete="password"
                />
              </div>

              {/* Error Message */}
              {error && <div className="error-message">{error}</div>}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isLoading}
                className="login-button"
              >
                {isLoading ? (
                  <>
                    <span className="spinner"></span>
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </button>

              {/* Demo Credentials */}
              <div className="demo-section">
                <p className="demo-label">Demo Credentials:</p>
                <div className="demo-grid">
                  <div className="demo-item">
                    <span className="demo-key">Email:</span>
                    <span className="demo-value">demo@edumetrics.com</span>
                  </div>
                  <div className="demo-item">
                    <span className="demo-key">Password:</span>
                    <span className="demo-value">demo123</span>
                  </div>
                  <div className="demo-item">
                    <span className="demo-key">Name:</span>
                    <span className="demo-value">Demo Admin</span>
                  </div>
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="login-footer">
              <p>
                © 2024 EduMetrics AI | 
                <a href="#"> Privacy Policy</a> | 
                <a href="#"> Terms</a>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
