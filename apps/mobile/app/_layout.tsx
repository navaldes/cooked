import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: '#0f0f0f' },
          headerTintColor: '#fff',
          contentStyle: { backgroundColor: '#0f0f0f' },
        }}
      >
        <Stack.Screen name="index" options={{ title: 'Fuud', headerShown: false }} />
        <Stack.Screen name="lobby/[code]" options={{ title: 'Lobby' }} />
        <Stack.Screen name="game/[code]" options={{ title: 'Bracket Wars', headerShown: false }} />
      </Stack>
    </>
  )
}
