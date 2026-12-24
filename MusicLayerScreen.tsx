import React, { useState, useEffect } from 'react';
import { SafeAreaView, View, Text, Button, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import { Audio } from 'expo-av';
import axios from 'axios';
import { useGlobal } from './GlobalContext';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from './navigationTypes';

export default function MusicLayerScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { session, setSession } = useGlobal();
  const [step, setStep] = useState<'recordBase' | 'recordLayer' | 'submit'>('recordBase');
  const [baseRecording, setBaseRecording] = useState<Audio.Recording | null>(null);
  const [layerRecording, setLayerRecording] = useState<Audio.Recording | null>(null);
  const [baseUri, setBaseUri] = useState<string | null>(null);
  const [layerUri, setLayerUri] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [sound, setSound] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    return () => {
      sound?.unloadAsync();
    };
  }, [sound]);

  const startBaseRecording = async () => {
    try {
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setBaseRecording(recording);
    } catch {
      Alert.alert('Error', 'Could not start recording.');
    }
  };

  const stopBaseRecording = async () => {
    if (!baseRecording) return;
    await baseRecording.stopAndUnloadAsync();
    const uri = baseRecording.getURI()!;
    setBaseUri(uri);
    setBaseRecording(null);
    setStep('recordLayer');
  };

  const startLayerRecording = async () => {
    if (!baseUri) return;
    try {
      const { sound: s } = await Audio.Sound.createAsync({ uri: baseUri });
      setSound(s);
      await s.playAsync();
      await Audio.setAudioModeAsync({ allowsRecordingIOS: true, playsInSilentModeIOS: true });
      const { recording } = await Audio.Recording.createAsync(Audio.RecordingOptionsPresets.HIGH_QUALITY);
      setLayerRecording(recording);
    } catch {
      Alert.alert('Error', 'Could not start layer recording.');
    }
  };

  const stopLayerRecording = async () => {
    if (!layerRecording || !sound) return;
    await layerRecording.stopAndUnloadAsync();
    await sound.stopAsync();
    const uri = layerRecording.getURI()!;
    setLayerUri(uri);
    setLayerRecording(null);
    setStep('submit');
  };

  const handleSubmit = async () => {
    if (!session || !baseUri || !layerUri) return;
    setLoading(true);
    try {
      const mediaUrls: string[] = [];
      for (const uri of [baseUri, layerUri]) {
        const form = new FormData();
        form.append('file', { uri, name: uri.split('/').pop() ?? 'recording.m4a', type: 'audio/m4a' } as unknown as Blob);
        const resp = await axios.post('/media/upload', form, { headers: { 'Content-Type': 'multipart/form-data' } });
        mediaUrls.push(resp.data.url);
      }
      const respSession = await axios.post('/sessions', {
        activityId: session.activityId,
        turn: session.turn,
        response: {},
        mediaUrls,
      });
      const { sessionId, timestamp } = respSession.data;
      setSession({ sessionId, activityId: session.activityId, turn: session.turn, response: {}, mediaUrls, data: {}, timestamp });
      navigation.navigate('Journey');
    } catch {
      Alert.alert('Error', 'Failed to submit your music layers.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {step === 'recordBase' && (
        <View style={styles.stepContainer}>
          <Text style={styles.label}>Step 1: Record your melody</Text>
          <Button title={baseRecording ? 'Stop Recording' : 'Start Recording'} onPress={baseRecording ? stopBaseRecording : startBaseRecording} />
        </View>
      )}
      {step === 'recordLayer' && (
        <View style={styles.stepContainer}>
          <Text style={styles.label}>Step 2: Record your harmony</Text>
          <Button title={layerRecording ? 'Stop Harmony Recording' : 'Start Harmony Recording'} onPress={layerRecording ? stopLayerRecording : startLayerRecording} />
        </View>
      )}
      {step === 'submit' && (
        <View style={styles.stepContainer}>
          <Text style={styles.label}>Step 3: Submit your duet</Text>
          <Button title="Submit and View Journey" onPress={handleSubmit} />
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16, justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  stepContainer: { alignItems: 'center', marginBottom: 24 },
  label: { fontSize: 18, marginBottom: 12 },
});
