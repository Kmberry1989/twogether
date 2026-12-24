import React, { useEffect, useState } from 'react';
import { SafeAreaView, View, Text, Button, ActivityIndicator, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { useGlobal, Session } from './GlobalContext';
import { RootStackParamList } from './navigationTypes';

interface DailyActivity { activityId: string; question: string; options: string[]; turn: 'A' | 'B' }
const dailyActivity: DailyActivity = { activityId: 'trivia1', question: 'What small thing made us smile this week?', options: ['A shared meal', 'A kind message', 'A silly moment'], turn: 'A' };

export default function HomeScreen() {
  const navigation = useNavigation<StackNavigationProp<RootStackParamList>>();
  const { couple, addSession, setSession } = useGlobal();
  const [loading, setLoading] = useState(true);
  const [activity, setActivity] = useState<DailyActivity | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => { setActivity(dailyActivity); setLoading(false); }, 250);
    return () => clearTimeout(timer);
  }, []);

  const answerActivity = (answer: string) => {
    if (!activity) return;
    const saved: Session = {
      sessionId: `${activity.activityId}-${Date.now()}`,
      activityId: activity.activityId,
      turn: activity.turn,
      response: { answer },
      mediaUrls: [],
      timestamp: Date.now(),
    };
    setSession(saved);
    addSession(saved);
    navigation.navigate('Journey');
  };

  if (!couple) return <SafeAreaView style={styles.center}><Text>No couple profile is saved yet. Please restart onboarding.</Text><Button title="Restart onboarding" onPress={() => navigation.replace('Onboarding')} /></SafeAreaView>;
  if (loading || !activity) return <SafeAreaView style={styles.center}><ActivityIndicator size="large" /></SafeAreaView>;

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.title}>Today together</Text>
      <View style={styles.card}>
        <Text style={styles.question}>{activity.question}</Text>
        {activity.options.map((option) => <Button key={option} title={option} onPress={() => answerActivity(option)} />)}
      </View>
      <View style={styles.actions}>
        <Button title="Pictionary" onPress={() => navigation.navigate('Pictionary')} />
        <Button title="Charades" onPress={() => navigation.navigate('Charades')} />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 16 },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 },
  title: { fontSize: 26, fontWeight: '600', marginBottom: 12 },
  card: { padding: 16, borderWidth: 1, borderRadius: 12, gap: 8 },
  question: { fontSize: 19, marginBottom: 8 },
  actions: { marginTop: 20, gap: 10 },
});
