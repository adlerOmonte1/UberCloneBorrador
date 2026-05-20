// src/Context/AuthContext.js

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const AuthContext = createContext();

// ── Hook para usar el contexto fácilmente ────
export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {

  // null = cargando, false = no registrado, true = registrado
  const [isRegistered, setIsRegistered] = useState(null);

  // ── Al iniciar la app verifica si ya hay usuario ──
  useEffect(() => {
    const checkUser = async () => {
      try {
        const userId = await AsyncStorage.getItem('userId');
        setIsRegistered(!!userId);
      } catch (error) {
        console.error('checkUser error:', error);
        setIsRegistered(false);
      }
    };
    checkUser();
  }, []);

  // ── Cerrar sesión — borra el userId local ────
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userId');
      setIsRegistered(false);
    } catch (error) {
      console.error('logout error:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ isRegistered, setIsRegistered, logout }}>
      {children}
    </AuthContext.Provider>
  );
};