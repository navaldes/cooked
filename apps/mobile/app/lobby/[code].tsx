import { View, Text, TouchableOpacity, FlatList, StyleSheet } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { useRoomStore } from '../../store/roomStore'
import { useSocket } from '../../hooks/useSocket'

export default function LobbyScreen() {
  const { code } = useLocalSearchParams<{ code: string }>()
  const room = useRoomStore((s) => s.room)
  const { startGame } = useSocket()
  const isHost = room?.hostId === room?.players.find((p) => p.isHost)?.id

  if (!room) return <View style={s.root}><Text style={s.text}>Connecting...</Text></View>

  return (
    <View style={s.root}>
      <Text style={s.code}>{code}</Text>
      <Text style={s.label}>Share this code with friends</Text>

      <Text style={s.section}>Players ({room.players.length}/{room.maxPlayers})</Text>
      <FlatList
        data={room.players}
        keyExtractor={(p) => p.id}
        renderItem={({ item }) => (
          <View style={s.player}>
            <Text style={s.playerName}>{item.displayName} {item.isHost ? '👑' : ''}</Text>
          </View>
        )}
      />

      {isHost && (
        <TouchableOpacity style={s.btn} onPress={() => startGame()}>
          <Text style={s.btnText}>Start Game</Text>
        </TouchableOpacity>
      )}
      {!isHost && (
        <Text style={s.waiting}>Waiting for host to start...</Text>
      )}
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f0f0f', padding: 24 },
  code: { fontSize: 48, fontWeight: '900', color: '#FF3D00', textAlign: 'center', letterSpacing: 8 },
  label: { color: '#666', textAlign: 'center', marginBottom: 32 },
  section: { color: '#fff', fontSize: 16, fontWeight: '700', marginBottom: 12 },
  player: { backgroundColor: '#1c1c1c', padding: 14, borderRadius: 10, marginBottom: 8 },
  playerName: { color: '#fff', fontSize: 15 },
  btn: { backgroundColor: '#FF3D00', borderRadius: 12, paddingVertical: 16, alignItems: 'center', marginTop: 24 },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  waiting: { color: '#666', textAlign: 'center', marginTop: 24 },
  text: { color: '#fff' },
})
