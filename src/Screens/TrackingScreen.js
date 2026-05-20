// src/Screens/Tracking/TrackingScreen.jsx

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';

// ── Región inicial (Medellín) ─────────────────
const INITIAL_REGION = {
  latitude: 6.2442,
  longitude: -75.5812,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

// ── Simulación de ruta del conductor ─────────
// En la fase Firebase esto vendrá en tiempo real
const DRIVER_ROUTE = [
  { latitude: 6.2380, longitude: -75.5750 },
  { latitude: 6.2395, longitude: -75.5765 },
  { latitude: 6.2410, longitude: -75.5780 },
  { latitude: 6.2422, longitude: -75.5795 },
  { latitude: 6.2435, longitude: -75.5808 },
  { latitude: 6.2442, longitude: -75.5812 },
];

const TrackingScreen = () => {

  // ── Estados principales ───────────────────
  const [driverPosition, setDriverPosition] = useState(DRIVER_ROUTE[0]);
  const [routeIndex, setRouteIndex]         = useState(0);
  const [status, setStatus]                 = useState('arriving');
  const [arrived, setArrived]               = useState(false);

  // ── Referencia al mapa ────────────────────
  const mapRef = useRef(null);

  // ── Animación del marcador ────────────────
  const markerAnimation = useRef(new Animated.Value(0)).current;

  // ── Datos del conductor (mock) ────────────
  const driver = {
    name: 'Carlos Pérez',
    vehicle: 'Toyota Corolla',
    plate: 'ABC 123',
    rating: '4.9',
    vehicleType: 'Económico',
  };

  // ── Destino del usuario (mock) ────────────
  const userDestination = {
    latitude: 6.2442,
    longitude: -75.5812,
  };

  // ── Animación de pulso del marcador ───────
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(markerAnimation, {
          toValue: 1,
          duration: 800,
          useNativeDriver: true,
        }),
        Animated.timing(markerAnimation, {
          toValue: 0,
          duration: 800,
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  // ── Mover conductor por la ruta simulada ──
  useEffect(() => {
    if (arrived) return;

    const interval = setInterval(() => {
      setRouteIndex((prevIndex) => {
        const nextIndex = prevIndex + 1;

        if (nextIndex >= DRIVER_ROUTE.length) {
          clearInterval(interval);
          setArrived(true);
          setStatus('arrived');
          Alert.alert('¡Tu conductor llegó!', `${driver.name} te está esperando.`);
          return prevIndex;
        }

        // Actualizar posición del conductor
        const nextPosition = DRIVER_ROUTE[nextIndex];
        setDriverPosition(nextPosition);

        // Mover cámara del mapa siguiendo al conductor
        if (mapRef.current) {
          mapRef.current.animateToRegion({
            ...nextPosition,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }, 1000);
        }

        // Actualizar estado según progreso
        if (nextIndex < DRIVER_ROUTE.length / 2) {
          setStatus('arriving');
        } else {
          setStatus('nearby');
        }

        return nextIndex;
      });
    }, 2000); // Mueve el conductor cada 2 segundos

    return () => clearInterval(interval);
  }, [arrived]);

  // ── Texto de estado según progreso ────────
  const getStatusText = () => {
    if (arrived)              return '¡Tu conductor llegó!';
    if (status === 'nearby')  return 'Tu conductor está cerca';
    return 'Tu conductor está en camino';
  };

  const getStatusColor = () => {
    if (arrived)              return '#05A357';
    if (status === 'nearby')  return '#276EF1';
    return '#000000';
  };

  // ── Escala animada del marcador ───────────
  const markerScale = markerAnimation.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.3],
  });

  return (
    <View style={styles.container}>

      {/* ── Mapa ── */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={INITIAL_REGION}
      >
        {/* Marcador animado del conductor */}
        <Marker coordinate={driverPosition} title={driver.name}>
          <Animated.View
            style={[
              styles.driverMarker,
              { transform: [{ scale: markerScale }] },
            ]}
          >
            <Text style={styles.driverMarkerText}>🚗</Text>
          </Animated.View>
        </Marker>

        {/* Marcador del destino del usuario */}
        <Marker coordinate={userDestination} title="Tu ubicación">
          <View style={styles.userMarker}>
            <Text style={styles.userMarkerText}>📍</Text>
          </View>
        </Marker>

        {/* Ruta recorrida */}
        {routeIndex > 0 && (
          <Polyline
            coordinates={DRIVER_ROUTE.slice(0, routeIndex + 1)}
            strokeColor="#276EF1"
            strokeWidth={3}
          />
        )}

        {/* Ruta pendiente */}
        <Polyline
          coordinates={DRIVER_ROUTE.slice(routeIndex)}
          strokeColor="#E0E0E0"
          strokeWidth={3}
          lineDashPattern={[8, 4]}
        />
      </MapView>

      {/* ── Panel inferior ── */}
      <View style={styles.panel}>

        {/* Estado del viaje */}
        <Text style={[styles.statusText, { color: getStatusColor() }]}>
          {getStatusText()}
        </Text>

        <View style={styles.divider} />

        {/* Info del conductor */}
        <View style={styles.driverInfo}>
          <View style={styles.driverAvatar}>
            <Text style={styles.driverAvatarText}>👤</Text>
          </View>

          <View style={styles.driverDetails}>
            <Text style={styles.driverName}>{driver.name}</Text>
            <Text style={styles.driverVehicle}>
              {driver.vehicle} · {driver.plate}
            </Text>
            <Text style={styles.driverVehicle}>{driver.vehicleType}</Text>
          </View>

          <View style={styles.driverRating}>
            <Text style={styles.ratingText}>⭐ {driver.rating}</Text>
          </View>
        </View>

        <View style={styles.divider} />

        {/* Botones de acción */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Llamar', `Llamando a ${driver.name}...`)}
          >
            <Text style={styles.actionIcon}>📞</Text>
            <Text style={styles.actionLabel}>Llamar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => Alert.alert('Chat', 'Chat con el conductor próximamente.')}
          >
            <Text style={styles.actionIcon}>💬</Text>
            <Text style={styles.actionLabel}>Chat</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionButton, styles.cancelButton]}
            onPress={() =>
              Alert.alert(
                'Cancelar viaje',
                '¿Estás seguro que deseas cancelar?',
                [
                  { text: 'No', style: 'cancel' },
                  { text: 'Sí, cancelar', style: 'destructive' },
                ],
              )
            }
          >
            <Text style={styles.actionIcon}>✕</Text>
            <Text style={[styles.actionLabel, { color: '#E11900' }]}>Cancelar</Text>
          </TouchableOpacity>
        </View>

      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  // ── Mapa ──
  map: {
    height: '55%',
    width: '100%',
  },

  // ── Marcador conductor ──
  driverMarker: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#000000',
    justifyContent: 'center',
    alignItems: 'center',
  },

  driverMarkerText: {
    fontSize: 20,
  },

  // ── Marcador usuario ──
  userMarker: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },

  userMarkerText: {
    fontSize: 28,
  },

  // ── Panel ──
  panel: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 20,
  },

  statusText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
  },

  divider: {
    height: 1,
    backgroundColor: '#E0E0E0',
    marginVertical: 16,
  },

  // ── Info conductor ──
  driverInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  driverAvatar: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: '#F6F6F6',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  driverAvatarText: {
    fontSize: 24,
  },

  driverDetails: {
    flex: 1,
  },

  driverName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 2,
  },

  driverVehicle: {
    fontSize: 13,
    color: '#757575',
  },

  driverRating: {
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },

  ratingText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
  },

  // ── Acciones ──
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },

  actionButton: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
  },

  cancelButton: {
    borderColor: '#E11900',
  },

  actionIcon: {
    fontSize: 22,
    marginBottom: 4,
  },

  actionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#000000',
  },
});

export default TrackingScreen;