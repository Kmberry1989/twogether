import React from 'react';
import { SafeAreaView, Text, Button, StyleSheet, View } from 'react-native';
import { useTheme } from './ThemeContext';

export default function SettingsScreen() {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme.colors.background === '#121212';

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Text style={[styles.header, { color: theme.colors.text }]}>Settings</Text>
      <View style={[styles.card, { borderColor: theme.colors.border, backgroundColor: theme.colors.card }]}>
        <Text style={[styles.label, { color: theme.colors.text }]}>Appearance</Text>
        <Text style={[styles.description, { color: theme.colors.text }]}>Choose a comfortable display theme.</Text>
        <Button title={`Switch to ${isDark ? 'light' : 'dark'} theme`} onPress={toggleTheme} />
      </View>
      <Text style={[styles.note, { color: theme.colors.text }]}>Daily reminders can be adjusted in your device notification settings.</Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 16 },
  header: { fontSize: 24, fontWeight: '600', marginBottom: 16 },
  card: { borderWidth: 1, borderRadius: 12, padding: 16 },
  label: { fontSize: 18, fontWeight: '600', marginBottom: 6 },
  description: { marginBottom: 12 },
  note: { marginTop: 16, lineHeight: 21 },
});
