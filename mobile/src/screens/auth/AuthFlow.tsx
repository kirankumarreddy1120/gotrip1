import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import { SplashScreen } from './SplashScreen';
import { WelcomeScreen } from './WelcomeScreen';
import { LoginScreen } from './LoginScreen';
import { RegisterScreen } from './RegisterScreen';
import { ForgotPasswordScreen } from './ForgotPasswordScreen';
import { OtpVerificationScreen } from './OtpVerificationScreen';
import { ResetPasswordScreen } from './ResetPasswordScreen';

export type AuthView = 'splash' | 'welcome' | 'login' | 'register' | 'forgotPassword' | 'otp' | 'resetPassword';

interface AuthFlowProps {
  onAuthenticated: () => void;
}

export function AuthFlow({ onAuthenticated }: AuthFlowProps) {
  const [view, setView] = useState<AuthView>('splash');
  const [resetEmail, setResetEmail] = useState('');
  const [otp, setOtp] = useState('');

  const content = useMemo(() => {
    switch (view) {
      case 'splash':
        return <SplashScreen onFinish={() => setView('welcome')} />;
      case 'welcome':
        return (
          <WelcomeScreen
            onLogin={() => setView('login')}
            onRegister={() => setView('register')}
          />
        );
      case 'login':
        return (
          <LoginScreen
            onNavigateToRegister={() => setView('register')}
            onNavigateToForgotPassword={() => setView('forgotPassword')}
            onLoginSuccess={onAuthenticated}
          />
        );
      case 'register':
        return <RegisterScreen onNavigateToLogin={() => setView('login')} onRegisterSuccess={onAuthenticated} />;
      case 'forgotPassword':
        return (
          <ForgotPasswordScreen
            onBack={() => setView('login')}
            onOtpSent={(email) => {
              setResetEmail(email);
              setView('otp');
            }}
          />
        );
      case 'otp':
        return (
          <OtpVerificationScreen
            email={resetEmail}
            onBack={() => setView('forgotPassword')}
            onVerified={(value) => {
              setOtp(value);
              setView('resetPassword');
            }}
          />
        );
      case 'resetPassword':
        return (
          <ResetPasswordScreen
            email={resetEmail}
            otp={otp}
            onBack={() => setView('otp')}
            onResetSuccess={() => setView('login')}
          />
        );
      default:
        return <View />;
    }
  }, [onAuthenticated, otp, resetEmail, view]);

  return <>{content}</>;
}
