import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';

import LoginScreen    from '../screens/LoginScreen';
import GenerateScreen from '../screens/GenerateScreen';
import ResultsScreen  from '../screens/ResultsScreen';
import DashboardScreen from '../screens/DashboardScreen';
import AgentsScreen   from '../screens/AgentsScreen';
import ProfileScreen  from '../screens/ProfileScreen';
import PlansScreen    from '../screens/PlansScreen';
import GiftScreen     from '../screens/GiftScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Login"
        screenOptions={{
          headerShown: false,           // ← NO top nav bar anywhere
          animation: 'slide_from_right',
          contentStyle: { backgroundColor: '#FFFFFF' },
        }}
      >
        {/* Auth */}
        <Stack.Screen name="Login"     component={LoginScreen} />

        {/* Main app screens — all with sidebar access */}
        <Stack.Screen name="App"       component={DashboardScreen} />
        <Stack.Screen name="Generate"  component={GenerateScreen} />
        <Stack.Screen name="Results"   component={ResultsScreen} />
        <Stack.Screen name="Dashboard" component={DashboardScreen} />
        <Stack.Screen name="Agents"    component={AgentsScreen} />
        <Stack.Screen name="Profile"   component={ProfileScreen} />
        <Stack.Screen name="Plans"     component={PlansScreen} />
        <Stack.Screen name="Gift"      component={GiftScreen} />
        <Stack.Screen name="Settings"  component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}