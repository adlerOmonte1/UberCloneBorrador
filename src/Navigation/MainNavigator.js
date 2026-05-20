// src/Navigation/MainNavigator.jsx

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';

// ── Pantallas ─────────────────────────────────
import RideScreen     from '../Screens/RideScreen';
import TrackingScreen from '../Screens/TrackingScreen';
import PaymentScreen  from '../Screens/PaymentScreen';
import HistoryScreen  from '../Screens/HistoryScreen';
import ProfileScreen  from '../Screens/ProfileScreen';

const Tab = createBottomTabNavigator();

// ── Íconos por tab ────────────────────────────
const getTabIcon = (routeName, focused) => {
  const icons = {
    Ride:     focused ? '🚗' : '🚘',
    Tracking: focused ? '📍' : '📌',
    Payment:  focused ? '💳' : '💳',
    History:  focused ? '📋' : '📄',
    Profile:  focused ? '👤' : '👤',
  };
  return icons[routeName] || '●';
};

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        // ── Ícono de cada tab ──
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20 }}>
            {getTabIcon(route.name, focused)}
          </Text>
        ),

        // ── Estilos del tab bar ──
        tabBarActiveTintColor: '#000000',
        tabBarInactiveTintColor: '#757575',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: '#E0E0E0',
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        // ── Header de cada pantalla ──
        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Ride"
        component={RideScreen}
        options={{ tabBarLabel: 'Solicitar' }}
      />
      <Tab.Screen
        name="Tracking"
        component={TrackingScreen}
        options={{ tabBarLabel: 'Seguimiento' }}
      />
      <Tab.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ tabBarLabel: 'Pagos' }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{ tabBarLabel: 'Historial' }}
      />
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{ tabBarLabel: 'Perfil' }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;