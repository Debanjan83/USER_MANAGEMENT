import { useState, useEffect, useRef, useCallback } from 'react'
import { Client } from '@stomp/stompjs'
import SockJS from 'sockjs-client'
import { useAuth } from '../context/AuthContext'
import { Spinner } from '../components/UI'
import api from '../api/axios'

function NewRoomModal({ users, onSave, onClose }) {
  const [form, setForm] = useState({ name: '', type: 'GROUP', memberIds: [] })
  const [loading, setLoading] = useState(false)
  const toggle = (id) => setForm(f => ({
    ...f,
    memberIds: f.memberIds.includes(id) ? f.memberIds.filter(x => x !== id) : [...f.memberIds, id]
  }))
  const submit = async e => {
    e.preventDefault(); setLoading(true)
    try { await onSave(form) } finally { setLoading(false) }
  }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="card w-full max-w-md animate-fade-up max-h-[85vh] flex flex-col">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-display font-700 text-lg text-white">New Chat Room</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-slate-300 text-xl">×</button>
        </div>
        <form onSubmit={submit} className="flex flex-col gap-4 overflow-y-auto">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Room Name</label>
            <input value={form.name} onChange={e => setForm(f => ({...f, name: e.target.value}))}
              className="input-field" placeholder="e.g. Project Alpha" required />
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-1.5 uppercase tracking-wider">Type</label>
            <select value={form.type} onChange={e => setForm(f => ({...f, type: e.target.value}))} className="input-field">
              <option value="GROUP">Group</option>
              <option value="DIRECT">Direct</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-wider">Add Members</label>
            <div className="space-y-1.5 max-h-48 overflow-y-auto">
              {users.map(u => (
                <label key={u.id} className={`flex items-center gap-3 p-2.5 rounded-lg border cursor-pointer transition-all
                  ${form.memberIds.includes(u.id) ? 'border-accent/30 bg-accent/5' : 'border-white/[0.06] hover:border-white/10'}`}>
                  <input type="checkbox" checked={form.memberIds.includes(u.id)}
                    onChange={() => toggle(u.id)} className="accent-cyan-400" />
                  <div className="w-6 h-6 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-xs text-accent font-mono">
                    {u.name?.[0]?.toUpperCase()}
                  </div>
                  <span className="text-sm text-slate-300">{u.name}</span>
                  <span className="text-xs text-slate-600 ml-auto font-mono">{u.roleName}</span>
                </label>
              ))}
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-ghost text-sm">Cancel</button>
            <button type="submit" disabled={loading} className="btn-primary text-sm">
              {loading ? 'Creating...' : 'Create Room'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Chat() {
  const { user } = useAuth()
  const [rooms,      setRooms]      = useState([])
  const [users,      setUsers]      = useState([])
  const [activeRoom, setActiveRoom] = useState(null)
  const [messages,   setMessages]   = useState([])
  const [input,      setInput]      = useState('')
  const [loading,    setLoading]    = useState(true)
  const [msgLoading, setMsgLoading] = useState(false)
  const [modal,      setModal]      = useState(false)
  const [connected,  setConnected]  = useState(false)
  const stompRef   = useRef(null)
  const bottomRef  = useRef(null)
  const subRef     = useRef(null)
  const token = localStorage.getItem('rbac_token')

  // Load rooms + users on mount
  useEffect(() => {
    Promise.all([
      api.get('/chat/rooms'),
      api.get('/users?size=100').catch(() => ({ data: { content: [] } })),
    ]).then(([roomsRes, usersRes]) => {
      setRooms(roomsRes.data)
      setUsers(usersRes.data.content || [])
      if (roomsRes.data.length > 0) setActiveRoom(roomsRes.data[0])
    }).finally(() => setLoading(false))
  }, [])

  // WebSocket connection
  useEffect(() => {
    const client = new Client({
      webSocketFactory: () => new SockJS('/api/ws'),
      connectHeaders: { Authorization: `Bearer ${token}` },
      onConnect: () => setConnected(true),
      onDisconnect: () => setConnected(false),
      onStompError: (frame) => console.error('STOMP error:', frame),
      reconnectDelay: 5000,
    })
    client.activate()
    stompRef.current = client
    return () => { client.deactivate() }
  }, [token])

  // Subscribe to active room
  useEffect(() => {
    if (!activeRoom || !stompRef.current) return

    // Load message history
    setMsgLoading(true)
    api.get(`/chat/rooms/${activeRoom.id}/messages?size=100`)
      .then(r => setMessages(r.data.content))
      .finally(() => setMsgLoading(false))

    // Unsubscribe old room
    if (subRef.current) subRef.current.unsubscribe()

    // Subscribe to new room (wait for connection)
    const subscribe = () => {
      if (stompRef.current?.connected) {
        subRef.current = stompRef.current.subscribe(
          `/topic/room/${activeRoom.id}`,
          (msg) => {
            const newMsg = JSON.parse(msg.body)
            setMessages(prev => [...prev, newMsg])
          }
        )
      } else {
        setTimeout(subscribe, 500)
      }
    }
    subscribe()
  }, [activeRoom])

  // Scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendMessage = () => {
    if (!input.trim() || !activeRoom || !stompRef.current?.connected) return
    stompRef.current.publish({
      destination: `/app/chat/${activeRoom.id}`,
      body: JSON.stringify({ content: input.trim() }),
    })
    setInput('')
  }

  const handleKey = e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() } }

  const createRoom = async (payload) => {
    const { data } = await api.post('/chat/rooms', payload)
    setRooms(prev => [...prev, data])
    setActiveRoom(data)
    setModal(false)
  }

  const fmtTime = (dt) => new Date(dt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })

  // Group consecutive messages from same sender
  const grouped = messages.reduce((acc, msg, i) => {
    const prev = messages[i - 1]
    const showHeader = !prev || prev.senderId !== msg.senderId
    acc.push({ ...msg, showHeader })
    return acc
  }, [])

  return (
    <div className="flex h-screen">
      {modal && <NewRoomModal users={users} onSave={createRoom} onClose={() => setModal(false)} />}

      {/* Sidebar: room list */}
      <div className="w-72 shrink-0 border-r border-white/[0.05] bg-surface-800/40 flex flex-col">
        <div className="px-5 py-4 border-b border-white/[0.05] flex items-center justify-between">
          <div>
            <p className="font-display font-700 text-sm text-white">Chat</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className={`w-1.5 h-1.5 rounded-full ${connected ? 'bg-success' : 'bg-slate-600'}`} />
              <span className="text-xs text-slate-500 font-mono">{connected ? 'Connected' : 'Connecting...'}</span>
            </div>
          </div>
          <button onClick={() => setModal(true)}
            className="w-7 h-7 rounded-lg border border-accent/30 bg-accent/10 text-accent flex items-center justify-center hover:bg-accent/20 transition-colors text-lg leading-none">
            +
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3 space-y-1">
          {loading ? (
            <div className="flex justify-center py-8"><Spinner size="sm" /></div>
          ) : rooms.length === 0 ? (
            <p className="text-xs text-slate-600 text-center py-8">No rooms yet.<br/>Create one!</p>
          ) : rooms.map(room => (
            <button key={room.id} onClick={() => setActiveRoom(room)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all text-left
                ${activeRoom?.id === room.id ? 'bg-accent/10 border border-accent/20' : 'hover:bg-white/[0.03] border border-transparent'}`}>
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center text-sm font-display font-700 shrink-0
                ${room.type === 'GROUP' ? 'bg-surface-600 border border-white/[0.06] text-slate-300' : 'bg-cyan-900/30 border border-accent/20 text-accent'}`}>
                {room.type === 'GROUP' ? '#' : '⇌'}
              </div>
              <div className="min-w-0">
                <p className={`text-sm font-medium truncate ${activeRoom?.id === room.id ? 'text-accent' : 'text-slate-300'}`}>{room.name}</p>
                <p className="text-xs text-slate-600 font-mono">{room.members?.length ?? 0} members</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main chat area */}
      {!activeRoom ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="text-4xl mb-3">💬</div>
            <p className="font-display font-700 text-slate-400">Select a room to start chatting</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <div className="px-6 py-4 border-b border-white/[0.05] bg-surface-800/20 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-surface-600 border border-white/[0.06] flex items-center justify-center text-slate-300 font-display font-700">
              {activeRoom.type === 'GROUP' ? '#' : '⇌'}
            </div>
            <div>
              <p className="font-display font-600 text-white">{activeRoom.name}</p>
              <p className="text-xs text-slate-500">
                {activeRoom.members?.map(m => m.name).join(', ')}
              </p>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-4 space-y-1">
            {msgLoading ? (
              <div className="flex justify-center py-8"><Spinner /></div>
            ) : messages.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-slate-600">
                <p className="text-4xl mb-3">👋</p>
                <p className="text-sm">No messages yet. Say hello!</p>
              </div>
            ) : grouped.map((msg, i) => {
              const isMe = msg.senderId === user?.id
              return (
                <div key={msg.id ?? i} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[70%] ${isMe ? 'items-end' : 'items-start'} flex flex-col`}>
                    {msg.showHeader && !isMe && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <div className="w-5 h-5 rounded-full bg-accent/20 border border-accent/30 flex items-center justify-center text-xs text-accent font-mono">
                          {msg.senderName?.[0]?.toUpperCase()}
                        </div>
                        <span className="text-xs text-slate-500 font-mono">{msg.senderName}</span>
                      </div>
                    )}
                    <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed
                      ${isMe
                        ? 'bg-accent/20 border border-accent/30 text-slate-200 rounded-tr-sm'
                        : 'bg-surface-700 border border-white/[0.06] text-slate-300 rounded-tl-sm'}`}>
                      {msg.content}
                    </div>
                    <span className="text-xs text-slate-700 mt-1 px-1 font-mono">{fmtTime(msg.sentAt)}</span>
                  </div>
                </div>
              )
            })}
            <div ref={bottomRef} />
          </div>

          {/* Input */}
          <div className="px-6 py-4 border-t border-white/[0.05] bg-surface-800/20">
            <div className="flex items-center gap-3">
              <input
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={handleKey}
                className="input-field flex-1"
                placeholder={connected ? `Message #${activeRoom.name}...` : 'Connecting...'}
                disabled={!connected}
              />
              <button onClick={sendMessage} disabled={!connected || !input.trim()}
                className="btn-primary px-4 py-3 text-sm disabled:opacity-40">
                ➤
              </button>
            </div>
            <p className="text-xs text-slate-700 mt-2 font-mono">Enter to send</p>
          </div>
        </div>
      )}
    </div>
  )
}
