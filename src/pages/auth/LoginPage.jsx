import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Lock, Mail, ArrowRight, Shield, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { IS_AUTH_MOCK_MODE } from '../../services/apiClient';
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
      email: IS_AUTH_MOCK_MODE ? 'elena.vance@taskora.io' : '',
      password: IS_AUTH_MOCK_MODE ? 'password123' : '',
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
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.28)] sm:p-8">
      <div className="mb-7">
        <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          Secure workspace access
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">Welcome back</h2>
        <p className="mt-2 text-sm leading-5 text-slate-500">
          Sign in to continue to your Taskora workspace.
        </p>
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="login-email" className="block text-xs font-semibold text-slate-700">
            Work email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="login-email"
              type="email"
              autoComplete="username"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'login-email-error' : undefined}
              {...register('email')}
              placeholder="name@company.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          {errors.email ? (
            <p id="login-email-error" className="mt-1.5 text-xs text-red-600">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="login-password" className="block text-xs font-semibold text-slate-700">
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="login-password"
              type="password"
              autoComplete="current-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'login-password-error' : undefined}
              {...register('password')}
              placeholder="Enter your password"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          {errors.password ? (
            <p id="login-password-error" className="mt-1.5 text-xs text-red-600">
              {errors.password.message}
            </p>
          ) : null}
        </div>

        <Button
          type="submit"
          size="lg"
          loading={loading}
          className="mt-1 h-11 w-full rounded-xl shadow-md shadow-indigo-200/70"
        >
          Sign in
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      {IS_AUTH_MOCK_MODE ? (
        <section
          aria-labelledby="demo-access-heading"
          className="mt-6 border-t border-slate-100 pt-5"
        >
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h3 id="demo-access-heading" className="text-xs font-semibold text-slate-800">
                Explore a demo role
              </h3>
              <p className="mt-0.5 text-[11px] text-slate-500">
                Open a role-specific workspace instantly.
              </p>
            </div>
          </div>

          <div className="mt-3 space-y-2">
            {quickAccounts.map((account) => (
              <button
                key={account.id}
                type="button"
                onClick={() => {
                  switchDemoAccount(account);
                  navigate(ROLE_HOME_PATHS[account.role]);
                }}
                aria-label={`Open ${account.role} demo as ${account.name}`}
                className="group flex w-full items-center justify-between rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-100"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-semibold text-slate-900">{account.name}</p>
                  <p className="mt-0.5 truncate text-[11px] text-slate-500">{account.title}</p>
                </div>
                <div className="ml-3 flex shrink-0 items-center gap-2">
                  <RoleBadge role={account.role} />
                  <ArrowRight className="h-3.5 w-3.5 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-indigo-500" />
                </div>
              </button>
            ))}
          </div>
        </section>
      ) : null}

      <p className="mt-5 text-center text-xs text-slate-500">
        New to your organization?{' '}
        <Link to="/register" className="font-semibold text-indigo-700 hover:text-indigo-800">
          Create an account
        </Link>
      </p>
    </div>
  );
}
