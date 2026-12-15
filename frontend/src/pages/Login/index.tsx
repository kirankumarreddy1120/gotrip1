import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import apiClient from '../../lib/apiClient';
import { getRoleRedirectPath } from '../../lib/roleRedirect';

interface LoginFormValues {
  email: string;
  password: string;
}

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: ''
    }
  });

  async function onSubmit(values: LoginFormValues) {
    setError('');
    setIsSubmitting(true);

    try {
      const response = await apiClient.post('/auth/login', {
        email: values.email,
        password: values.password
      });

      const accessToken = response.data?.data?.accessToken || response.data?.accessToken;
      const refreshToken = response.data?.data?.refreshToken || response.data?.refreshToken;
      const user = response.data?.user;

      if (!accessToken || !user) {
        setError('Unable to sign in right now.');
        return;
      }

      const loginState = location.state as {
        redirectTo?: string;
        bookingState?: Record<string, unknown>;
        role?: string;
        explicitRoleSignIn?: boolean;
      } | null;

      if (loginState?.explicitRoleSignIn && loginState.role) {
        const accountRole = user.role?.toString().toLowerCase();
        const selectedRole = loginState.role.toLowerCase();
        if (accountRole !== selectedRole) {
          setError(`This account is registered as ${accountRole || 'another role'}. Choose the matching sign-in option.`);
          return;
        }
      }

      login(user, accessToken, refreshToken);

      if (loginState?.redirectTo) {
        navigate(loginState.redirectTo, { state: loginState.bookingState });
        return;
      }

      if (loginState?.explicitRoleSignIn) {
        navigate(getRoleRedirectPath(user.role));
        return;
      }

      navigate('/');
    } catch (err: any) {
      const message = err?.response?.data?.error?.message || err?.response?.data?.message || 'Invalid email or password.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-100 p-6">
      <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg">
        <h1 className="text-2xl font-semibold">Welcome back</h1>
        <p className="mt-2 text-sm text-slate-500">Sign in to continue your GoTrip experience.</p>
        <form className="mt-6 space-y-4" onSubmit={handleSubmit(onSubmit)}>
          <div>
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Email"
              type="email"
              {...register('email', {
                required: 'Email is required',
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: 'Enter a valid email address'
                }
              })}
            />
            {errors.email ? <p className="mt-2 text-sm text-red-600">{errors.email.message}</p> : null}
          </div>
          <div>
            <input
              className="w-full rounded-lg border border-slate-300 px-4 py-3 outline-none focus:ring-2 focus:ring-cyan-500"
              placeholder="Password"
              type="password"
              {...register('password', {
                required: 'Password is required',
                minLength: {
                  value: 6,
                  message: 'Password must be at least 6 characters'
                }
              })}
            />
            {errors.password ? <p className="mt-2 text-sm text-red-600">{errors.password.message}</p> : null}
          </div>
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            className="w-full rounded-lg bg-cyan-600 px-4 py-3 font-medium text-white transition hover:bg-cyan-700 disabled:cursor-not-allowed disabled:opacity-70"
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
      </div>
    </main>
  );
}
