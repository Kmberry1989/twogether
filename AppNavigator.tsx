import React from 'react';
import { ActivityIndicator, SafeAreaView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import OnboardingScreen from './OnboardingScreen';
import MainTabNavigator from './MainTabNavigator';
import ActivityScreen from './ActivityScreen';
import PictionaryScreen from './PictionaryScreen';
import MusicLayerScreen from './MusicLayerScreen';
import CharadesScreen from './CharadesScreen';
import { useAuth } from './AuthContext';
import { useGlobal } from './GlobalContext';
import { RootStackParamList } from './navigationTypes';

const Stack = createStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  const { token, isLoading } = useAuth();
  const { couple, isHydrated } = useGlobal();
  if (isLoading || !isHydrated) {
    return <SafeAreaView style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}><ActivityIndicator size="large" /></SafeAreaView>;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={token && couple ? 'Main' : 'Onboarding'}>
        <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        <Stack.Screen name="Main" component={MainTabNavigator} />
        <Stack.Screen name="Activity" component={ActivityScreen} />
        <Stack.Screen name="Pictionary" component={PictionaryScreen} />
        <Stack.Screen name="MusicLayer" component={MusicLayerScreen} />
        <Stack.Screen name="Charades" component={CharadesScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
