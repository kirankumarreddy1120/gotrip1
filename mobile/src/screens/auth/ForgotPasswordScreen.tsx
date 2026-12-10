import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { AuthShell, Button, Input } from '../../components';
import { authService } from '../../services';

interface ForgotPasswordFormValues {
  email: string;
}

interface ForgotPasswordScreenProps {
  onBack: () => void;
  onOtpSent: (email: string) => void;
}

export function ForgotPasswordScreen({ onBack, onOtpSent }: ForgotPasswordScreenProps) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ForgotPasswordFormValues>({
    defaultValues: { email: '' }
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setError('');
    setIsSubmitting(true);

    try {
      const response = await authService.forgotPassword(values.email);
      const message = response?.message || 'OTP sent successfully';
      if (message) {
        onOtpSent(values.email);
      }
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || err?.response?.data?.message || 'Unable to send OTP');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Forgot password"
      subtitle="Enter your email to receive a one-time password reset code."
      footer={
        <Text style={styles.footerText} onPress={onBack}>
          Back to login
        </Text>
      }
    >
      <View style={styles.form}>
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
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Button label={isSubmitting ? 'Sending OTP...' : 'Send OTP'} onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 14
  },
  footerText: {
    textAlign: 'center',
    color: '#0b8f8f',
    fontWeight: '700'
  },
  errorText: {
    color: '#dc2626',
    fontSize: 12
  }
});
