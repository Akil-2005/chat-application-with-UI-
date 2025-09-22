jsx
import React, { useEffect, useRef, useState } from 'react'
const USERS = [
  { id: 'u1', name: 'You', online: true },
  { id: 'u2', name: 'Alice', online: true },
  { id: 'u3', name: 'Bob', online: false },
]

const STORAGE_KEY = 'chat-ui-messages-v1'

export default function App() {
  const [messages, setMessages] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : [
        { id: 'm1', from: 'u2', text: 'Hi! Welcome to the demo chat.', time: Date.now() - 1000 * 60 * 5 },
        { id: 'm2', from: 'u1', text: 'Thanks — this UI looks great!', time: Date.now() - 1000 * 60 * 4 },
      ]
    } catch (e) { return [] }
  })
  const [activeUser, setActiveUser] = useState('u2') // chat with Alice by default
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const listRef = useRef(null)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages))
    // scroll to bottom on new message
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages])

  // simulate other user replying after short delay
  useEffect(() => {
    const last = messages[messages.length - 1]
    if (!last) return
    if (last.from === 'u1') {
      const t = setTimeout(() => {
        const reply = {
          id: 'm' + Date.now(),
          from: activeUser,
          text: generateAutoReply(),
          time: Date.now(),
        }
        setMessages(m => [...m, reply])
      }, 900 + Math.random() * 1500)
      return () => clearTimeout(t)
    }
  }, [messages, activeUser])

  function generateAutoReply() {
    const replies = [
      'Nice!',
      'Got it ',
      'I will check and get back to you.',
      'Haha ',
      "That's interesting — tell me more.",
    ]
    return replies[Math.floor(Math.random() * replies.length)]
  }

  function sendMessage(e) {
    e?.preventDefault()
    const text = input.trim()
    if (!text) return
    const m = { id: 'm' + Date.now(), from: 'u1', text, time: Date.now() }
    setMessages(ms => [...ms, m])
    setInput('')
    setTyping(false)
  }

  function handleUpload(file) {
    if (!file) return
    setIsUploading(true)
    // simple fake upload: after delay add a message with file name
    setTimeout(() => {
      const m = { id: 'm' + Date.now(), from: 'u1', text: `📎 Sent file: ${file.name}`, time: Date.now() }
      setMessages(ms => [...ms, m])
      setIsUploading(false)
    }, 1000 + Math.random() * 1200)
  }

  const activeUserData = USERS.find(u => u.id === activeUser) || USERS[0]

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl bg-white rounded-2xl shadow-lg grid grid-cols-12 overflow-hidden">

        {/* Left: contacts */}
        <aside className="col-span-4 border-r p-4">
          <h2 className="text-xl font-semibold mb-3">Contacts</h2>
          <ul className="space-y-3">
            {USERS.filter(u => u.id !== 'u1').map(u => (
              <li key={u.id} className={`flex items-center justify-between p-2 rounded-lg cursor-pointer hover:bg-gray-50 ${activeUser===u.id? 'bg-gray-100':''}`} onClick={() => setActiveUser(u.id)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-200 flex items-center justify-center font-medium">{u.name[0]}</div>
                  <div>
                    <div className="font-medium">{u.name}</div>
                    <div className="text-sm text-gray-500">{u.online ? 'Online' : 'Offline'}</div>
                  </div>
                </div>
                <div className="text-xs text-gray-400">2m</div>
              </li>
            ))}
          </ul>

          <div className="mt-6">
            <h3 className="text-sm text-gray-500 mb-2">App Controls</h3>
            <button onClick={() => { localStorage.removeItem(STORAGE_KEY); setMessages([]) }} className="px-3 py-2 bg-red-50 text-red-600 rounded">Clear chats</button>
          </div>
        </aside>

        {/* Right: chat area */}
        <main className="col-span-8 p-4 flex flex-col">
          <header className="flex items-center gap-4 border-b pb-4 mb-4">
            <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center font-semibold">{activeUserData.name[0]}</div>
            <div>
              <div className="font-semibold">{activeUserData.name}</div>
              <div className="text-sm text-gray-500">{activeUserData.online ? 'Online' : 'Last seen recently'}</div>
            </div>
            <div className="ml-auto text-sm text-gray-400">Demo UI • Local only</div>
          </header>

          <div ref={listRef} className="flex-1 overflow-auto scrollbar-hide p-2 space-y-3">
            {messages.map(m => (
              <div key={m.id} className={`max-w-[85%] p-3 rounded-xl ${m.from === 'u1' ? 'bg-indigo-50 self-end ml-auto text-right' : 'bg-gray-50 self-start'}`}>
                <div className="text-sm">{m.text}</div>
                <div className="text-xs text-gray-400 mt-2">{new Date(m.time).toLocaleTimeString()}</div>
              </div>
            ))}
          </div>

          <div className="mt-3">
            <form className="flex items-center gap-2" onSubmit={sendMessage}>
              <input value={input} onChange={e=>{setInput(e.target.value); setTyping(e.target.value.length>0)}} className="flex-1 border rounded-lg px-3 py-2 focus:outline-none" placeholder="Type a message..." />

              <label className="flex items-center gap-2 cursor-pointer">
                <input type="file" className="hidden" onChange={e => handleUpload(e.target.files?.[0])} />
                <div className="px-3 py-2 border rounded">📎</div>
              </label>

              <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-lg" disabled={!input && !isUploading}>
                {isUploading ? 'Uploading...' : 'Send'}
              </button>
            </form>

            <div className="mt-2 flex items-center justify-between text-sm text-gray-500">
              <div>{typing ? 'You are typing...' : ' '}</div>
              <div>{activeUserData.online ? 'Online' : 'Offline'}</div>
            </div>
          </div>
        </main>

      </div>
    </div>
  )
}
