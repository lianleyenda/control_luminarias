import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const ESP32_IP = '192.168.4.1'; // IP fija del AP del ESP32

export default function ProvisionScreen() {
  const { apSSID, apPass } = useLocalSearchParams<{ apSSID: string; apPass: string }>();

  const [wifiSSID, setWifiSSID] = useState('');
  const [wifiPass, setWifiPass] = useState('');
  const [loading, setLoading] = useState(false);

  async function sendCredentials() {
    if (!wifiSSID) {
      Alert.alert('Error', 'Ingresá el nombre de tu red WiFi');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`http://${ESP32_IP}/config`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ssid: wifiSSID, password: wifiPass }),
      });

      if (response.ok) {
        Alert.alert(
          '¡Listo!',
          'La lámpara se está conectando a tu red. Esperá unos segundos.',
          [{ text: 'Ir al control', onPress: () => router.replace('/control') }]
        );
      } else {
        Alert.alert('Error', 'El ESP32 rechazó la configuración');
      }
    } catch (e) {
      Alert.alert(
        'Error de conexión',
        `No se pudo conectar al ESP32.\n¿Estás conectado a la red "${apSSID}"?`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Configurar red WiFi</Text>

      <Text style={styles.hint}>
        📡 Conectate primero a la red{' '}
        <Text style={styles.bold}>{apSSID}</Text> desde la configuración de tu
        celular, luego volvé acá.
      </Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nombre de tu red WiFi (SSID)</Text>
        <TextInput
          style={styles.input}
          placeholder="Mi red WiFi"
          value={wifiSSID}
          onChangeText={setWifiSSID}
          autoCapitalize="none"
        />

        <Text style={styles.label}>Contraseña</Text>
        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={wifiPass}
          onChangeText={setWifiPass}
          secureTextEntry
          autoCapitalize="none"
        />

        <TouchableOpacity
          style={[styles.button, loading && styles.buttonDisabled]}
          onPress={sendCredentials}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="white" />
          ) : (
            <Text style={styles.buttonText}>Enviar al ESP32</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, gap: 24, justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center' },
  hint: {
    fontSize: 14,
    textAlign: 'center',
    color: '#555',
    backgroundColor: '#FFF3CD',
    padding: 12,
    borderRadius: 8,
  },
  bold: { fontWeight: 'bold' },
  form: { gap: 12 },
  label: { fontSize: 14, fontWeight: '600', color: '#333' },
  input: {
    borderWidth: 1,
    borderColor: '#CCC',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: 'white',
  },
  button: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { backgroundColor: '#90CAF9' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});