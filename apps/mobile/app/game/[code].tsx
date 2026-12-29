import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native'
import { useRoomStore } from '../../store/roomStore'
import { useSocket } from '../../hooks/useSocket'

export default function GameScreen() {
  const room = useRoomStore((s) => s.room)
  const { vote } = useSocket()

  if (!room) return <View style={s.root}><Text style={s.text}>Loading...</Text></View>

  if (room.status === 'finished' && room.champion) {
    return (
      <View style={s.root}>
        <Text style={s.crown}>👑</Text>
        <Text style={s.champion}>{room.champion.name}</Text>
        <Text style={s.commentary}>{room.commentary}</Text>
      </View>
    )
  }

  const currentRound = room.rounds[room.currentRound - 1]
  if (!currentRound) return <View style={s.root}><Text style={s.text}>Starting...</Text></View>

  return (
    <View style={s.root}>
      <Text style={s.roundLabel}>Round {room.currentRound}</Text>
      <ScrollView showsVerticalScrollIndicator={false}>
        {currentRound.matchups.map((matchup) => (
          <View key={matchup.id} style={s.matchup}>
            <TouchableOpacity style={s.entry} onPress={() => vote(matchup.id, matchup.entryA.id)}>
              <Text style={s.entryName}>{matchup.entryA.name}</Text>
            </TouchableOpacity>
            <Text style={s.vs}>VS</Text>
            <TouchableOpacity style={s.entry} onPress={() => vote(matchup.id, matchup.entryB.id)}>
              <Text style={s.entryName}>{matchup.entryB.name}</Text>
            </TouchableOpacity>
          </View>
        ))}
      </ScrollView>
    </View>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f0f0f', padding: 24, alignItems: 'center' },
  text: { color: '#fff' },
  roundLabel: { color: '#888', fontSize: 14, marginBottom: 24, textTransform: 'uppercase', letterSpacing: 2 },
  matchup: { width: '100%', marginBottom: 24, alignItems: 'center' },
  entry: { width: '100%', backgroundColor: '#1c1c1c', borderRadius: 12, padding: 20, alignItems: 'center' },
  entryName: { color: '#fff', fontSize: 18, fontWeight: '700' },
  vs: { color: '#FF3D00', fontWeight: '900', fontSize: 14, marginVertical: 8 },
  crown: { fontSize: 64, marginBottom: 16 },
  champion: { color: '#FF3D00', fontSize: 32, fontWeight: '900', textAlign: 'center', marginBottom: 16 },
  commentary: { color: '#ccc', fontSize: 16, textAlign: 'center', lineHeight: 24 },
})
