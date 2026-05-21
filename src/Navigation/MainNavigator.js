// src/Navigation/MainNavigator.js

import React, { useContext } from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text } from 'react-native';
import { AppContext } from '../Context/AppContext';
import { COLORS } from '../Styles/globalStyles';

// ── Pantallas
import RideScreen from '../Screens/RideScreen';
import PaymentScreen from '../Screens/PaymentScreen';
import HistoryScreen from '../Screens/HistoryScreen';
import ProfileScreen from '../Screens/ProfileScreen';

const Tab = createBottomTabNavigator();

//iconos por tab 
const getTabIcon = (routeName, focused) => {
  const icons = {
    Ride:     focused ? '🚗' : '🚘',
    Payment:  focused ? '💳' : '💳',
    History:  focused ? '📋' : '📄',
    Profile:  focused ? '👤' : '👤',
  };
  return icons[routeName] || '●';
};

const MainNavigator = () => {

  const { rides } = useContext(AppContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({

        // icono de cada tab 
        tabBarIcon: ({ focused }) => (
          <Text style={{ fontSize: 20 }}>
            {getTabIcon(route.name, focused)}
          </Text>
        ),

        // Estilos del tab bar 
        tabBarActiveTintColor:   COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 4,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },

        headerShown: false,
      })}
    >
      <Tab.Screen
        name="Ride"
        component={RideScreen}
        options={{ tabBarLabel: 'Solicitar' }}
      />
      
      <Tab.Screen
        name="Payment"
        component={PaymentScreen}
        options={{ tabBarLabel: 'Pagos' }}
      />
      <Tab.Screen
        name="History"
        component={HistoryScreen}
        options={{
          tabBarLabel: 'Historial',
          //Badge con numero de viajes 
          tabBarBadge: rides.length > 0 ? rides.length : undefined,
          tabBarBadgeStyle: {
            backgroundColor: COLORS.secondary,
            color: COLORS.surface,
            fontSize: 10,
          },
        }}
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