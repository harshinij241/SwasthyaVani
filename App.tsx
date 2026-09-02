// SwasthyaVani — Root App with Navigation
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { StatusBar } from 'expo-status-bar';

import { AppProvider } from './src/context/AppContext';
import { RootStackParamList } from './src/navigation/types';

import SplashScreen from './src/screens/SplashScreen';
import HomeScreen from './src/screens/HomeScreen';
import LanguageSelectionScreen from './src/screens/LanguageSelectionScreen';
import PatientIntakeScreen from './src/screens/PatientIntakeScreen';
import VoiceConversationScreen from './src/screens/VoiceConversationScreen';
import TriageResultScreen from './src/screens/TriageResultScreen';
import DoctorSummaryScreen from './src/screens/DoctorSummaryScreen';
import ConsultationHistoryScreen from './src/screens/ConsultationHistoryScreen';
import SettingsScreen from './src/screens/SettingsScreen';
import DemoSelectionScreen from './src/screens/DemoSelectionScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <AppProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Splash"
            screenOptions={{
              headerShown: false,
              animation: 'slide_from_right',
              contentStyle: { backgroundColor: '#F8FAFA' },
            }}
          >
            <Stack.Screen name="Splash" component={SplashScreen} />
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen
              name="LanguageSelection"
              component={LanguageSelectionScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
            <Stack.Screen name="PatientIntake" component={PatientIntakeScreen} />
            <Stack.Screen name="VoiceConversation" component={VoiceConversationScreen} />
            <Stack.Screen name="TriageResult" component={TriageResultScreen} />
            <Stack.Screen name="DoctorSummary" component={DoctorSummaryScreen} />
            <Stack.Screen name="ConsultationHistory" component={ConsultationHistoryScreen} />
            <Stack.Screen name="Settings" component={SettingsScreen} />
            <Stack.Screen
              name="DemoSelection"
              component={DemoSelectionScreen}
              options={{ animation: 'slide_from_bottom' }}
            />
          </Stack.Navigator>
        </NavigationContainer>
      </AppProvider>
    </GestureHandlerRootView>
  );
}
