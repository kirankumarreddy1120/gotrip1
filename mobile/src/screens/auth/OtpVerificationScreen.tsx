import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { View, StyleSheet } from 'react-native';
import { Text } from 'react-native-paper';
import { AuthShell, Button, Input } from '../../components';

interface OtpFormValues {
  otp: string;
}

interface OtpVerificationScreenProps {
  email: string;
  onBack: () => void;
  onVerified: (otp: string) => void;
}

export function OtpVerificationScreen({ email, onBack, onVerified }: OtpVerificationScreenProps) {
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { control, handleSubmit, formState: { errors } } = useForm<OtpFormValues>({
    defaultValues: { otp: '' }
  });

  const onSubmit = async (values: OtpFormValues) => {
    setError('');
    setIsSubmitting(true);

    try {
      if (!values.otp || values.otp.length < 6) {
        throw new Error('Enter a valid 6-digit OTP');
      }

      onVerified(values.otp);
    } catch (err: any) {
      setError(err.message || 'Invalid OTP');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="OTP verification"
      subtitle={`Enter the 6-digit code sent to ${email}.`}
      footer={
        <Text style={styles.footerText} onPress={onBack}>
          Back
        </Text>
      }
    >
      <View style={styles.form}>
        <Controller
          control={control}
          name="otp"
          rules={{
            required: 'OTP is required',
            minLength: { value: 6, message: 'OTP must be 6 digits' },
            maxLength: { value: 6, message: 'OTP must be 6 digits' }
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input label="OTP" keyboardType="number-pad" value={value} onBlur={onBlur} onChangeText={onChange} error={Boolean(errors.otp)} />
          )}
        />
        {errors.otp ? <Text style={styles.errorText}>{errors.otp.message}</Text> : null}
        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Button label={isSubmitting ? 'Verifying...' : 'Verify OTP'} onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} />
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
