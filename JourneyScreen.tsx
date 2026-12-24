import React from 'react';
import { SafeAreaView, View, Text, FlatList, StyleSheet, Image } from 'react-native';
import { useTheme } from './ThemeContext';
import { useGlobal, Session } from './GlobalContext';

function responseLabel(response: unknown): string {
  if (typeof response === 'string') return response;
  if (response == null) return 'A shared moment';
  return JSON.stringify(response);
}

export default function JourneyScreen() {
  const { theme } = useTheme();
  const { history } = useGlobal();

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.header, { color: theme.colors.text }]}>Our Journey</Text>
      {history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={{ color: theme.colors.text }}>No saved moments yet. Start an activity together.</Text>
        </View>
      ) : (
        <FlatList
          data={[...history].reverse()}
          keyExtractor={(item) => item.sessionId}
          renderItem={({ item }: { item: Session }) => (
            <View style={[styles.itemContainer, { borderColor: theme.colors.border }]}>
              <Text style={[styles.timestamp, { color: theme.colors.text }]}>
                {new Date(item.timestamp ?? Date.now()).toLocaleString()}
              </Text>
              <Text style={{ color: theme.colors.text }}>Activity: {item.activityId}</Text>
              <Text style={{ color: theme.colors.text }}>Turn: {item.turn}</Text>
              <Text style={{ color: theme.colors.text }}>Moment: {responseLabel(item.response)}</Text>
              {item.mediaUrls.map((url, index) => (
                <Image key={`${item.sessionId}-${index}`} source={{ uri: url }} style={styles.media} />
              ))}
            </View>
          )}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: '600', marginBottom: 12 },
  emptyContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  list: { paddingBottom: 16 },
  itemContainer: { padding: 12, borderBottomWidth: 1 },
  timestamp: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  media: { width: 100, height: 100, marginTop: 8, borderRadius: 8 },
});
