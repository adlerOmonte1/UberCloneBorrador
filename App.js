// App.js

import React from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import MainNavigator from './src/Navigation/MainNavigator';
import RegisterScreen from './src/Screens/RegisterScreen';
import { AuthProvider, useAuth } from './src/Context/AuthContext';
import { RideProvider } from './src/Context/RideContext';

const AppContent = () => {
  const { isRegistered, setIsRegistered } = useAuth();

  if (isRegistered === null) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#000000" />
      </View>
    );
  }

  if (!isRegistered) {
    return (
      <RegisterScreen onRegisterComplete={() => setIsRegistered(true)} />
    );
  }

  return (
    <NavigationContainer>
      <MainNavigator />
    </NavigationContainer>
  );
};

const App = () => {
  return (
    <AuthProvider>
      {/* ── RideProvider envuelve toda la app ── */}
      <RideProvider>
        <AppContent />
      </RideProvider>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
});

export default App;