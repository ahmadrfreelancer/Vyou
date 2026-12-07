import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Navbar } from '../../components/layout/Navbar';
import { apiRequest } from '../../services/api';
import { useAuth, useToast } from '../../context/AuthContext';
import { Button } from '../../components/common/UI';

const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof loginSchema>>({
    resolver: zodResolver(loginSchema),
  });

  const onSubmit = async (values: z.infer<typeof loginSchema>) => {
    setServerError('');
    try {
      const res = await apiRequest<{ user: { role: string } }>('/auth/login', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await refreshSession();
      toast('Welcome back to vYou');
      const role = res.data.user.role;
      navigate(role === 'admin' ? '/admin' : role === 'client' ? '/client/dashboard' : '/freelancer/dashboard');
    } catch (err: any) {
      setServerError(err.message || 'Invalid credentials');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17152F]">Sign In to vYou</h1>
            <p className="text-sm text-[#73778A] mt-1">Access your avatar studio, projects, and marketplace workspace.</p>
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-[#DC5353]/10 border border-[#DC5353]/25 text-xs font-medium text-[#DC5353]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label htmlFor="login-email" className="block text-xs font-semibold text-[#17152F] mb-1.5">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm focus:border-[#5146E5] focus:outline-none"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-xs text-[#DC5353] mt-1">{errors.email.message}</p>}
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="login-password" className="block text-xs font-semibold text-[#17152F]">
                  Password
                </label>
                <Link to="/forgot-password" className="text-xs font-semibold text-[#5146E5] hover:underline">
                  Forgot password?
                </Link>
              </div>
              <input
                id="login-password"
                type="password"
                {...register('password')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm focus:border-[#5146E5] focus:outline-none"
                placeholder="Enter your password"
              />
              {errors.password && <p className="text-xs text-[#DC5353] mt-1">{errors.password.message}</p>}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Signing In...' : 'Sign In'}
            </Button>
          </form>

          {import.meta.env.DEV && (
            <div className="pt-4 border-t border-[#E7E9F0] space-y-2">
              <div className="text-[11px] font-semibold text-[#73778A]">Demo Seed Accounts (Dev Preview)</div>
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'freelancer@vyou.dev');
                    setValue('password', 'DemoVyou2026!');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E9F0] hover:bg-[#F8F9FC] text-xs font-semibold text-[#17152F] cursor-pointer"
                >
                  Freelancer
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'client@vyou.dev');
                    setValue('password', 'DemoVyou2026!');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E9F0] hover:bg-[#F8F9FC] text-xs font-semibold text-[#17152F] cursor-pointer"
                >
                  Client
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setValue('email', 'admin@vyou.dev');
                    setValue('password', 'AdminVyou2026!');
                  }}
                  className="px-2.5 py-1.5 rounded-lg border border-[#E7E9F0] hover:bg-[#F8F9FC] text-xs font-semibold text-[#17152F] cursor-pointer"
                >
                  Admin
                </button>
              </div>
            </div>
          )}

          <p className="text-center text-xs text-[#73778A]">
            New to vYou?{' '}
            <Link to="/register" className="font-semibold text-[#5146E5] hover:underline">
              Create an account
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

const registerSchema = z
  .object({
    fullName: z.string().min(2, 'Full name must be at least 2 characters'),
    username: z
      .string()
      .min(3, 'Username must be at least 3 characters')
      .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only'),
    email: z.string().email('Enter a valid email address'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string(),
    accountType: z.enum(['freelancer', 'client']),
    termsAccepted: z.boolean().refine((v) => v === true, 'You must accept the terms'),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { refreshSession } = useAuth();
  const { toast } = useToast();
  const [serverError, setServerError] = useState('');

  const {
    register,
    watch,
    setValue,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<z.infer<typeof registerSchema>>({
    resolver: zodResolver(registerSchema),
    defaultValues: { accountType: 'freelancer', termsAccepted: false },
  });

  const accountType = watch('accountType');

  const onSubmit = async (values: z.infer<typeof registerSchema>) => {
    setServerError('');
    try {
      await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(values),
      });
      await refreshSession();
      toast('Account created! Let’s set up your profile.');
      navigate(values.accountType === 'freelancer' ? '/freelancer/onboarding' : '/client/dashboard');
    } catch (err: any) {
      setServerError(err.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-6">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#17152F]">Create Your vYou Account</h1>
            <p className="text-sm text-[#73778A] mt-1">Choose your marketplace role to get started.</p>
          </div>

          {serverError && (
            <div className="p-3 rounded-xl bg-[#DC5353]/10 border border-[#DC5353]/25 text-xs font-medium text-[#DC5353]">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              {(['freelancer', 'client'] as const).map((role) => (
                <button
                  key={role}
                  type="button"
                  onClick={() => setValue('accountType', role)}
                  className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                    accountType === role ? 'border-[#5146E5] bg-[#EEEDFF]/60' : 'border-[#E7E9F0] hover:bg-[#F8F9FC]'
                  }`}
                >
                  <div className="text-sm font-bold text-[#17152F] capitalize">I am a {role}</div>
                  <div className="text-xs text-[#73778A] mt-0.5">
                    {role === 'freelancer' ? 'Build avatar & offer skills' : 'Post projects & hire talent'}
                  </div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-fullname" className="block text-xs font-semibold text-[#17152F] mb-1">
                  Full Name
                </label>
                <input
                  id="reg-fullname"
                  type="text"
                  {...register('fullName')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
                {errors.fullName && <p className="text-xs text-[#DC5353] mt-1">{errors.fullName.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-username" className="block text-xs font-semibold text-[#17152F] mb-1">
                  Username
                </label>
                <input
                  id="reg-username"
                  type="text"
                  {...register('username')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
                {errors.username && <p className="text-xs text-[#DC5353] mt-1">{errors.username.message}</p>}
              </div>
            </div>

            <div>
              <label htmlFor="reg-email" className="block text-xs font-semibold text-[#17152F] mb-1">
                Email Address
              </label>
              <input
                id="reg-email"
                type="email"
                {...register('email')}
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
              />
              {errors.email && <p className="text-xs text-[#DC5353] mt-1">{errors.email.message}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="reg-password" className="block text-xs font-semibold text-[#17152F] mb-1">
                  Password
                </label>
                <input
                  id="reg-password"
                  type="password"
                  {...register('password')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
                {errors.password && <p className="text-xs text-[#DC5353] mt-1">{errors.password.message}</p>}
              </div>

              <div>
                <label htmlFor="reg-confirm" className="block text-xs font-semibold text-[#17152F] mb-1">
                  Confirm Password
                </label>
                <input
                  id="reg-confirm"
                  type="password"
                  {...register('confirmPassword')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
                />
                {errors.confirmPassword && <p className="text-xs text-[#DC5353] mt-1">{errors.confirmPassword.message}</p>}
              </div>
            </div>

            <label className="flex items-start gap-2.5 text-xs text-[#73778A] cursor-pointer">
              <input type="checkbox" {...register('termsAccepted')} className="mt-0.5 rounded border-[#E7E9F0]" />
              <span>I accept the vYou platform terms of service and marketplace conduct guidelines.</span>
            </label>
            {errors.termsAccepted && <p className="text-xs text-[#DC5353]">{errors.termsAccepted.message}</p>}

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-[#73778A]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[#5146E5] hover:underline">
              Sign In
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
};

export const ForgotPasswordPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [result, setResult] = useState<{ message: string; devResetToken?: string } | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiRequest<{ devResetToken?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setResult({ message: res.message, devResetToken: res.data?.devResetToken });
    } catch (err: any) {
      setResult({ message: err.message || 'Unable to process request' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#17152F]">Forgot Password</h1>
          <p className="text-sm text-[#73778A]">
            Enter your account email to generate a secure password reset token.
          </p>
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Generating Token...' : 'Request Password Reset'}
            </Button>
          </form>
          {result && (
            <div className="p-3.5 rounded-xl bg-[#EEEDFF] text-xs text-[#17152F] space-y-2">
              <p className="font-semibold">{result.message}</p>
              {result.devResetToken && (
                <div>
                  <span className="text-[#73778A]">Dev Token: </span>
                  <code className="font-mono-tabular break-all">{result.devResetToken}</code>
                  <div className="mt-2">
                    <Link
                      to={`/reset-password?token=${result.devResetToken}`}
                      className="font-semibold text-[#5146E5] underline"
                    >
                      Continue to Reset Password
                    </Link>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [token, setToken] = useState(params.get('token') || '');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, password, confirmPassword }),
      });
      toast('Password reset successfully');
      navigate('/login');
    } catch (err: any) {
      setError(err.message || 'Reset failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F8F9FC] flex flex-col">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md bg-white border border-[#E7E9F0] rounded-2xl p-7 space-y-5">
          <h1 className="font-display text-2xl font-bold text-[#17152F]">Reset Password</h1>
          {error && <div className="p-3 rounded-xl bg-[#DC5353]/10 text-xs text-[#DC5353]">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-4">
            <input
              type="text"
              required
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Reset token"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="New password (8+ chars)"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm new password"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#E7E9F0] text-sm"
            />
            <Button type="submit" disabled={loading} className="w-full">
              {loading ? 'Updating...' : 'Update Password'}
            </Button>
          </form>
        </div>
      </main>
    </div>
  );
};
