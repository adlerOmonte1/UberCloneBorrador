// src/Screens/Payment/PaymentScreen.js

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useRide } from '../Context/RideContext.js';

const PAYMENT_METHODS = [
  { id: 'card_1', type: 'card', label: 'Visa', last4: '4242', icon: '💳' },
  { id: 'card_2', type: 'card', label: 'Mastercard', last4: '8888', icon: '💳' },
  { id: 'mp', type: 'mercadopago', label: 'Mercado Pago', last4: null, icon: '🔵' },
  { id: 'cash', type: 'cash', label: 'Efectivo', last4: null, icon: '💵' },
];

const formatPrice = (amount) => `$ ${amount.toLocaleString('es-CO')}`;

const PaymentScreen = () => {

  // ── Estados principales ───────────────────
  const [selectedMethod, setSelectedMethod]   = useState('card_1');
  const [activeTab, setActiveTab]             = useState('methods');
  const [transactions, setTransactions]       = useState([]);
  const [loading, setLoading]                 = useState(false);
  const [error, setError]                     = useState(null);

  // ── Escucha cambios de viajes nuevos ──────
  const { ridesCount } = useRide();

  // ── Carga transacciones desde Firestore ───
  // Se re-ejecuta cada vez que ridesCount cambie
  useEffect(() => {
    const loadTransactions = async () => {
      try {
        setLoading(true);
        setError(null);

        const userId = await AsyncStorage.getItem('userId');
        if (!userId) {
          setTransactions([]);
          return;
        }

        const transactionsRef = collection(db, 'transactions');
        const q = query(
          transactionsRef,
          where('userId', '==', userId),
        );

        const querySnapshot = await getDocs(q);

        const transactionsData = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));

        // ── Ordena por fecha descendente en el cliente ──
        transactionsData.sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );

        setTransactions(transactionsData);
      } catch (err) {
        console.error('loadTransactions error:', err);
        setError('No se pudieron cargar las transacciones.');
      } finally {
        setLoading(false);
      }
    };

    loadTransactions();
  }, [ridesCount]); // ← se actualiza igual que HistoryScreen

  // ── Total gastado ─────────────────────────
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  const handleAddMethod = () => {
    Alert.alert(
      'Agregar método',
      'La integración con Stripe y Mercado Pago estará disponible próximamente.',
    );
  };

  return (
    <View style={styles.container}>

      <Text style={styles.title}>Pagos</Text>

      {/* ── Tabs ── */}
      <View style={styles.tabsContainer}>
        <TouchableOpacity
          style={[styles.tab, activeTab === 'methods' && styles.tabActive]}
          onPress={() => setActiveTab('methods')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'methods' && styles.tabTextActive,
          ]}>
            Métodos
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.tab, activeTab === 'history' && styles.tabActive]}
          onPress={() => setActiveTab('history')}
        >
          <Text style={[
            styles.tabText,
            activeTab === 'history' && styles.tabTextActive,
          ]}>
            Transacciones
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>

        {/* ── Tab Métodos de pago ── */}
        {activeTab === 'methods' && (
          <View>
            <Text style={styles.sectionTitle}>Método activo</Text>

            {PAYMENT_METHODS.map((method) => (
              <TouchableOpacity
                key={method.id}
                style={[
                  styles.methodCard,
                  selectedMethod === method.id && styles.methodCardSelected,
                ]}
                onPress={() => setSelectedMethod(method.id)}
              >
                <Text style={styles.methodIcon}>{method.icon}</Text>
                <View style={styles.methodInfo}>
                  <Text style={styles.methodLabel}>{method.label}</Text>
                  {method.last4 && (
                    <Text style={styles.methodSub}>
                      Terminada en {method.last4}
                    </Text>
                  )}
                </View>
                <View style={[
                  styles.radioCircle,
                  selectedMethod === method.id && styles.radioCircleSelected,
                ]}>
                  {selectedMethod === method.id && (
                    <View style={styles.radioDot} />
                  )}
                </View>
              </TouchableOpacity>
            ))}

            <TouchableOpacity
              style={styles.addButton}
              onPress={handleAddMethod}
            >
              <Text style={styles.addButtonText}>+ Agregar método de pago</Text>
            </TouchableOpacity>

            <View style={styles.infoBox}>
              <Text style={styles.infoText}>
                💡 La integración con Stripe y Mercado Pago estará disponible próximamente.
              </Text>
            </View>
          </View>
        )}

        {/* ── Tab Transacciones ── */}
        {activeTab === 'history' && (
          <View>

            {/* ── Total gastado ── */}
            {transactions.length > 0 && (
              <View style={styles.totalCard}>
                <Text style={styles.totalLabel}>Total gastado</Text>
                <Text style={styles.totalValue}>{formatPrice(totalSpent)}</Text>
              </View>
            )}

            <Text style={styles.sectionTitle}>Últimas transacciones</Text>

            {/* ── Cargando ── */}
            {loading && (
              <ActivityIndicator
                size="small"
                color="#000000"
                style={styles.loader}
              />
            )}

            {/* ── Error ── */}
            {error && (
              <Text style={styles.errorText}>{error}</Text>
            )}

            {/* ── Lista vacía ── */}
            {!loading && !error && transactions.length === 0 && (
              <View style={styles.emptyContainer}>
                <Text style={styles.emptyIcon}>💳</Text>
                <Text style={styles.emptyText}>
                  Aún no tienes transacciones.
                </Text>
              </View>
            )}

            {/* ── Lista de transacciones ── */}
            {!loading && transactions.map((tx) => (
              <View key={tx.id} style={styles.transactionCard}>
                <View style={styles.transactionInfo}>
                  <Text style={styles.transactionDescription}>
                    {tx.description}
                  </Text>
                  <Text style={styles.transactionDate}>{tx.date}</Text>
                </View>
                <View style={styles.transactionRight}>
                  <Text style={styles.transactionAmount}>
                    {formatPrice(tx.amount)}
                  </Text>
                  <Text style={styles.transactionStatus}>✅ Pagado</Text>
                </View>
              </View>
            ))}

          </View>
        )}

      </ScrollView>

    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 20,
  },
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingBottom: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  tabText: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '600',
  },
  tabTextActive: {
    color: '#000000',
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // ── Métodos ──
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
  },
  methodCardSelected: {
    borderColor: '#000000',
    borderWidth: 2,
  },
  methodIcon: {
    fontSize: 24,
    marginRight: 14,
  },
  methodInfo: {
    flex: 1,
  },
  methodLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
  },
  methodSub: {
    fontSize: 13,
    color: '#757575',
    marginTop: 2,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: '#000000',
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000000',
  },
  addButton: {
    height: 52,
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 8,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
    marginBottom: 20,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
  },
  infoBox: {
    backgroundColor: '#F6F6F6',
    borderRadius: 8,
    padding: 16,
    marginBottom: 32,
  },
  infoText: {
    fontSize: 13,
    color: '#757575',
    lineHeight: 20,
  },
  // ── Total ──
  totalCard: {
    backgroundColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: '#FFFFFF',
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  // ── Transacciones ──
  loader: {
    marginVertical: 20,
  },
  errorText: {
    fontSize: 14,
    color: '#E11900',
    textAlign: 'center',
    marginVertical: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
  },
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
    paddingVertical: 16,
  },
  transactionInfo: {
    flex: 1,
    marginRight: 12,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 4,
  },
  transactionDate: {
    fontSize: 12,
    color: '#757575',
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  transactionStatus: {
    fontSize: 12,
    color: '#05A357',
  },
});

export default PaymentScreen;