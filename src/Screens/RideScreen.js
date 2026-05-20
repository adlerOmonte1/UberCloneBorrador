// src/Screens/Ride/RideScreen.js

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
} from 'react-native';
import MapView, { Marker, Polyline, PROVIDER_GOOGLE } from 'react-native-maps';
import { GooglePlacesAutocomplete } from 'react-native-google-places-autocomplete';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { GOOGLE_API_KEY } from '../Utils/constants';
import { useRide } from '../Context/RideContext';

// ── Tipos de vehículo ─────────────────────────
const VEHICLE_TYPES = [
  {
    id: 'economy',
    label: 'Económico',
    description: '4 pasajeros · Precio bajo',
    icon: '🚗',
    baseFare: 3500,
    pricePerKm: 1200,
  },
  {
    id: 'xl',
    label: 'XL',
    description: '6 pasajeros · Espacio extra',
    icon: '🚐',
    baseFare: 5500,
    pricePerKm: 1800,
  },
  {
    id: 'premium',
    label: 'Premium',
    description: '4 pasajeros · Alta gama',
    icon: '🚘',
    baseFare: 8000,
    pricePerKm: 2500,
  },
];

// ── Helpers ───────────────────────────────────
const formatPrice = (amount) => `$ ${amount.toLocaleString('es-CO')}`;

const calculateFare = (distanceKm, vehicle) => {
  const total = vehicle.baseFare + distanceKm * vehicle.pricePerKm;
  return Math.round(total);
};

// ── Región inicial (Medellín) ─────────────────
const INITIAL_REGION = {
  latitude: 6.2442,
  longitude: -75.5812,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

const RideScreen = () => {

  // ── Estados principales ───────────────────
  const [origin, setOrigin]                   = useState(null);
  const [destination, setDestination]         = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [routeCoords, setRouteCoords]         = useState([]);
  const [distance, setDistance]               = useState(null);
  const [duration, setDuration]               = useState(null);
  const [fare, setFare]                       = useState(null);
  const [loading, setLoading]                 = useState(false);
  const [saving, setSaving]                   = useState(false);
  const { notifyNewRide } = useRide();


  // ── Referencia al mapa ────────────────────
  const mapRef = useRef(null);

  // ── Obtener ruta cuando hay origen y destino ──
  useEffect(() => {
    if (origin && destination) {
      fetchRoute();
    }
  }, [origin, destination]);

  // ── Calcular tarifa cuando cambia el vehículo ─
  useEffect(() => {
    if (selectedVehicle && distance) {
      setFare(calculateFare(distance, selectedVehicle));
    }
  }, [selectedVehicle, distance]);

  // ── Google Directions API ─────────────────
  const fetchRoute = async () => {
    setLoading(true);
    try {
      const url =
        `https://maps.googleapis.com/maps/api/directions/json?` +
        `origin=${origin.latitude},${origin.longitude}` +
        `&destination=${destination.latitude},${destination.longitude}` +
        `&key=${GOOGLE_API_KEY}`;

      const response = await fetch(url);
      const data = await response.json();

      if (data.routes.length > 0) {
        const route = data.routes[0];
        const leg = route.legs[0];

        const distanceKm = leg.distance.value / 1000;
        setDistance(distanceKm);
        setDuration(leg.duration.text);

        const points = decodePolyline(route.overview_polyline.points);
        setRouteCoords(points);

        if (mapRef.current) {
          mapRef.current.fitToCoordinates(points, {
            edgePadding: { top: 80, right: 40, bottom: 300, left: 40 },
            animated: true,
          });
        }
      }
    } catch (error) {
      Alert.alert('Error', 'No se pudo calcular la ruta.');
      console.error('fetchRoute error:', error);
    } finally {
      setLoading(false);
    }
  };

  // ── Decodificar polyline de Google ────────
  const decodePolyline = (encoded) => {
    let index = 0;
    const result = [];
    let lat = 0;
    let lng = 0;

    while (index < encoded.length) {
      let shift = 0;
      let result_val = 0;
      let byte;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result_val |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      const dLat = result_val & 1 ? ~(result_val >> 1) : result_val >> 1;
      lat += dLat;

      shift = 0;
      result_val = 0;

      do {
        byte = encoded.charCodeAt(index++) - 63;
        result_val |= (byte & 0x1f) << shift;
        shift += 5;
      } while (byte >= 0x20);

      const dLng = result_val & 1 ? ~(result_val >> 1) : result_val >> 1;
      lng += dLng;

      result.push({ latitude: lat / 1e5, longitude: lng / 1e5 });
    }

    return result;
  };

  // ── Guardar viaje en Firestore ────────────
  const handleRequestRide = async () => {
    if (!origin || !destination) {
      Alert.alert('Atención', 'Debes ingresar origen y destino.');
      return;
    }
    if (!selectedVehicle) {
      Alert.alert('Atención', 'Selecciona un tipo de vehículo.');
      return;
    }

    setSaving(true);
    try {
      const userId = await AsyncStorage.getItem('userId');
      if (!userId) throw new Error('No userId found');

      // ── Fecha y hora actuales ──
      const now = new Date();
      const date = now.toISOString().split('T')[0];
      const time = now.toLocaleTimeString('es-CO', {
        hour: '2-digit',
        minute: '2-digit',
      });

      // ── Conductor simulado ──
      const drivers = [
        'Carlos Pérez',
        'Andrés Gómez',
        'María Rodríguez',
        'Luis Martínez',
      ];
      const driverName = drivers[Math.floor(Math.random() * drivers.length)];

      // ── Objeto del viaje ──
      const rideData = {
        userId,
        origin: origin.address || 'Origen',
        destination: destination.address || 'Destino',
        date,
        time,
        duration: duration || '---',
        distance: `${distance?.toFixed(1)} km`,
        cost: fare,
        vehicleType: selectedVehicle.label,
        driverName,
        status: 'completed',
        createdAt: new Date().toISOString(),
      };

      // ── Guarda en Firestore ──
      await addDoc(collection(db, 'rides'), rideData);

      // ── También guarda en transactions ──
      await addDoc(collection(db, 'transactions'), {
        userId,
        description: `Viaje · ${rideData.origin} → ${rideData.destination}`,
        date: now.toLocaleDateString('es-CO', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        }),
        amount: fare,
        status: 'paid',
        createdAt: new Date().toISOString(),
      });
      notifyNewRide();

      Alert.alert(
        '¡Viaje solicitado!',
        `Vehículo: ${selectedVehicle.label}\nConductor: ${driverName}\nTarifa: ${formatPrice(fare)}`,
      );

      // ── Resetea el formulario ──
      setOrigin(null);
      setDestination(null);
      setSelectedVehicle(null);
      setRouteCoords([]);
      setDistance(null);
      setDuration(null);
      setFare(null);

    } catch (error) {
      console.error('handleRequestRide error:', error);
      Alert.alert('Error', 'No se pudo guardar el viaje. Intenta de nuevo.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>

      {/* ── Mapa ── */}
      <MapView
        ref={mapRef}
        provider={PROVIDER_GOOGLE}
        style={styles.map}
        initialRegion={INITIAL_REGION}
      >
        {origin && (
          <Marker coordinate={origin} title="Origen" pinColor="#000000" />
        )}
        {destination && (
          <Marker coordinate={destination} title="Destino" pinColor="#276EF1" />
        )}
        {routeCoords.length > 0 && (
          <Polyline
            coordinates={routeCoords}
            strokeColor="#000000"
            strokeWidth={4}
          />
        )}
      </MapView>

      {/* ── Panel inferior ── */}
      <View style={styles.panel}>
        <ScrollView showsVerticalScrollIndicator={false}>

          <Text style={styles.label}>Origen</Text>
          <GooglePlacesAutocomplete
            placeholder="¿Desde dónde sales?"
            fetchDetails={true}
            onPress={(data, details = null) => {
              setOrigin({
                latitude: details.geometry.location.lat,
                longitude: details.geometry.location.lng,
                address: data.description,
              });
            }}
            query={{
              key: GOOGLE_API_KEY,
              language: 'es',
              components: 'country:co',
            }}
            styles={autocompleteStyles}
          />

          <Text style={styles.label}>Destino</Text>
          <GooglePlacesAutocomplete
            placeholder="¿A dónde vas?"
            fetchDetails={true}
            onPress={(data, details = null) => {
              setDestination({
                latitude: details.geometry.location.lat,
                longitude: details.geometry.location.lng,
                address: data.description,
              });
            }}
            query={{
              key: GOOGLE_API_KEY,
              language: 'es',
              components: 'country:co',
            }}
            styles={autocompleteStyles}
          />

          {/* ── Cargando ruta ── */}
          {loading && (
            <ActivityIndicator
              size="small"
              color="#000000"
              style={styles.loader}
            />
          )}

          {/* ── Info de ruta ── */}
          {duration && distance && !loading && (
            <View style={styles.routeInfo}>
              <Text style={styles.routeInfoText}>
                📍 {distance.toFixed(1)} km
              </Text>
              <Text style={styles.routeInfoText}>⏱ {duration}</Text>
            </View>
          )}

          {/* ── Selección de vehículo ── */}
          {origin && destination && !loading && (
            <>
              <Text style={styles.sectionTitle}>Selecciona tu vehículo</Text>
              {VEHICLE_TYPES.map((vehicle) => (
                <TouchableOpacity
                  key={vehicle.id}
                  style={[
                    styles.vehicleCard,
                    selectedVehicle?.id === vehicle.id && styles.vehicleCardSelected,
                  ]}
                  onPress={() => setSelectedVehicle(vehicle)}
                >
                  <Text style={styles.vehicleIcon}>{vehicle.icon}</Text>
                  <View style={styles.vehicleInfo}>
                    <Text style={styles.vehicleLabel}>{vehicle.label}</Text>
                    <Text style={styles.vehicleDescription}>
                      {vehicle.description}
                    </Text>
                  </View>
                  {distance && (
                    <Text style={styles.vehicleFare}>
                      {formatPrice(calculateFare(distance, vehicle))}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </>
          )}

          {/* ── Botón solicitar ── */}
          {selectedVehicle && fare && (
            <TouchableOpacity
              style={[styles.button, saving && styles.buttonDisabled]}
              onPress={handleRequestRide}
              disabled={saving}
            >
              <Text style={styles.buttonText}>
                {saving ? 'Solicitando...' : `Solicitar · ${formatPrice(fare)}`}
              </Text>
            </TouchableOpacity>
          )}

        </ScrollView>
      </View>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  map: {
    width: '100%',
    height: 300,
  },
  panel: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
    marginTop: 12,
  },
  loader: {
    marginVertical: 12,
  },
  routeInfo: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    padding: 12,
    marginVertical: 12,
  },
  routeInfoText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 12,
    marginTop: 8,
  },
  vehicleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
  },
  vehicleCardSelected: {
    borderColor: '#000000',
    borderWidth: 2,
    backgroundColor: '#F6F6F6',
  },
  vehicleIcon: {
    fontSize: 28,
    marginRight: 12,
  },
  vehicleInfo: {
    flex: 1,
  },
  vehicleLabel: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000000',
  },
  vehicleDescription: {
    fontSize: 12,
    color: '#757575',
  },
  vehicleFare: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000000',
  },
  button: {
    height: 52,
    backgroundColor: '#000000',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  buttonDisabled: {
    backgroundColor: '#AFAFAF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
});

const autocompleteStyles = {
  textInput: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#000000',
    backgroundColor: '#FFFFFF',
  },
  listView: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginTop: 4,
  },
  row: {
    padding: 12,
  },
  description: {
    fontSize: 14,
    color: '#000000',
  },
};

export default RideScreen;