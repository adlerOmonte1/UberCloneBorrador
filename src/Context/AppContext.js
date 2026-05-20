// src/Context/AppContext.js

import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, addDoc, getDocs, query, where, doc, getDoc, updateDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

// ── Crear el contexto ─────────────────────────
// Igual que CartContext en clase
export const AppContext = createContext();

export const AppProvider = ({ children }) => {

  // ── Estados globales ──────────────────────
  const [isRegistered, setIsRegistered] = useState(null); // null = cargando
  const [rides, setRides]               = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [profile, setProfile]           = useState(null);
  const [ridesCount, setRidesCount]     = useState(0);    // dispara recarga de listas

  // ── Al iniciar la app verifica si hay usuario ──
  // Igual que loadCart en clase
  useEffect(() => {
    checkUser();
  }, []);

  // ── Recarga viajes y transacciones cuando ridesCount cambia ──
  // Igual que [cartItems] en clase
  useEffect(() => {
    if (isRegistered) {
      loadRides();
      loadTransactions();
    }
  }, [ridesCount, isRegistered]);

  // ─────────────────────────────────────────────
  // FUNCIONES DE AUTENTICACIÓN
  // ─────────────────────────────────────────────

  // Verifica si el usuario ya se registró
  const checkUser = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      setIsRegistered(!!userId);
    } catch (error) {
      console.error('checkUser error:', error);
      setIsRegistered(false);
    }
  };

  // Cierra sesión — borra el userId local
  const logout = async () => {
    try {
      await AsyncStorage.removeItem('userId');
      setIsRegistered(false);
      setProfile(null);
      setRides([]);
      setTransactions([]);
    } catch (error) {
      console.error('logout error:', error);
    }
  };

  // ─────────────────────────────────────────────
  // FUNCIONES DE PERFIL
  // ─────────────────────────────────────────────

  // Carga el perfil del usuario desde Firestore
  const loadProfile = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const docRef  = doc(db, 'users', userId);
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        setProfile(docSnap.data());
      }
    } catch (error) {
      console.error('loadProfile error:', error);
    }
  };

  // Guarda el perfil del usuario en Firestore
  const saveProfile = async (userData) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return false;

      const docRef = doc(db, 'users', userId);
      await updateDoc(docRef, userData);
      setProfile(userData);
      return true;
    } catch (error) {
      console.error('saveProfile error:', error);
      return false;
    }
  };

  // Registra un usuario nuevo en Firestore
  const registerUser = async (userData) => {
    try {
      const docRef = await addDoc(collection(db, 'users'), userData);
      await AsyncStorage.setItem('userId', docRef.id);
      setIsRegistered(true);
      return true;
    } catch (error) {
      console.error('registerUser error:', error);
      return false;
    }
  };

  // ─────────────────────────────────────────────
  // FUNCIONES DE VIAJES
  // ─────────────────────────────────────────────

  // Carga los viajes del usuario desde Firestore
  const loadRides = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const ridesRef = collection(db, 'rides');
      const q        = query(ridesRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);

      const ridesData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      // Ordena por fecha descendente en el cliente
      ridesData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setRides(ridesData);
    } catch (error) {
      console.error('loadRides error:', error);
    }
  };

  // Guarda un viaje nuevo en Firestore
  const addRide = async (rideData) => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return false;

      const now  = new Date();
      const date = now.toISOString().split('T')[0];
      const time = now.toLocaleTimeString('es-CO', {
        hour:   '2-digit',
        minute: '2-digit',
      });

      // Conductores simulados
      const drivers = [
        'Carlos Pérez',
        'Andrés Gómez',
        'María Rodríguez',
        'Luis Martínez',
      ];
      const driverName = drivers[Math.floor(Math.random() * drivers.length)];

      const newRide = {
        userId,
        ...rideData,
        date,
        time,
        driverName,
        status:    'completed',
        createdAt: now.toISOString(),
      };

      // Guarda el viaje en Firestore
      await addDoc(collection(db, 'rides'), newRide);

      // Guarda la transacción en Firestore
      await addDoc(collection(db, 'transactions'), {
        userId,
        description: `Viaje · ${rideData.origin} → ${rideData.destination}`,
        date: now.toLocaleDateString('es-CO', {
          day:   'numeric',
          month: 'long',
          year:  'numeric',
        }),
        amount:    rideData.cost,
        status:    'paid',
        createdAt: now.toISOString(),
      });

      // Dispara recarga de listas — igual que [cartItems] en clase
      setRidesCount((prev) => prev + 1);
      return true;
    } catch (error) {
      console.error('addRide error:', error);
      return false;
    }
  };

  // ─────────────────────────────────────────────
  // FUNCIONES DE TRANSACCIONES
  // ─────────────────────────────────────────────

  // Carga las transacciones del usuario desde Firestore
  const loadTransactions = async () => {
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) return;

      const transRef = collection(db, 'transactions');
      const q        = query(transRef, where('userId', '==', userId));
      const snapshot = await getDocs(q);

      const transData = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      }));

      transData.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setTransactions(transData);
    } catch (error) {
      console.error('loadTransactions error:', error);
    }
  };

  // ─────────────────────────────────────────────
  // VALOR DEL CONTEXTO — lo que ven las pantallas
  // Igual que CartContext.Provider value en clase
  // ─────────────────────────────────────────────
  return (
    <AppContext.Provider
      value={{
        // Auth
        isRegistered,
        setIsRegistered,
        logout,
        registerUser,

        // Perfil
        profile,
        loadProfile,
        saveProfile,

        // Viajes
        rides,
        addRide,
        loadRides,

        // Transacciones
        transactions,
        loadTransactions,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};