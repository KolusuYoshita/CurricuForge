import React, { useState } from 'react';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { BookOpen, ArrowLeft, Mail, Check } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { authService } from '../services';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import toast from 'react-hot-toast';

const forgotSchema = z.object({ email: z.string().email() });
const resetSchema = z.object({
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, { message: 'Passwords do not match', path: ['confirmPassword'] });

export const ForgotPasswordPage: React.FC = () => {
  const [sent, setSent] = useState(false);
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = async (data: { email: string }) => {
    try {
      await authService.forgotPassword(data.email);
      setSent(true);
    } catch { toast.error('Failed to send email'); }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link to="/login" className="inline-flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6">
            <ArrowLeft size={16} /> Back to login
          </Link>
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center">
              {sent ? <Check size={24} className="text-white" /> : <Mail size={24} className="text-white" />}
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">{sent ? 'Check your email' : 'Forgot password?'}</h1>
          <p className="text-gray-500 text-sm mt-1">
            {sent ? "We've sent a password reset link to your email" : 'Enter your email to receive a reset link'}
          </p>
        </div>

        {!sent && (
          <div className="card">
            <form onSubmit={handleSubmit(onSubmit as any)} className="space-y-4">
              <div>
                <label className="label">Email address</label>
                <input type="email" {...register('email')} className="input" placeholder="you@example.com" />
                {errors.email && <p className="text-red-500 text-xs mt-1">{String(errors.email.message)}</p>}
              </div>
              <Button type="submit" className="w-full justify-center" loading={isSubmitting}>Send Reset Link</Button>
            </form>
          </div>
        )}

        {sent && (
          <div className="card text-center">
            <Alert type="success" message="If that email exists, you'll receive a reset link shortly." className="mb-4" />
            <Link to="/login" className="btn-primary w-full justify-center">Back to Login</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export const ResetPasswordPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = async (data: any) => {
    try {
      await authService.resetPassword(token, data.password);
      toast.success('Password reset successfully!');
      navigate('/login');
    } catch { toast.error('Reset failed. Link may be expired.'); }
  };

  if (!token) return <div className="p-8 text-center text-gray-500">Invalid reset link</div>;

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 via-white to-purple-50 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-12 h-12 bg-primary-600 rounded-2xl flex items-center justify-center">
              <BookOpen size={24} className="text-white" />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Reset your password</h1>
        </div>
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div>
              <label className="label">New Password</label>
              <input type="password" {...register('password')} className="input" />
              {errors.password && <p className="text-red-500 text-xs mt-1">{String(errors.password.message)}</p>}
            </div>
            <div>
              <label className="label">Confirm Password</label>
              <input type="password" {...register('confirmPassword')} className="input" />
              {errors.confirmPassword && <p className="text-red-500 text-xs mt-1">{String(errors.confirmPassword.message)}</p>}
            </div>
            <Button type="submit" className="w-full justify-center" loading={isSubmitting}>Reset Password</Button>
          </form>
        </div>
      </div>
    </div>
  );
};
