// src/Screens/PaymentScreen.js
import React, { useState, useEffect, useContext } from 'react';
import {View,Text,TouchableOpacity,StyleSheet,ScrollView,Alert,ActivityIndicator} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppContext } from '../Context/AppContext';
import { COLORS, globalStyles } from '../Styles/globalStyles';

// Metodos de pago estáticos 
const PAYMENT_METHODS = [
  { id: 'mp', type: 'mercadopago', label: 'Mercado Pago', last4: null, icon: '🔵' },
  { id: 'cash', type: 'cash', label: 'Efectivo', last4: null, icon: '💵' },
];

const formatPrice = (amount) => `$ ${amount.toLocaleString('es-CO')}`;

const PaymentScreen = () => {

  const { transactions, loadTransactions } = useContext(AppContext);

  // Estados locales 
  const [selectedMethod, setSelectedMethod] = useState('card_1');
  const [activeTab, setActiveTab]           = useState('methods');
  const [loading, setLoading]               = useState(false);
  const [error, setError]                   = useState(null);

  // Carga transacciones al entrar  
  useEffect(() => {
    const fetchTransactions = async () => {
      try {
        setLoading(true);
        setError(null);
        await loadTransactions();
      } catch (err) {
        console.error('fetchTransactions error:', err);
        setError('No se pudieron cargar las transacciones.');
      } finally {
        setLoading(false);
      }
    };
    fetchTransactions();
  }, []);

  // ── Total gastado 
  const totalSpent = transactions.reduce((sum, tx) => sum + tx.amount, 0);

  const handleAddMethod = () => {
    Alert.alert(
      'Agregar método',
      'La integración con Stripe y Mercado Pago estará disponible próximamente.',
    );
  };

  return (
    <SafeAreaView style={globalStyles.safeArea}>
      <View style={styles.container}>

        <Text style={globalStyles.title}>Pagos</Text>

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
                      <Text style={globalStyles.mutedText}>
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

              {/* Botón agregar método */}
              <TouchableOpacity
                style={styles.addButton}
                onPress={handleAddMethod}
              >
                <Text style={styles.addButtonText}>+ Agregar método de pago</Text>
              </TouchableOpacity>

              <View style={styles.infoBox}>
                <Text style={globalStyles.mutedText}>
                  💡 La integración con Stripe y Mercado Pago estará disponible próximamente.
                </Text>
              </View>
            </View>
          )}

          {/* Tab Transacciones*/}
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

              {/*Cargando*/}
              {loading && (
                <ActivityIndicator
                  size="small"
                  color={COLORS.primary}
                  style={styles.loader}
                />
              )}

              {/*Error*/}
              {error && (
                <Text style={globalStyles.errorText}>{error}</Text>
              )}

              {/*Lista vacía */}
              {!loading && !error && transactions.length === 0 && (
                <View style={globalStyles.emptyState}>
                  <Text style={globalStyles.emptyIcon}>💳</Text>
                  <Text style={globalStyles.emptyText}>
                    Aún no tienes transacciones.
                  </Text>
                </View>
              )}

              {/*Lista de transacciones */}
              {!loading && transactions.map((tx) => (
                <View key={tx.id} style={styles.transactionCard}>
                  <View style={styles.transactionInfo}>
                    <Text style={styles.transactionDescription}>
                      {tx.description}
                    </Text>
                    <Text style={globalStyles.mutedText}>{tx.date}</Text>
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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  // ── Tabs ──
  tabsContainer: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    marginBottom: 24,
  },
  tab: {
    flex: 1,
    paddingBottom: 12,
    alignItems: 'center',
  },
  tabActive: {
    borderBottomWidth: 2,
    borderBottomColor: COLORS.primary,
  },
  tabText: {
    fontSize: 14,
    color: COLORS.textSecondary,
    fontWeight: '600',
  },
  tabTextActive: {
    color: COLORS.primary,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.textSecondary,
    marginBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  // ── Métodos ──
  methodCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    padding: 16,
    marginBottom: 10,
    backgroundColor: COLORS.surface,
  },
  methodCardSelected: {
    borderColor: COLORS.primary,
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
    color: COLORS.textPrimary,
  },
  radioCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: COLORS.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioCircleSelected: {
    borderColor: COLORS.primary,
  },
  radioDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
  },
  addButton: {
    height: 52,
    borderWidth: 1,
    borderColor: COLORS.primary,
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
    color: COLORS.primary,
  },
  infoBox: {
    backgroundColor: COLORS.background,
    borderRadius: 8,
    padding: 16,
    marginBottom: 32,
  },
  // ── Total ──
  totalCard: {
    backgroundColor: COLORS.primary,
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  totalLabel: {
    fontSize: 14,
    color: COLORS.surface,
    fontWeight: '600',
  },
  totalValue: {
    fontSize: 22,
    color: COLORS.surface,
    fontWeight: 'bold',
  },
  loader: {
    marginVertical: 20,
  },
  // ── Transacciones ──
  transactionCard: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingVertical: 16,
  },
  transactionInfo: {
    flex: 1,
    marginRight: 12,
  },
  transactionDescription: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  transactionRight: {
    alignItems: 'flex-end',
  },
  transactionAmount: {
    fontSize: 15,
    fontWeight: 'bold',
    color: COLORS.textPrimary,
    marginBottom: 4,
  },
  transactionStatus: {
    fontSize: 12,
    color: COLORS.success,
  },
});

export default PaymentScreen;