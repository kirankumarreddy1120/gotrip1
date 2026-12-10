import React, { useMemo, useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Pressable, StyleSheet, View } from 'react-native';
import { Checkbox, Text } from 'react-native-paper';
import { Button, Input, AuthShell } from '../../components';
import { authService } from '../../services';
import { useAuth } from '../../hooks/useAuth';
import { getRememberMe, saveRememberMe } from '../../utils/storage';
import { LoginPayload } from '../../types';

interface LoginFormValues extends LoginPayload {
  rememberMe: boolean;
}

interface LoginScreenProps {
  onNavigateToRegister: () => void;
  onNavigateToForgotPassword: () => void;
  onLoginSuccess: () => void;
}

export function LoginScreen({ onNavigateToRegister, onNavigateToForgotPassword, onLoginSuccess }: LoginScreenProps) {
  const { signIn } = useAuth();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);

  const { control, handleSubmit, formState: { errors } } = useForm<LoginFormValues>({
    defaultValues: {
      email: '',
      password: '',
      rememberMe: true
    }
  });

  useMemo(() => {
    getRememberMe().then((value) => setRememberMe(value));
  }, []);

  const onSubmit = async (values: LoginFormValues) => {
    setError('');
    setIsSubmitting(true);

    try {
      const response = await authService.login({ email: values.email, password: values.password });
      const accessToken = response?.data?.accessToken || response?.accessToken;
      const refreshToken = response?.data?.refreshToken || response?.refreshToken;
      const user = response?.user;

      if (!accessToken || !user) {
        throw new Error('Unable to sign in right now.');
      }

      await saveRememberMe(values.rememberMe);
      await signIn(user, accessToken, refreshToken);
      onLoginSuccess();
    } catch (err: any) {
      const message = err?.response?.data?.error?.message || err?.response?.data?.message || err.message || 'Invalid email or password';
      setError(message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to continue your GoTrip experience."
      footer={
        <View style={styles.footerRow}>
          <Text>Don’t have an account?</Text>
          <Pressable onPress={onNavigateToRegister}>
            <Text style={styles.link}>Create account</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.form}>
        <Controller
          control={control}
          name="email"
          rules={{
            required: 'Email is required',
            pattern: {
              value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
              message: 'Enter a valid email address'
            }
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Email"
              mode="outlined"
              keyboardType="email-address"
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={Boolean(errors.email)}
            />
          )}
        />
        {errors.email ? <Text style={styles.errorText}>{errors.email.message}</Text> : null}

        <Controller
          control={control}
          name="password"
          rules={{
            required: 'Password is required',
            minLength: {
              value: 6,
              message: 'Password must be at least 6 characters'
            }
          }}
          render={({ field: { onChange, onBlur, value } }) => (
            <Input
              label="Password"
              mode="outlined"
              secureTextEntry
              value={value}
              onBlur={onBlur}
              onChangeText={onChange}
              error={Boolean(errors.password)}
            />
          )}
        />
        {errors.password ? <Text style={styles.errorText}>{errors.password.message}</Text> : null}

        <View style={styles.metaRow}>
          <Pressable onPress={() => setRememberMe((prev) => !prev)} style={styles.checkboxRow}>
            <Checkbox.Android status={rememberMe ? 'checked' : 'unchecked'} onPress={() => setRememberMe((prev) => !prev)} />
            <Text>Remember me</Text>
          </Pressable>

          <Pressable onPress={onNavigateToForgotPassword}>
            <Text style={styles.link}>Forgot password?</Text>
          </Pressable>
        </View>

        {error ? <Text style={styles.errorText}>{error}</Text> : null}

        <Button label={isSubmitting ? 'Signing in...' : 'Sign in'} onPress={handleSubmit(onSubmit)} loading={isSubmitting} disabled={isSubmitting} />
      </View>
    </AuthShell>
  );
}

const styles = StyleSheet.create({
  form: {
    gap: 14
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center'
  },
  link: {
    color: '#0b8f8f',
    fontWeight: '700'
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    alignItems: 'center'
  },
  errorText: {
    color: '#dc2626',
    marginTop: -6,
    fontSize: 12
  }
});
