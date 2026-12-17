import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { User, Mail, Lock, ArrowRight, Sparkles } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAppData } from '../../context/AppDataContext';
import { useToast } from '../../context/ToastContext';
import { IS_AUTH_MOCK_MODE } from '../../services/apiClient';
import { Button } from '../../components/common/Button';
import { ROLE_HOME_PATHS } from '../../utils/permissions';

const registerSchema = z.object({
  name: z.string().min(2, 'Full name is required.'),
  email: z.string().email('Enter a valid work email.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
  role: z.enum(['admin', 'leader', 'member']),
  departmentId: z.string().min(1, 'Select a department.'),
});

export function RegisterPage() {
  const { register: registerAccount, loading } = useAuth();
  const { departments } = useAppData();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      role: 'member',
      departmentId: departments[0]?.id || 'dept-hr',
    },
  });

  const onSubmit = async (values) => {
    setError('');
    try {
      const created = await registerAccount(values);
      addToast({ title: `Account created for ${created.name}`, variant: 'success' });
      navigate(ROLE_HOME_PATHS[created.role] || '/member/overview');
    } catch (err) {
      setError(err?.message || 'Registration failed.');
    }
  };

  return (
    <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-30px_rgba(15,23,42,0.28)] sm:p-8">
      <div className="mb-6">
        <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-indigo-700">
          <Sparkles className="h-3.5 w-3.5" />
          Set up your account
        </div>
        <h2 className="text-2xl font-bold tracking-tight text-slate-950">Create your account</h2>
        <p className="mt-2 text-sm leading-5 text-slate-500">
          Join your organization and start organizing work in Taskora.
        </p>
      </div>

      {error ? (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {error}
        </div>
      ) : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label htmlFor="register-name" className="block text-xs font-semibold text-slate-700">
            Full name
          </label>
          <div className="relative mt-1.5">
            <User className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="register-name"
              type="text"
              autoComplete="name"
              aria-invalid={Boolean(errors.name)}
              aria-describedby={errors.name ? 'register-name-error' : undefined}
              {...register('name')}
              placeholder="Jordan Rivera"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          {errors.name ? (
            <p id="register-name-error" className="mt-1.5 text-xs text-red-600">
              {errors.name.message}
            </p>
          ) : null}
        </div>

        <div>
          <label htmlFor="register-email" className="block text-xs font-semibold text-slate-700">
            Work email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="register-email"
              type="email"
              autoComplete="email"
              aria-invalid={Boolean(errors.email)}
              aria-describedby={errors.email ? 'register-email-error' : undefined}
              {...register('email')}
              placeholder="jordan.rivera@company.com"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          {errors.email ? (
            <p id="register-email-error" className="mt-1.5 text-xs text-red-600">
              {errors.email.message}
            </p>
          ) : null}
        </div>

        <div className={`grid grid-cols-1 gap-3 ${IS_AUTH_MOCK_MODE ? 'sm:grid-cols-2' : ''}`}>
          {IS_AUTH_MOCK_MODE ? (
            <div>
              <label htmlFor="register-role" className="block text-xs font-semibold text-slate-700">
                Role
              </label>
              <select
                id="register-role"
                aria-invalid={Boolean(errors.role)}
                aria-describedby={errors.role ? 'register-role-error' : undefined}
                {...register('role')}
                className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
              >
                <option value="member">Team Member</option>
                <option value="leader">Team Leader</option>
                <option value="admin">Admin</option>
              </select>
              {errors.role ? (
                <p id="register-role-error" className="mt-1.5 text-xs text-red-600">
                  {errors.role.message}
                </p>
              ) : null}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="register-department"
              className="block text-xs font-semibold text-slate-700"
            >
              Department
            </label>
            <select
              id="register-department"
              aria-invalid={Boolean(errors.departmentId)}
              aria-describedby={errors.departmentId ? 'register-department-error' : undefined}
              {...register('departmentId')}
              className="mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 px-3 text-sm text-slate-900 outline-none transition focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            >
              {departments.map((department) => (
                <option key={department.id} value={department.id}>
                  {department.name}
                </option>
              ))}
            </select>
            {errors.departmentId ? (
              <p id="register-department-error" className="mt-1.5 text-xs text-red-600">
                {errors.departmentId.message}
              </p>
            ) : null}
          </div>
        </div>

        <div>
          <label
            htmlFor="register-password"
            className="block text-xs font-semibold text-slate-700"
          >
            Password
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
            <input
              id="register-password"
              type="password"
              autoComplete="new-password"
              aria-invalid={Boolean(errors.password)}
              aria-describedby={errors.password ? 'register-password-error' : undefined}
              {...register('password')}
              placeholder="Minimum 8 characters"
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/60 pl-10 pr-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:bg-white focus:ring-4 focus:ring-indigo-100"
            />
          </div>
          {errors.password ? (
            <p id="register-password-error" className="mt-1.5 text-xs text-red-600">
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
          Create account
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-indigo-700 hover:text-indigo-800">
          Sign in
        </Link>
      </p>
    </div>
  );
}
