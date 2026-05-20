// src/Screens/Register/RegisterScreen.js

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Image,
  Alert,
} from 'react-native';
import { launchImageLibrary } from 'react-native-image-picker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { collection, addDoc } from 'firebase/firestore';
import { db } from '../config/firebase';

const GENDER_OPTIONS = ['Masculino', 'Femenino', 'No binario', 'Prefiero no decir'];
const LANGUAGE_OPTIONS = ['Español', 'English'];

const RegisterScreen = ({ onRegisterComplete }) => {

  const [name, setName]         = useState('');
  const [phone, setPhone]       = useState('');
  const [email, setEmail]       = useState('');
  const [gender, setGender]     = useState('');
  const [language, setLanguage] = useState('Español');
  const [photo, setPhoto]       = useState(null);

  const [errors, setErrors] = useState({
    name: '',
    phone: '',
    email: '',
    gender: '',
  });

  const [showGenderOptions, setShowGenderOptions]     = useState(false);
  const [showLanguageOptions, setShowLanguageOptions] = useState(false);
  const [loading, setLoading]                         = useState(false);

  const handlePickImage = () => {
    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.didCancel) return;
      if (response.assets && response.assets.length > 0) {
        setPhoto(response.assets[0].uri);
      }
    });
  };

  const validate = () => {
    let valid = true;
    const newErrors = { name: '', phone: '', email: '', gender: '' };

    if (!name.trim()) {
      newErrors.name = 'El nombre es obligatorio';
      valid = false;
    }

    const phoneRegex = /^[0-9]{10}$/;
    if (!phone.trim()) {
      newErrors.phone = 'El celular es obligatorio';
      valid = false;
    } else if (!phoneRegex.test(phone)) {
      newErrors.phone = 'Debe tener exactamente 10 dígitos';
      valid = false;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      newErrors.email = 'El correo es obligatorio';
      valid = false;
    } else if (!emailRegex.test(email)) {
      newErrors.email = 'Ingresa un correo válido (Ej: juan@correo.com)';
      valid = false;
    }

    if (!gender) {
      newErrors.gender = 'Selecciona un género';
      valid = false;
    }

    setErrors(newErrors);
    return valid;
  };

  // ── Registrar usuario en Firestore ───────────
  const handleRegister = async () => {
    if (!validate()) return;
    setLoading(true);

    try {
      // ── Guarda el usuario en Firestore ──
      const userData = {
        name,
        phone,
        email,
        gender,
        language,
        photo: photo || null,
        createdAt: new Date().toISOString(),
      };

      const docRef = await addDoc(collection(db, 'users'), userData);

      // ── Guarda el ID en AsyncStorage para persistir sesión ──
      await AsyncStorage.setItem('userId', docRef.id);

      Alert.alert('¡Bienvenido!', 'Tu cuenta fue creada correctamente.', [
        {
          text: 'Continuar',
          onPress: () => onRegisterComplete && onRegisterComplete(),
        },
      ]);
    } catch (error) {
      console.error('handleRegister error:', error);
      Alert.alert('Error', 'No se pudo guardar tu información. Intenta de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>

      <Text style={styles.brand}>UberClone</Text>
      <Text style={styles.title}>Crear cuenta</Text>
      <Text style={styles.subtitle}>Completa tus datos para comenzar</Text>

      <TouchableOpacity style={styles.photoContainer} onPress={handlePickImage}>
        {photo ? (
          <Image source={{ uri: photo }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoPlaceholderText}>📷 Agregar foto</Text>
          </View>
        )}
      </TouchableOpacity>

      <Text style={styles.label}>Nombre completo</Text>
      <TextInput
        style={[styles.input, errors.name ? styles.inputError : null]}
        placeholder="Ej: Juan Pérez"
        value={name}
        onChangeText={(text) => {
          setName(text);
          setErrors((prev) => ({ ...prev, name: '' }));
        }}
        maxLength={50}
      />
      {errors.name ? <Text style={styles.errorText}>{errors.name}</Text> : null}

      <Text style={styles.label}>Número de celular</Text>
      <TextInput
        style={[styles.input, errors.phone ? styles.inputError : null]}
        placeholder="Ej: 3001234567"
        value={phone}
        onChangeText={(text) => {
          setPhone(text);
          setErrors((prev) => ({ ...prev, phone: '' }));
        }}
        keyboardType="numeric"
        maxLength={10}
      />
      {errors.phone ? <Text style={styles.errorText}>{errors.phone}</Text> : null}

      <Text style={styles.label}>Correo electrónico</Text>
      <TextInput
        style={[styles.input, errors.email ? styles.inputError : null]}
        placeholder="Ej: juan@correo.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          setErrors((prev) => ({ ...prev, email: '' }));
        }}
        keyboardType="email-address"
        autoCapitalize="none"
      />
      {errors.email ? <Text style={styles.errorText}>{errors.email}</Text> : null}

      <Text style={styles.label}>Género</Text>
      <TouchableOpacity
        style={[styles.input, styles.dropdown, errors.gender ? styles.inputError : null]}
        onPress={() => {
          setShowGenderOptions(!showGenderOptions);
          setShowLanguageOptions(false);
        }}
      >
        <Text style={gender ? styles.dropdownSelected : styles.dropdownPlaceholder}>
          {gender || 'Selecciona una opción'}
        </Text>
        <Text>{showGenderOptions ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {showGenderOptions && (
        <View style={styles.optionsList}>
          {GENDER_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.optionItem}
              onPress={() => {
                setGender(option);
                setShowGenderOptions(false);
                setErrors((prev) => ({ ...prev, gender: '' }));
              }}
            >
              <Text style={styles.optionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
      {errors.gender ? <Text style={styles.errorText}>{errors.gender}</Text> : null}

      <Text style={styles.label}>Idioma</Text>
      <TouchableOpacity
        style={[styles.input, styles.dropdown]}
        onPress={() => {
          setShowLanguageOptions(!showLanguageOptions);
          setShowGenderOptions(false);
        }}
      >
        <Text style={styles.dropdownSelected}>{language}</Text>
        <Text>{showLanguageOptions ? '▲' : '▼'}</Text>
      </TouchableOpacity>

      {showLanguageOptions && (
        <View style={styles.optionsList}>
          {LANGUAGE_OPTIONS.map((option) => (
            <TouchableOpacity
              key={option}
              style={styles.optionItem}
              onPress={() => {
                setLanguage(option);
                setShowLanguageOptions(false);
              }}
            >
              <Text style={styles.optionText}>{option}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <TouchableOpacity
        style={[styles.button, loading && styles.buttonDisabled]}
        onPress={handleRegister}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? 'Creando cuenta...' : 'Crear cuenta'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.legal}>
        Al continuar aceptas los términos y la política de privacidad de UberClone.
      </Text>

    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  brand: {
    fontSize: 16,
    fontWeight: '600',
    color: '#757575',
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 32,
  },
  photoContainer: {
    alignSelf: 'center',
    marginBottom: 32,
  },
  photo: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  photoPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#F6F6F6',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  photoPlaceholderText: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 6,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    paddingHorizontal: 16,
    fontSize: 15,
    color: '#000000',
    marginBottom: 4,
    justifyContent: 'center',
  },
  inputError: {
    borderColor: '#E11900',
  },
  errorText: {
    fontSize: 12,
    color: '#E11900',
    marginBottom: 16,
  },
  dropdown: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dropdownSelected: {
    fontSize: 15,
    color: '#000000',
  },
  dropdownPlaceholder: {
    fontSize: 15,
    color: '#757575',
  },
  optionsList: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    marginBottom: 4,
    overflow: 'hidden',
  },
  optionItem: {
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  optionText: {
    fontSize: 15,
    color: '#000000',
  },
  button: {
    height: 52,
    backgroundColor: '#000000',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 16,
  },
  buttonDisabled: {
    backgroundColor: '#AFAFAF',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  legal: {
    fontSize: 12,
    color: '#757575',
    textAlign: 'center',
    lineHeight: 18,
  },
});

export default RegisterScreen;