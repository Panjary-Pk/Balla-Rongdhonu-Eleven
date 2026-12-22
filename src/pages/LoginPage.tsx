// ============================================================================
// BALLA RONGDHONU ELEVEN - LOGIN PAGE
// ============================================================================

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, Shield, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card, CardHeader, CardContent, CardFooter } from '../components/ui/Card';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../components/ui/Toast';

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export function LoginPage() {
  const navigate = useNavigate();
  const { login, isLoading: authLoading } = useAuth();
  const { toast } = useToast();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});

  const validateForm = () => {
    const newErrors: typeof errors = {};
    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = 'Enter a valid email address';
    }
    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    setIsLoading(true);
    setErrors({});

    try {
      await login(email, password);
      toast({
        type: 'success',
        title: 'Welcome back!',
        message: 'You have been signed in successfully.',
      });
      navigate('/admin', { replace: true });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : 'Login failed';
      if (message.includes('auth/invalid-credential') || message.includes('auth/wrong-password')) {
        setErrors({ general: 'Invalid email or password' });
      } else if (message.includes('auth/user-not-found')) {
        setErrors({ general: 'No account found with this email' });
      } else if (message.includes('auth/too-many-requests')) {
        setErrors({ general: 'Too many attempts. Please try again later.' });
      } else {
        setErrors({ general: message });
      }
      toast({
        type: 'error',
        title: 'Login Failed',
        message: errors.general || 'Please check your credentials',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center justify-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-brand-sky to-brand-purple flex items-center justify-center">
              <Zap className="w-8 h-8 text-white" />
            </div>
            <span className="text-2xl font-bold text-text-primary">Balla Rongdhonu Eleven</span>
          </Link>
          <p className="text-text-secondary">Admin Panel - Sign in to continue</p>
        </div>

        {/* Login Card */}
        <Card variant="elevated">
          <CardHeader className="text-center pb-2">
            <Shield className="w-12 h-12 mx-auto mb-4 text-brand-sky" />
            <h2 className="text-xl font-bold text-text-primary">Admin Login</h2>
            <p className="text-text-secondary mt-1">Enter your credentials to access the dashboard</p>
          </CardHeader>

          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {errors.general && (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-brand-red/10 border border-brand-red/30 text-brand-red text-sm animate-fade-in" role="alert">
                  <AlertCircle className="w-4 h-4 flex-shrink-0" />
                  <span>{errors.general}</span>
                </div>
              )}

              <Input
                label="Email Address"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onBlur={() => validateForm()}
                error={errors.email}
                placeholder="admin@ballarongdhonu.com"
                autoComplete="email"
                autoFocus
                disabled={isLoading}
              />

              <div className="relative">
                <Input
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  onBlur={() => validateForm()}
                  error={errors.password}
                  placeholder="••••••••"
                  autoComplete="current-password"
                  disabled={isLoading}
                  rightIcon={
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="text-text-muted hover:text-text-primary"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  }
                />
              </div>

              <Button
                type="submit"
                className="w-full"
                size="lg"
                isLoading={isLoading || authLoading}
              >
                {isLoading || authLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>
          </CardContent>

          <CardFooter className="flex flex-col items-center gap-3 pt-6">
            <p className="text-sm text-text-muted">
              Only authorized administrators can access the dashboard.
            </p>
            <Link to="/" className="text-sm text-brand-sky hover:underline flex items-center gap-1">
              <Zap className="w-4 h-4" />
              Back to Home
            </Link>
          </CardFooter>
        </Card>

        {/* Info */}
        <div className="mt-8 text-center">
          <p className="text-xs text-text-muted">
            Balla Rongdhonu Eleven v1.0.0
            <br />
            Professional Cricket Scoring &amp; Tournament Management
          </p>
        </div>
      </div>
    </div>
  );
}