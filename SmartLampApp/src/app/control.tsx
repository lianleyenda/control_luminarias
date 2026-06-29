import mqtt from 'mqtt';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

const MQTT_BROKER = 'mqtt://broker.hivemq.com:1883';
const TOPIC_CONTROL = 'smartlamp/control';
const TOPIC_STATUS  = 'smartlamp/status';

export default function ControlScreen() {
  const [client, setClient] = useState<mqtt.MqttClient | null>(null);
  const [connected, setConnected] = useState(false);
  const [lampOn, setLampOn] = useState(false);

  useEffect(() => {
    const mqttClient = mqtt.connect(MQTT_BROKER, {
      clientId: 'SmartLampApp_' + Math.random().toString(16).slice(2),
    });

    mqttClient.on('connect', () => {
      setConnected(true);
      mqttClient.subscribe(TOPIC_STATUS);
    });

    mqttClient.on('message', (topic, payload) => {
      if (topic === TOPIC_STATUS) {
        setLampOn(payload.toString() === 'on');
      }
    });

    mqttClient.on('error', () => setConnected(false));
    mqttClient.on('disconnect', () => setConnected(false));

    setClient(mqttClient);

    // Cleanup al desmontar la pantalla
    return () => { mqttClient.end(); };
  }, []);

  function toggleLamp() {
    if (!client || !connected) return;
    const comando = lampOn ? 'off' : 'on';
    client.publish(TOPIC_CONTROL, comando);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Control de lámpara</Text>

      {/* Indicador de conexión MQTT */}
      <View style={styles.statusRow}>
        <View style={[styles.dot, connected ? styles.dotGreen : styles.dotRed]} />
        <Text style={styles.statusText}>
          {connected ? 'Conectado al broker' : 'Conectando...'}
        </Text>
      </View>

      {/* Ícono de lámpara */}
      <Text style={styles.lamp}>{lampOn ? '💡' : '🌑'}</Text>
      <Text style={styles.lampState}>{lampOn ? 'Encendida' : 'Apagada'}</Text>

      {/* Botón de control */}
      {connected ? (
        <TouchableOpacity
          style={[styles.button, lampOn ? styles.buttonOff : styles.buttonOn]}
          onPress={toggleLamp}
        >
          <Text style={styles.buttonText}>{lampOn ? 'Apagar' : 'Encender'}</Text>
        </TouchableOpacity>
      ) : (
        <ActivityIndicator size="large" color="#2196F3" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 24 },
  title: { fontSize: 24, fontWeight: 'bold' },
  statusRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dot: { width: 10, height: 10, borderRadius: 5 },
  dotGreen: { backgroundColor: '#4CAF50' },
  dotRed: { backgroundColor: '#F44336' },
  statusText: { fontSize: 14, color: '#555' },
  lamp: { fontSize: 100 },
  lampState: { fontSize: 20, fontWeight: '600' },
  button: { paddingHorizontal: 48, paddingVertical: 16, borderRadius: 12 },
  buttonOn: { backgroundColor: '#FFC107' },
  buttonOff: { backgroundColor: '#607D8B' },
  buttonText: { color: 'white', fontWeight: 'bold', fontSize: 18 },
});