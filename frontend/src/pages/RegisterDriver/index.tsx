import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import AuthFormCard from '../../components/forms/AuthFormCard';
import InputField from '../../components/forms/InputField';
import SelectField from '../../components/forms/SelectField';
import { useAuth } from '../../hooks/useAuth';
import { useFormValidation } from '../../hooks/useFormValidation';
import apiClient from '../../lib/apiClient';
import { getRoleRedirectPath } from '../../lib/roleRedirect';

export default function DriverRegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { values, errors, updateField, validate } = useFormValidation({
    fullName: '',
    email: '',
    password: '',
    phone: '',
    vehicleType: 'Sedan'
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
      const response = await apiClient.post('/auth/register/driver', {
        name: values.fullName,
        email: values.email,
        password: values.password,
        phone: values.phone,
        driverId: `DRV-${Date.now()}`,
        licenseNumber: `LIC-${Date.now()}`,
        vehicleNumber: `KA-${Math.floor(1000 + Math.random() * 9000)}`,
        vehicleType: values.vehicleType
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
        title="Driver Registration"
        subtitle="Register as a trusted cab driver and connect with travelers across the region."
        onSubmit={handleSubmit}
        submitLabel="Create Driver Account"
        error={error}
        isSubmitting={isSubmitting}
      >
        <InputField label="Full Name" name="fullName" value={values.fullName} onChange={(value) => updateField('fullName', value)} error={errors.fullName} required />
        <InputField label="Email" name="email" type="email" value={values.email} onChange={(value) => updateField('email', value)} error={errors.email} required />
        <InputField label="Phone" name="phone" value={values.phone} onChange={(value) => updateField('phone', value)} error={errors.phone} required />
        <InputField label="Password" name="password" type="password" value={values.password} onChange={(value) => updateField('password', value)} error={errors.password} required />
        <SelectField
          label="Vehicle Type"
          name="vehicleType"
          value={values.vehicleType}
          onChange={(value) => updateField('vehicleType', value)}
          options={[{ label: 'Sedan', value: 'Sedan' }, { label: 'SUV', value: 'SUV' }, { label: 'Tempo', value: 'Tempo' }]}
        />
      </AuthFormCard>
    </main>
  );
}
