import { useState } from 'react'
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native'
import { router } from 'expo-router'
import { useSocket } from '../hooks/useSocket'

export default function HomeScreen() {
  const [displayName, setDisplayName] = useState('')
  const [roomCode, setRoomCode] = useState('')
  const [mode, setMode] = useState<'home' | 'join' | 'create'>('home')
  const { createRoom, joinRoom } = useSocket()

  const handleCreate = () => {
    if (!displayName.trim()) return
    createRoom(displayName.trim(), (room) => {
      router.push(`/lobby/${room.code}`)
    })
  }

  const handleJoin = () => {
    if (!displayName.trim() || !roomCode.trim()) return
    joinRoom(roomCode.trim().toUpperCase(), displayName.trim(), (room) => {
      router.push(`/lobby/${room.code}`)
    })
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={s.root}>
      <Text style={s.logo}>🍜 FUUD</Text>
      <Text style={s.tagline}>Bracket Wars for the culture</Text>

      {mode === 'home' && (
        <View style={s.btnGroup}>
          <TouchableOpacity style={s.btn} onPress={() => setMode('create')}>
            <Text style={s.btnText}>Create Room</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[s.btn, s.btnOutline]} onPress={() => setMode('join')}>
            <Text style={[s.btnText, s.btnTextOutline]}>Join Room</Text>
          </TouchableOpacity>
        </View>
      )}

      {(mode === 'create' || mode === 'join') && (
        <View style={s.form}>
          <TextInput
            style={s.input}
            placeholder="Your name"
            placeholderTextColor="#666"
            value={displayName}
            onChangeText={setDisplayName}
            maxLength={24}
          />
          {mode === 'join' && (
            <TextInput
              style={s.input}
              placeholder="Room code"
              placeholderTextColor="#666"
              value={roomCode}
              onChangeText={(t) => setRoomCode(t.toUpperCase())}
              maxLength={6}
              autoCapitalize="characters"
            />
          )}
          <TouchableOpacity
            style={s.btn}
            onPress={mode === 'create' ? handleCreate : handleJoin}
          >
            <Text style={s.btnText}>{mode === 'create' ? 'Create' : 'Join'}</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => setMode('home')}>
            <Text style={s.back}>← Back</Text>
          </TouchableOpacity>
        </View>
      )}
    </KeyboardAvoidingView>
  )
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0f0f0f', alignItems: 'center', justifyContent: 'center', padding: 24 },
  logo: { fontSize: 48, fontWeight: '900', color: '#fff', marginBottom: 8 },
  tagline: { fontSize: 14, color: '#888', marginBottom: 48 },
  btnGroup: { width: '100%', gap: 12 },
  form: { width: '100%', gap: 12 },
  btn: { backgroundColor: '#FF3D00', borderRadius: 12, paddingVertical: 16, alignItems: 'center' },
  btnOutline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: '#FF3D00' },
  btnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  btnTextOutline: { color: '#FF3D00' },
  input: { backgroundColor: '#1c1c1c', color: '#fff', borderRadius: 12, paddingHorizontal: 16, paddingVertical: 14, fontSize: 16 },
  back: { color: '#666', textAlign: 'center', marginTop: 8 },
})
