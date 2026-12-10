import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { AuthShell, Button, Input } from '../../components';
import { authService } from '../../services';

interface ResetPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

interface ResetPasswordScreenProps {
  email: string;
  otp: string;
  onBack: () => void;
  onResetSuccess: () => void;
}

export function ResetPasswordScreen({ email, otp, onBack, onResetSuccess }: ResetPasswordScreenProps) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<ResetPasswordFormValues>({
    defaultValues: { newPassword: '', confirmPassword: '' }
  });

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setError('');
    setIsSubmitting(true);

    try {
      await authService.resetPassword(email, otp, values.newPassword);
      onResetSuccess();
    } catch (err: any) {
      setError(err?.response?.data?.error?.message || err?.response?.data?.message || 'Unable to reset password');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Reset password"
      subtitle="Set a new password for your account."
      footer={
        <Text style={styles.footerText} onPress={onBack}>
          Back
        </Text>
      }
    >
      <View style={styles.form}>
        <Controller
          control={control}
          name="newPassword"
          rules={{
            required: 'New password is required',
            minLength: { value: 6, message: 'Password must be at least 6 characters' }
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="New password" secureTextEntry value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.newPassword)} />
          )}
        />
        {errors.newPassword ? <Text style={styles.errorText}>{errors.newPassword.message}</Text> : null}

        <Controller
          control={control}
          name="confirmPassword"
          rules={{
            required: 'Please confirm your new password',
            validate: (value, formValues) => value === formValues.newPassword || 'Passwords do not match'
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="Confirm password" secureTextEntry value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.confirmPassword)} />
          )}
        />
        {errors.confirmPassword ? <Text style={styles.errorText}>{errors.confirmPassword.message}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Button label={isSubmitting ? 'Resetting...' : 'Reset password'} onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} />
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
