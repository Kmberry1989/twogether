import React, { useState } from 'react';
import { SafeAreaView, Text, Button, StyleSheet, View } from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useGlobal } from './GlobalContext';
import { RootStackParamList } from './navigationTypes';

const prompts = [
  'Making breakfast together',
  'Looking for a missing sock',
  'Trying to take a perfect photo',
  'Dancing in the kitchen',
  'Packing for a weekend away',
  'Watering a very dramatic plant',
  'Building a blanket fort',
  'Walking a dog in the rain',
];

export default function CharadesScreen({ navigation }: { navigation: StackNavigationProp<RootStackParamList, 'Charades'> }) {
  const { addSession } = useGlobal();
  const [prompt, setPrompt] = useState(() => prompts[Math.floor(Math.random() * prompts.length)]);

  const nextPrompt = () => {
    const options = prompts.filter((item) => item !== prompt);
    setPrompt(options[Math.floor(Math.random() * options.length)]);
  };

  const saveMoment = () => {
    addSession({
      sessionId: `charades-${Date.now()}`,
      activityId: 'charades',
      turn: 'A',
      response: { prompt, completed: true },
      mediaUrls: [],
      timestamp: Date.now(),
    });
    navigation.navigate('Journey');
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Charades</Text>
      <View style={styles.card}>
        <Text style={styles.instruction}>Act this out without speaking. Let your person guess.</Text>
        <Text accessibilityLiveRegion="polite" style={styles.prompt}>{prompt}</Text>
        <Button title="Another prompt" onPress={nextPrompt} />
      </View>
      <Button title="Save this moment" onPress={saveMoment} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 20, marginBottom: 16, gap: 14 },
  instruction: { textAlign: 'center', fontSize: 16 },
  prompt: { textAlign: 'center', fontSize: 22, fontWeight: '600', marginVertical: 8 },
});
