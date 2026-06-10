import React, { useState } from 'react';
import {
  User, Mail, Save, Key, Shield, Calendar, Hash,
  CheckCircle, AlertCircle, Eye, EyeOff
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import Button from '../components/ui/Button';
import Alert from '../components/ui/Alert';
import { authService } from '../services';
import toast from 'react-hot-toast';
import { formatDate } from '../utils/helpers';

const profileSchema = z.object({ fullName: z.string().min(2).max(100) });
const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Required'),
  newPassword: z.string().min(8).regex(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])/,
    'Must contain uppercase, lowercase, number & special character'
  ),
  confirmPassword: z.string(),
}).refine(d => d.newPassword === d.confirmPassword, {
  message: 'Passwords do not match',
  path: ['confirmPassword'],
});

const PasswordInput: React.FC<React.InputHTMLAttributes<HTMLInputElement> & { error?: string }> = ({ error, ...props }) => {
  const [show, setShow] = useState(false);
  return (
    <div>
      <div className="relative">
        <input {...props} type={show ? 'text' : 'password'} className="input pr-10" />
        <button type="button" onClick={() => setShow(s => !s)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
          {show ? <EyeOff size={15} /> : <Eye size={15} />}
        </button>
      </div>
      {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
    </div>
  );
};

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuth();
  const [pwdError, setPwdError] = useState('');

  const profileForm = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName || '' },
  });
  const pwdForm = useForm({ resolver: zodResolver(passwordSchema) });

  const onProfileSubmit = async (data: { fullName: string }) => {
    try { await updateProfile(data); }
    catch { toast.error('Update failed'); }
  };

  const onPasswordSubmit = async (data: any) => {
    setPwdError('');
    try {
      await authService.changePassword(data.currentPassword, data.newPassword);
      toast.success('Password updated successfully');
      pwdForm.reset();
    } catch (err: any) {
      setPwdError(err.response?.data?.message || 'Current password is incorrect');
    }
  };

  const initials = user?.fullName
    ?.split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase() || 'U';

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Profile Hero ── */}
      <div className="bg-gradient-to-br from-indigo-700 via-primary-600 to-purple-700 px-6 pt-8 pb-20">
        <div className="max-w-4xl mx-auto flex items-center gap-5">
          <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-white text-2xl font-extrabold flex-shrink-0 ring-4 ring-white/30">
            {initials}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white leading-tight">{user?.fullName}</h1>
            <p className="text-indigo-200 text-sm mt-0.5">{user?.email}</p>
            <span className="inline-block mt-2 text-xs font-semibold uppercase tracking-wide bg-white/20 text-white px-3 py-1 rounded-full capitalize">
              {user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* ── Content ── */}
      <div className="max-w-4xl mx-auto px-6 -mt-10 pb-16 space-y-5">

        {/* ── Personal Information ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-primary-100 rounded-lg flex items-center justify-center">
              <User size={15} className="text-primary-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm">Personal Information</h2>
              <p className="text-xs text-gray-400">Update your display name</p>
            </div>
          </div>

          <form onSubmit={profileForm.handleSubmit(onProfileSubmit)} className="px-6 py-6 space-y-5">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="label">Full Name</label>
                <input {...profileForm.register('fullName')} className="input" placeholder="Your full name" />
                {profileForm.formState.errors.fullName && (
                  <p className="text-red-500 text-xs mt-1">{profileForm.formState.errors.fullName.message}</p>
                )}
              </div>
              <div>
                <label className="label">Email Address</label>
                <div className="relative">
                  <input className="input bg-gray-50 cursor-not-allowed text-gray-500 pr-9" value={user?.email} disabled />
                  <Mail size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400" />
                </div>
                <p className="text-xs text-gray-400 mt-1">Email cannot be changed</p>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" icon={<Save size={15} />} loading={profileForm.formState.isSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </div>

        {/* ── Account Information ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
              <Shield size={15} className="text-indigo-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm">Account Information</h2>
              <p className="text-xs text-gray-400">Your account details and status</p>
            </div>
          </div>

          <div className="px-6 py-6 grid grid-cols-2 gap-6">
            {[
              {
                icon: <Hash size={14} className="text-gray-400" />,
                label: 'User ID',
                value: user?._id ? `#${String(user._id).slice(-8).toUpperCase()}` : '—',
              },
              {
                icon: <Shield size={14} className="text-gray-400" />,
                label: 'Role',
                value: <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                  user?.role === 'admin' ? 'bg-yellow-100 text-yellow-800' : 'bg-primary-100 text-primary-700'
                }`}>{user?.role}</span>,
              },
              {
                icon: <Calendar size={14} className="text-gray-400" />,
                label: 'Member Since',
                value: user?.createdAt ? formatDate(user.createdAt) : '—',
              },
              {
                icon: <CheckCircle size={14} className="text-green-500" />,
                label: 'Account Status',
                value: <span className="inline-flex items-center gap-1.5 text-sm text-green-700 font-medium"><span className="w-1.5 h-1.5 rounded-full bg-green-500" />Active</span>,
              },
            ].map(row => (
              <div key={row.label} className="flex items-start gap-3">
                <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                  {row.icon}
                </div>
                <div>
                  <p className="text-xs text-gray-400 font-medium">{row.label}</p>
                  <div className="text-sm font-semibold text-gray-800 mt-0.5">{row.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── Change Password ── */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="flex items-center gap-3 px-6 py-4 border-b border-gray-100 bg-gray-50/60">
            <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
              <Key size={15} className="text-orange-600" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 text-sm">Change Password</h2>
              <p className="text-xs text-gray-400">Update your account password</p>
            </div>
          </div>

          <form onSubmit={pwdForm.handleSubmit(onPasswordSubmit)} className="px-6 py-6 space-y-5">
            {pwdError && <Alert type="error" message={pwdError} onClose={() => setPwdError('')} />}

            <div>
              <label className="label">Current Password</label>
              <PasswordInput
                {...pwdForm.register('currentPassword')}
                placeholder="Enter current password"
                error={String(pwdForm.formState.errors.currentPassword?.message || '')}
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="label">New Password</label>
                <PasswordInput
                  {...pwdForm.register('newPassword')}
                  placeholder="Min 8 chars"
                  error={String(pwdForm.formState.errors.newPassword?.message || '')}
                />
              </div>
              <div>
                <label className="label">Confirm New Password</label>
                <PasswordInput
                  {...pwdForm.register('confirmPassword')}
                  placeholder="Repeat new password"
                  error={String(pwdForm.formState.errors.confirmPassword?.message || '')}
                />
              </div>
            </div>

            {/* Password rules hint */}
            <div className="bg-gray-50 rounded-xl p-3 flex flex-wrap gap-x-4 gap-y-1">
              {['8+ characters', 'Uppercase letter', 'Lowercase letter', 'Number', 'Special character'].map(rule => (
                <span key={rule} className="flex items-center gap-1.5 text-xs text-gray-500">
                  <AlertCircle size={11} className="text-gray-300" /> {rule}
                </span>
              ))}
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="secondary" icon={<Key size={15} />} loading={pwdForm.formState.isSubmitting}>
                Update Password
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
