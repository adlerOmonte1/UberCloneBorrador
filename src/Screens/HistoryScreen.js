// src/Screens/History/HistoryScreen.js

import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Modal,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';

// ── Importa useFocusEffect ────────────────────
import { useFocusEffect } from '@react-navigation/native';
import { useRide } from '../Context/RideContext';

const formatPrice = (amount) => `$ ${amount.toLocaleString('es-CO')}`;

const formatDate = (dateString) => {
  const [year, month, day] = dateString.split('-');
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-CO', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

const HistoryScreen = () => {

  const [rides, setRides]               = useState([]);
  const [selectedRide, setSelectedRide] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loading, setLoading]           = useState(true);
  const [error, setError]               = useState(null);
  const { ridesCount } = useRide();


  // ── Se ejecuta cada vez que el usuario entra a esta tab ──
  useFocusEffect(
    useCallback(() => {
      const loadRides = async () => {
        try {
          setLoading(true);
          setError(null);

          const userId = await AsyncStorage.getItem('userId');
          if (!userId) {
            setRides([]);
            return;
          }

          const ridesRef = collection(db, 'rides');
          const q = query(
            ridesRef,
            where('userId', '==', userId),
          );

          const querySnapshot = await getDocs(q);

          const ridesData = querySnapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));

          // ── Ordena por fecha descendente en el cliente ──
          ridesData.sort((a, b) =>
            new Date(b.createdAt) - new Date(a.createdAt)
          );

          setRides(ridesData);
        } catch (err) {
          console.error('loadRides error:', err);
          setError('No se pudieron cargar los viajes.');
        } finally {
          setLoading(false);
        }
      };

      loadRides();
    }, [ridesCount]),
  );

  const handleSelectRide = (ride) => {
    setSelectedRide(ride);
    setModalVisible(true);
  };

  const handleCloseModal = () => {
    setModalVisible(false);
    setSelectedRide(null);
  };

  const renderRideCard = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => handleSelectRide(item)}
    >
      <View style={styles.routeContainer}>
        <View style={styles.routeIndicator}>
          <View style={styles.dotOrigin} />
          <View style={styles.routeLine} />
          <View style={styles.dotDestination} />
        </View>
        <View style={styles.routeTexts}>
          <Text style={styles.routeLocation} numberOfLines={1}>
            {item.origin}
          </Text>
          <Text style={styles.routeLocation} numberOfLines={1}>
            {item.destination}
          </Text>
        </View>
      </View>
      <View style={styles.cardFooter}>
        <Text style={styles.cardDate}>
          {formatDate(item.date)} · {item.time}
        </Text>
        <Text style={styles.cardCost}>{formatPrice(item.cost)}</Text>
      </View>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#000000" />
        <Text style={styles.loadingText}>Cargando viajes...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Mis Viajes</Text>
      <Text style={styles.subtitle}>
        {rides.length > 0
          ? `${rides.length} viajes realizados`
          : 'Aún no tienes viajes'}
      </Text>

      {rides.length === 0 ? (
        <View style={styles.centered}>
          <Text style={styles.emptyIcon}>🚗</Text>
          <Text style={styles.emptyText}>
            Solicita tu primer viaje y aparecerá aquí.
          </Text>
        </View>
      ) : (
        <FlatList
          data={rides}
          keyExtractor={(item) => item.id}
          renderItem={renderRideCard}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
        />
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseModal}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {selectedRide && (
              <ScrollView showsVerticalScrollIndicator={false}>
                <Text style={styles.modalTitle}>Detalle del viaje</Text>
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Origen</Text>
                  <Text style={styles.modalValue}>{selectedRide.origin}</Text>
                  <Text style={styles.modalLabel}>Destino</Text>
                  <Text style={styles.modalValue}>{selectedRide.destination}</Text>
                </View>
                <View style={styles.divider} />
                <View style={styles.modalSection}>
                  <View style={styles.modalRow}>
                    <Text style={styles.modalLabel}>Fecha</Text>
                    <Text style={styles.modalValue}>
                      {formatDate(selectedRide.date)} · {selectedRide.time}
                    </Text>
                  </View>
                  <View style={styles.modalRow}>
                    <Text style={styles.modalLabel}>Duración</Text>
                    <Text style={styles.modalValue}>{selectedRide.duration}</Text>
                  </View>
                  <View style={styles.modalRow}>
                    <Text style={styles.modalLabel}>Distancia</Text>
                    <Text style={styles.modalValue}>{selectedRide.distance}</Text>
                  </View>
                  <View style={styles.modalRow}>
                    <Text style={styles.modalLabel}>Vehículo</Text>
                    <Text style={styles.modalValue}>{selectedRide.vehicleType}</Text>
                  </View>
                  <View style={styles.modalRow}>
                    <Text style={styles.modalLabel}>Conductor</Text>
                    <Text style={styles.modalValue}>{selectedRide.driverName}</Text>
                  </View>
                </View>
                <View style={styles.divider} />
                <View style={styles.modalCostContainer}>
                  <Text style={styles.modalCostLabel}>Total pagado</Text>
                  <Text style={styles.modalCostValue}>
                    {formatPrice(selectedRide.cost)}
                  </Text>
                </View>
                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={handleCloseModal}
                >
                  <Text style={styles.closeButtonText}>Cerrar</Text>
                </TouchableOpacity>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>

    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF', paddingHorizontal: 24, paddingTop: 60 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 24 },
  loadingText: { fontSize: 14, color: '#757575', marginTop: 12 },
  errorText: { fontSize: 14, color: '#E11900', textAlign: 'center' },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyText: { fontSize: 14, color: '#757575', textAlign: 'center', lineHeight: 22 },
  title: { fontSize: 28, fontWeight: 'bold', color: '#000000', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#757575', marginBottom: 24 },
  listContent: { paddingBottom: 40 },
  card: { borderWidth: 1, borderColor: '#E0E0E0', borderRadius: 8, padding: 16, marginBottom: 12 },
  routeContainer: { flexDirection: 'row', marginBottom: 12 },
  routeIndicator: { alignItems: 'center', marginRight: 12, paddingTop: 3 },
  dotOrigin: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#000000' },
  routeLine: { width: 2, height: 20, backgroundColor: '#E0E0E0', marginVertical: 3 },
  dotDestination: { width: 10, height: 10, borderRadius: 5, backgroundColor: '#276EF1' },
  routeTexts: { flex: 1, justifyContent: 'space-between', height: 46 },
  routeLocation: { fontSize: 14, color: '#000000', fontWeight: '500' },
  cardFooter: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardDate: { fontSize: 12, color: '#757575' },
  cardCost: { fontSize: 15, fontWeight: 'bold', color: '#000000' },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' },
  modalContainer: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 16, borderTopRightRadius: 16, padding: 24, maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: '#000000', marginBottom: 20 },
  modalSection: { marginBottom: 8 },
  modalRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  modalLabel: { fontSize: 13, color: '#757575', marginBottom: 4 },
  modalValue: { fontSize: 15, color: '#000000', fontWeight: '500' },
  divider: { height: 1, backgroundColor: '#E0E0E0', marginVertical: 16 },
  modalCostContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalCostLabel: { fontSize: 16, fontWeight: '600', color: '#000000' },
  modalCostValue: { fontSize: 22, fontWeight: 'bold', color: '#000000' },
  closeButton: { height: 52, backgroundColor: '#000000', borderRadius: 8, justifyContent: 'center', alignItems: 'center' },
  closeButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: 'bold' },
});

export default HistoryScreen;