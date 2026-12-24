import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, Button, ActivityIndicator, Alert, StyleSheet } from 'react-native';
import axios from 'axios';
import { StackNavigationProp } from '@react-navigation/stack';
import { useGlobal } from './GlobalContext';
import { RootStackParamList } from './navigationTypes';

interface DrawingActivity {
  activityId: string;
  type: 'drawing';
  payload: { prompt: string; question?: string };
  startingTurn: 'A' | 'B';
}

export default function PictionaryScreen({ navigation }: { navigation: StackNavigationProp<RootStackParamList, 'Pictionary'> }) {
  const { addSession } = useGlobal();
  const [activity, setActivity] = useState<DrawingActivity | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let mounted = true;
    axios.get<DrawingActivity>('/activity/today')
      .then(({ data }) => { if (mounted && data.type === 'drawing') setActivity(data); })
      .catch(() => Alert.alert('Could not load drawing', 'Check your connection and try again.'))
      .finally(() => { if (mounted) setLoading(false); });
    return () => { mounted = false; };
  }, []);

  const finishDrawing = () => {
    if (!activity || saving) return;
    setSaving(true);
    addSession({
      sessionId: `${activity.activityId}-${Date.now()}`,
      activityId: activity.activityId,
      turn: activity.startingTurn,
      response: { prompt: activity.payload.prompt, completed: true },
      mediaUrls: [],
      timestamp: Date.now(),
    });
    navigation.navigate('Journey');
  };

  if (loading) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" /></SafeAreaView>;
  if (!activity) return <SafeAreaView style={styles.center}><Text>No drawing activity is available.</Text><Button title="Back" onPress={() => navigation.navigate('Main')} /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Pictionary</Text>
      <View style={styles.card}>
        <Text style={styles.prompt}>{activity.payload.prompt || activity.payload.question}</Text>
        <Text style={styles.help}>Draw this together on paper, then save the moment to your journey.</Text>
        <Button title="Save drawing moment" onPress={finishDrawing} disabled={saving} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, justifyContent: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 20 },
  title: { fontSize: 26, fontWeight: '600', textAlign: 'center', marginBottom: 16 },
  card: { padding: 18, borderWidth: 1, borderRadius: 12 },
  prompt: { fontSize: 20, textAlign: 'center', marginBottom: 12 },
  help: { fontSize: 16, lineHeight: 22, textAlign: 'center', marginBottom: 20 },
});
