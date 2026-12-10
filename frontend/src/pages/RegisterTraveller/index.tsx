import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/forms/AuthFormCard';
import InputField from '../../components/forms/InputField';
import { useAuth } from '../../hooks/useAuth';
import { useFormValidation } from '../../hooks/useFormValidation';
import apiClient from '../../lib/apiClient';
import { getRoleRedirectPath } from '../../lib/roleRedirect';

export default function TravellerRegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { values, errors, updateField, validate } = useFormValidation({
    fullName: '',
    email: '',
    password: '',
    phone: ''
  });

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const isValid = validate({
      fullName: (value) => (value.trim() ? '' : 'Full name is required'),
      email: (value) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? '' : 'Enter a valid email'),
      password: (value) => (value.length >= 8 ? '' : 'Password must be at least 8 characters'),
      phone: (value) => (value.trim() ? '' : 'Phone number is required')
    });

    if (!isValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await apiClient.post('/auth/register/traveller', {
        name: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone
      });
      const accessToken = response.data?.data?.accessToken || response.data?.accessToken;
      const refreshToken = response.data?.data?.refreshToken || response.data?.refreshToken;
      const user = response.data?.user;
      login(user, accessToken, refreshToken);
      navigate(getRoleRedirectPath(user?.role));
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || err?.response?.data?.message || 'Unable to create your account right now.');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10 sm:px-6 lg:px-8">
      <AuthFormCard
        title="Traveller Registration"
        subtitle="Join GoTrip India and book unforgettable stays, rides, and guided experiences."
        onSubmit={handleSubmit}
        submitLabel="Create Traveller Account"
        error={error}
        isSubmitting={isSubmitting}
      >
        <InputField label="Full Name" name="fullName" value={values.fullName} onChange={(value) => updateField('fullName', value)} error={errors.fullName} required />
        <InputField label="Email" name="email" type="email" value={values.email} onChange={(value) => updateField('email', value)} error={errors.email} required />
        <InputField label="Phone" name="phone" value={values.phone} onChange={(value) => updateField('phone', value)} error={errors.phone} required />
        <InputField label="Password" name="password" type="password" value={values.password} onChange={(value) => updateField('password', value)} error={errors.password} required />
      </AuthFormCard>
    </main>
  );
}
