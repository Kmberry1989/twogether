import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import HomeScreen from './HomeScreen';
import JourneyScreen from './JourneyScreen';
import SettingsScreen from './SettingsScreen';
import RewardsScreen from './RewardsScreen';
import { MainTabParamList } from './navigationTypes';

const Tabs = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tabs.Navigator screenOptions={{ headerShown: true, tabBarHideOnKeyboard: true }}>
      <Tabs.Screen name="Home" component={HomeScreen} options={{ title: 'Today' }} />
      <Tabs.Screen name="Journey" component={JourneyScreen} options={{ title: 'Journey' }} />
      <Tabs.Screen name="Rewards" component={RewardsScreen} options={{ title: 'Rewards' }} />
      <Tabs.Screen name="Settings" component={SettingsScreen} options={{ title: 'Settings' }} />
    </Tabs.Navigator>
  );
}
