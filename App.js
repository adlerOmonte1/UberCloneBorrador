// App.js

import React, { useContext } from 'react';
import { View, ActivityIndicator, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import MainNavigator from './src/Navigation/MainNavigator';
import RegisterScreen from './src/Screens/RegisterScreen';
import { AppContext, AppProvider } from './src/Context/AppContext';
import { COLORS } from './src/Styles/globalStyles';

// ── Decide qué mostrar según el estado del contexto ──
// Igual que en clase — consume el contexto con useContext
const AppContent = () => {
  const { isRegistered, setIsRegistered } = useContext(AppContext);

  // ── Cargando ──────────────────────────────
  if (isRegistered === null) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // ── Sin registro → pantalla de Registro ──
  if (!isRegistered) {
    return (
      <RegisterScreen onRegisterComplete={() => setIsRegistered(true)} />
    );
  }

  // ── Con registro → tabs ───────────────────
  return (
    <NavigationContainer>
      <MainNavigator />
    </NavigationContainer>
  );
};

// ── Un solo Provider envuelve toda la app ────
// Igual que CartProvider en clase
const App = () => {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
};

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
});

export default App;