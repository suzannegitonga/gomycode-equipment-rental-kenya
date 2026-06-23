import { useState } from 'react'
import { Send, Phone, Video, ArrowLeft, User, Search } from 'lucide-react'
import { mockUsers, mockListings } from '../types/mockData'
import Card from '../components/Card'
import Button from '../components/Button'
import Input from '../components/Input'
import Badge from '../components/Badge'

interface Message {
  id: string
  senderId: string
  text: string
  timestamp: Date
}

interface Conversation {
  id: string
  userId: string
  userName: string
  userAvatar: string
  listingTitle: string
  lastMessage: string
  unread: number
  online: boolean
  messages: Message[]
}

const initialConversations: Conversation[] = [
  {
    id: 'c1',
    userId: '1',
    userName: 'John Owner',
    userAvatar: 'https://ui-avatars.com/api/?name=John+Owner&background=6366f1&color=fff',
    listingTitle: 'Professional DSLR Camera Kit',
    lastMessage: 'Sure, pickup is available tomorrow after 2pm.',
    unread: 2,
    online: true,
    messages: [
      { id: 'm1', senderId: '2', text: 'Hi, is the camera still available for this weekend?', timestamp: new Date('2025-06-22T10:00:00') },
      { id: 'm2', senderId: '1', text: 'Yes, it is! What dates are you looking at?', timestamp: new Date('2025-06-22T10:15:00') },
      { id: 'm3', senderId: '2', text: 'Saturday June 28 to Monday June 30.', timestamp: new Date('2025-06-22T10:20:00') },
      { id: 'm4', senderId: '1', text: 'That works for me!', timestamp: new Date('2025-06-22T10:30:00') },
      { id: 'm5', senderId: '2', text: 'Great! Can I pick it up on Friday evening?', timestamp: new Date('2025-06-22T10:35:00') },
      { id: 'm6', senderId: '1', text: 'Sure, pickup is available tomorrow after 2pm.', timestamp: new Date('2025-06-22T10:40:00') },
    ],
  },
  {
    id: 'c2',
    userId: '1',
    userName: 'John Owner',
    userAvatar: 'https://ui-avatars.com/api/?name=John+Owner&background=6366f1&color=fff',
    listingTitle: 'Bosch Power Drill Set',
    lastMessage: 'The drill set is ready for you.',
    unread: 0,
    online: false,
    messages: [
      { id: 'm7', senderId: '2', text: 'Does the drill set come with all the attachments shown in the photos?', timestamp: new Date('2025-06-20T14:00:00') },
      { id: 'm8', senderId: '1', text: 'Yes, everything included. The drill set is ready for you.', timestamp: new Date('2025-06-20T14:30:00') },
    ],
  },
]

export default function ChatPage() {
  const [conversations] = useState<Conversation[]>(initialConversations)
  const [activeChat, setActiveChat] = useState<string>(conversations[0]?.id ?? '')
  const [messageText, setMessageText] = useState('')
  const [searchTerm, setSearchTerm] = useState('')

  const currentConv = conversations.find((c) => c.id === activeChat)

  const filteredConversations = conversations.filter(
    (c) =>
      c.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.listingTitle.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  const handleSend = () => {
    if (!messageText.trim()) return
    setMessageText('')
  }

  return (
    <div className="flex h-[calc(100vh-10rem)] overflow-hidden rounded-lg border border-gray-200 bg-white shadow-sm">
      {/* Conversation List */}
      <div className="flex w-full flex-col border-r border-gray-200 sm:w-80">
        <div className="border-b p-4">
          <h2 className="text-lg font-semibold text-gray-900">Messages</h2>
          <div className="mt-2 relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {filteredConversations.map((conv) => (
            <button
              key={conv.id}
              onClick={() => setActiveChat(conv.id)}
              className={`flex w-full items-start gap-3 border-b p-4 text-left transition-colors hover:bg-gray-50 ${
                activeChat === conv.id ? 'bg-indigo-50' : ''
              }`}
            >
              <div className="relative shrink-0">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                  {conv.userName.charAt(0)}
                </div>
                {conv.online && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-medium text-gray-900">{conv.userName}</p>
                  {conv.unread > 0 && (
                    <Badge variant="info" size="sm">{conv.unread}</Badge>
                  )}
                </div>
                <p className="truncate text-xs text-gray-500">{conv.listingTitle}</p>
                <p className="mt-0.5 truncate text-xs text-gray-400">{conv.lastMessage}</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Chat Area */}
      <div className="hidden flex-1 flex-col sm:flex">
        {currentConv ? (
          <>
            {/* Chat Header */}
            <div className="flex items-center justify-between border-b px-6 py-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600">
                    {currentConv.userName.charAt(0)}
                  </div>
                  {currentConv.online && (
                    <span className="absolute bottom-0 right-0 h-2 w-2 rounded-full border-2 border-white bg-green-500" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{currentConv.userName}</p>
                  <p className="text-xs text-gray-500">{currentConv.listingTitle}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                  <Phone className="h-4 w-4" />
                </button>
                <button className="rounded-lg p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
                  <Video className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto p-6">
              {currentConv.messages.map((msg) => {
                const isOwn = msg.senderId === '2'
                return (
                  <div key={msg.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                    <div
                      className={`max-w-[75%] rounded-2xl px-4 py-2 text-sm ${
                        isOwn
                          ? 'rounded-br-sm bg-indigo-600 text-white'
                          : 'rounded-bl-sm bg-gray-100 text-gray-900'
                      }`}
                    >
                      <p>{msg.text}</p>
                      <p
                        className={`mt-1 text-right text-xs ${
                          isOwn ? 'text-indigo-200' : 'text-gray-400'
                        }`}
                      >
                        {msg.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* Message Input */}
            <div className="border-t p-4">
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Type a message..."
                  onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                  className="flex-1 rounded-lg border border-gray-300 px-4 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
                <Button onClick={handleSend} disabled={!messageText.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <User className="mx-auto h-12 w-12 text-gray-300" />
              <p className="mt-2 text-sm text-gray-500">Select a conversation to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
