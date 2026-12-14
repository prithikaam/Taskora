import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, ArrowRight, Shield } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { Button } from '../../components/common/Button';
import { RoleBadge } from '../../components/common/Badge';
import { ROLE_HOME_PATHS } from '../../utils/permissions';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid work email address.'),
  password: z.string().min(4, 'Password must be at least 4 characters.'),
});

export function LoginPage() {
  const { login, switchDemoAccount, loading } = useAuth();
  const { users } = useAppData();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'elena.vance@taskora.io',
      password: 'password123',
    },
  });

  const onSubmit = async (values) => {
    setServerError('');
    try {
      const loggedIn = await login(values);
      addToast({ title: `Welcome back, ${loggedIn.name}`, variant: 'success' });
      navigate(ROLE_HOME_PATHS[loggedIn.role] || '/admin/overview');
    } catch (err) {
      setServerError(err?.message || 'Unable to sign in. Please verify your credentials.');
    }
  };

  const quickAccounts = [
    users.find((u) => u.role === 'admin'),
    users.find((u) => u.role === 'leader'),
    users.find((u) => u.role === 'member'),
  ].filter(Boolean);

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Sign in to TASKORA</h2>
        <p className="mt-1 text-sm text-slate-500">
          Access your organization workspace, team deliverables, and workflows.
        </p>
      </div>

      {serverError ? (
        <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs text-red-700">
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-slate-700">Work Email</label>
          <div className="relative mt-1">
            <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="email"
              {...register('email')}
              placeholder="name@company.com"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          {errors.email ? (
            <p className="mt-1 text-xs text-red-600">{errors.email.message}</p>
          ) : null}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700">Password</label>
          <div className="relative mt-1">
            <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="password"
              {...register('password')}
              placeholder="Enter password"
              className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-100"
            />
          </div>
          {errors.password ? (
            <p className="mt-1 text-xs text-red-600">{errors.password.message}</p>
          ) : null}
        </div>

        <Button type="submit" loading={loading} className="w-full">
          Sign In
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {/* Instant Role Preview Selector */}
      <div className="mt-6 border-t border-slate-200 pt-5">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
          <Shield className="h-3.5 w-3.5 text-indigo-600" />
          <span>Quick Role Demo Access</span>
        </div>
        <p className="mt-0.5 text-[11px] text-slate-500">
          Inspect each role-tailored dashboard experience immediately:
        </p>
        <div className="mt-3 space-y-2">
          {quickAccounts.map((acc) => (
            <button
              key={acc.id}
              type="button"
              onClick={() => {
                switchDemoAccount(acc);
                navigate(ROLE_HOME_PATHS[acc.role]);
              }}
              className="flex w-full items-center justify-between rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer"
            >
              <div>
                <p className="text-xs font-semibold text-slate-900">{acc.name}</p>
                <p className="text-[11px] text-slate-500">{acc.title}</p>
              </div>
              <RoleBadge role={acc.role} />
            </button>
          ))}
        </div>
      </div>

      <p className="mt-5 text-center text-xs text-slate-500">
        New organization member?{' '}
        <Link to="/register" className="font-semibold text-indigo-700 hover:text-indigo-800">
          Create an account
        </Link>
      </p>
    </div>
  );
}
