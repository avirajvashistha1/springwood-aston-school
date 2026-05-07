import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { useAuthStore } from '../store/authStore';
import LoadingScreen from '../components/common/LoadingScreen';
import AuthStack from './AuthStack';
import AppNavigator from './AppNavigator';

export default function RootNavigator() {
  const { isAuthenticated, isHydrated } = useAuthStore();

  if (!isHydrated) return <LoadingScreen />;

  return (
    <NavigationContainer>
      {isAuthenticated ? <AppNavigator /> : <AuthStack />}
    </NavigationContainer>
  );
}
