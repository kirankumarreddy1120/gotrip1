import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View, StyleSheet, ScrollView } from 'react-native';
import { Text } from 'react-native-paper';
import { AuthShell, Button, Input } from '../../components';
import { authService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { RegisterPayload } from '../../types';

interface RegisterFormValues extends RegisterPayload {
  confirmPassword: string;
}

interface RegisterScreenProps {
  onNavigateToLogin: () => void;
  onRegisterSuccess: () => void;
}

export function RegisterScreen({ onNavigateToLogin, onRegisterSuccess }: RegisterScreenProps) {
  const { signIn } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<RegisterFormValues>({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      phone: '',
      role: 'traveller'
    }
  });

  const onSubmit = async (values: RegisterFormValues) => {
    setError('');
    setIsSubmitting(true);

    try {
      const response = await authService.register({
        name: values.name,
        email: values.email,
        password: values.password,
        phone: values.phone,
        role: values.role
      });

      const accessToken = response?.data?.accessToken || response?.accessToken;
      const refreshToken = response?.data?.refreshToken || response?.refreshToken;
      const user = response?.user;

      if (!accessToken || !user) {
        throw new Error('Unable to create your account.');
      }

      await signIn(user, accessToken, refreshToken);
      onRegisterSuccess();
    } catch (err: any) {
      const message = err?.response?.data?.error?.message || err?.response?.data?.message || err.message || 'Unable to register. Please try again.';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join GoTrip India as a traveller, driver, or guide."
      footer={
        <Text style={styles.footerText}>
          Already have an account? <Text style={styles.link} onPress={onNavigateToLogin}>Sign in</Text>
        </Text>
      }
    >
      <ScrollView contentContainerStyle={styles.scrollContainer} showsVerticalScrollIndicator={false}>
        <View style={styles.form}>
          <Controller
            control={control}
            name="name"
            rules={{
              required: 'Full name is required',
              minLength: { value: 2, message: 'Full name must be at least 2 characters' }
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Full name" value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.name)} />
            )}
          />
          {errors.name ? <Text style={styles.errorText}>{errors.name.message}</Text> : null}

          <Controller
            control={control}
            name="email"
            rules={{
              required: 'Email is required',
              pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' }
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Email" keyboardType="email-address" value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.email)} />
            )}
          />
          {errors.email ? <Text style={styles.errorText}>{errors.email.message}</Text> : null}

          <Controller
            control={control}
            name="phone"
            rules={{
              required: 'Phone number is required',
              pattern: { value: /^\+?[\d\s()-]{7,15}$/, message: 'Enter a valid phone number' }
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Phone" keyboardType="phone-pad" value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.phone)} />
            )}
          />
          {errors.phone ? <Text style={styles.errorText}>{errors.phone.message}</Text> : null}

          <Controller
            control={control}
            name="password"
            rules={{
              required: 'Password is required',
              minLength: { value: 6, message: 'Password must be at least 6 characters' }
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Password" secureTextEntry value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.password)} />
            )}
          />
          {errors.password ? <Text style={styles.errorText}>{errors.password.message}</Text> : null}

          <Controller
            control={control}
            name="confirmPassword"
            rules={{
              required: 'Please confirm your password',
              validate: (value, formValues) => value === formValues.password || 'Passwords do not match'
            }}
            render={({ field: { onChange, onBlur, value } }) => (
              <Input label="Confirm password" secureTextEntry value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.confirmPassword)} />
            )}
          />
          {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword.message}</Text> : null}

          {error ? <Text style={styles.errorText}>{error}</Text> : null}

          <Button label={isSubmitting ? 'Creating account...' : 'Create account'} onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} />
        </View>
      </ScrollView>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    paddingBottom: 16
  },
  form: {
    gap: 14
  },
  footerText: {
    textAlign: 'center',
    color: '#64748b'
  },
  link: {
    color: '#0b8f8f',
    fontWeight: '700'
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12,
    marginTop: -8
  }
});
