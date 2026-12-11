import { useState, useEffect, useRef } from 'react';
import ConversationList, { type Message, type Conversation } from './MessageList';
import { EmptyChatPlaceholder, MessageThread, MessageComposer, ConversationHeader } from './MessageInput';
import type { NotificationType } from '../../../shared/components/NotificationPopUp';

// Props for the chat window.
interface ChatWindowProps {
  ws: WebSocket | null;
  currentUser: string | null;
  onlineUsers: Set<string>;
  setNotification: (notification: NotificationType) => void;
}

// Renders the chat layout.
function ChatWindow({ ws, currentUser, onlineUsers, setNotification }: ChatWindowProps) {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [profilePictures, setProfilePictures] = useState<Record<string, string | null>>({});
  const [messages, setMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [scrollToBottomToken, setScrollToBottomToken] = useState(0);
  const loadingOlderRef = useRef(false);
  const sessionRef = useRef<{ user: string | undefined; oldestId: number | null }>({ user: undefined, oldestId: null });
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);

  const otherUser = selectedConversation?.username;
  const isOnline = otherUser ? onlineUsers.has(otherUser) : false;

  // Loads the friends list into the sidebar.
  useEffect(() => {
    if (!currentUser) return;
    fetch('/api/chat/friends', { credentials: 'include' })
      .then((res) => res.json())
      .then((data: { friends: { username: string }[] }) => {
        const list: Conversation[] = data.friends.map((friend) => ({
          id: friend.username,
          sender_id: friend.username,
          username: friend.username,
        }));
        setConversations(list);
      })
      .catch(() => {
        setNotification({
          on: true,
          type: 'error',
          message: 'Could not load your friends.',
        });
      });
  }, [currentUser]);

  // Loads profile pictures for each conversation.
  useEffect(() => {
    conversations.forEach((conversation) => {
      fetch(`/api/profile/${encodeURIComponent(conversation.username)}`, {
        credentials: 'include',
      })
        .then((res) => {
          if (!res.ok) throw new Error('Failed to fetch profile');
          return res.json();
        })
        .then((profile) => {
          setProfilePictures((prev) => ({
            ...prev,
            [conversation.username]: profile.profilePictureUrl || null,
          }));
        })
        .catch(() => {
          setNotification({
            on: true,
            type: 'error',
            message: 'Could not load a friend’s profile picture.',
          });
        });
    });
  }, [conversations]);

  useEffect(() => {
    sessionRef.current = { user: otherUser, oldestId: null };
    loadingOlderRef.current = false;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoadingOlder(false);
    setMessages([]);
    setHasMore(false);
    if (!currentUser || !otherUser) return;

    let cancelled = false;
    fetch(`/api/chat/conversations/${encodeURIComponent(otherUser)}/messages`, {
      credentials: 'include',
    })
      .then((res) => {
        if (res.status === 401) {
          setMessages([]);
          setNotification({
            on: true,
            type: 'error',
            message: 'session expired',
          });
          return null;
        }
        if (!res.ok) throw new Error(`Failed to fetch messages (${res.status})`);
        return res.json();
      })
      .then((data: {
        messages: Message[];
        oldest_id: number | null;
        has_more: boolean;
      } | null) => {
        if (!data || cancelled || sessionRef.current.user !== otherUser) return;
        setMessages(Array.isArray(data.messages) ? data.messages : []);
        sessionRef.current.oldestId = data.oldest_id;
        setHasMore(data.has_more);
      })
      .catch(() => {
        if (!cancelled) {
          setNotification({
            on: true,
            type: 'error',
            message: 'Could not load messages.',
          });
        }
      });

    return () => { cancelled = true; };
  }, [currentUser, otherUser, ws, setNotification]);

  // Fetches the previous 10 messages when the user scrolls to the top.
  async function loadOlder() {
    const session = sessionRef.current;
    if (session.user !== otherUser || session.oldestId === null) return;
    if (!hasMore) return;
    if (loadingOlderRef.current) return;
    loadingOlderRef.current = true;
    setLoadingOlder(true);
    try {
      const res = await fetch(
        `/api/chat/conversations/${encodeURIComponent(session.user!)}/messages?before=${session.oldestId}&limit=10`,
        { credentials: 'include' }
      );
      if (res.status === 401) {
        setNotification({
          on: true,
          type: 'error',
          message: 'session expired',
        });
        return;
      }
      if (!res.ok) throw new Error(`Failed to fetch older messages (${res.status})`);

      const data: { messages: Message[]; oldest_id: number | null; has_more: boolean } = await res.json();
      if (!Array.isArray(data.messages)) {
        throw new Error('Invalid older messages response');
      }
      if (sessionRef.current !== session) return;
      setMessages((prev) => {
        const seen = new Set(prev.map((m) => m.id));
        return [...data.messages.filter((m) => !seen.has(m.id)), ...prev];
      });
      sessionRef.current.oldestId = data.oldest_id;
      setHasMore(data.has_more);
    } catch {
      if (sessionRef.current === session) {
        setNotification({
          on: true,
          type: 'error',
          message: 'Could not load older messages.',
        });
      }
    } finally {
      if (sessionRef.current === session) {
        loadingOlderRef.current = false;
        setLoadingOlder(false);
      }
    }
  }

  // Handles live WebSocket messages and friendship events.
  useEffect(() => {
    if (!ws) return;

    const handler = (event: MessageEvent) => {
      const payload = JSON.parse(event.data);
      if (payload.kind === 'message') {
        const belongsToOpenChat =
          (payload.from === otherUser && payload.to === currentUser) ||
          (payload.from === currentUser && payload.to === otherUser);

        if (belongsToOpenChat) {
          const incoming: Message = {
            id: payload.id,
            sender_id: payload.from,
            content: payload.content,
            timestamp: payload.timestamp,
          };
          setMessages((prev) =>
            prev.some((m) => m.id === incoming.id) ? prev : [...prev, incoming]
          );
        }
      } else if (payload.kind === 'friend_added') {
        setConversations((prev) =>
          prev.some((c) => c.username === payload.username)
            ? prev
            : [...prev, { id: payload.username, sender_id: payload.username, username: payload.username }]
        );
      } else if (payload.kind === 'friend_removed') {
        setConversations((prev) => prev.filter((c) => c.username !== payload.username));
        setSelectedConversation((prev) => (prev?.username === payload.username ? null : prev));
      }
    };

    ws.addEventListener('message', handler);
    return () => ws.removeEventListener('message', handler);
  }, [ws, currentUser, otherUser]);

  // Sends a message over the socket.
  function handleSend(content: string): boolean {
    if (!ws || ws.readyState !== WebSocket.OPEN || !otherUser) return false;
    try {
      ws.send(JSON.stringify({ to: otherUser, content }));
      setScrollToBottomToken((token) => token + 1);
      return true;
    } catch {
      return false;
    }
  }

  return (
    <div className="flex flex-1 min-w-0 h-[calc(100dvh-4rem)] md:h-dvh overflow-hidden">
      <div className={`${selectedConversation ? 'hidden md:flex' : 'flex'} w-full md:w-[224px] lg:w-64 md:shrink-0 h-full min-h-0 bg-[#080b10] border-r border-gray-800 text-white flex-col overflow-y-auto minimal-scrollbar`}>
        <ConversationList
          conversations={conversations}
          profilePictures={profilePictures}
          onSelect={setSelectedConversation}
        />
      </div>

      <div className={`${selectedConversation && currentUser ? 'flex' : 'hidden md:flex'} flex-1 min-w-0 h-full min-h-0 bg-[#0d1117] text-white flex-col overflow-hidden`}>
        {selectedConversation && currentUser ? (
          <>
            <ConversationHeader
              selected_message={selectedConversation}
              profilePictureUrl={profilePictures[selectedConversation.username] ?? null}
              isOnline={isOnline}
              onBack={() => setSelectedConversation(null)}
            />
            <MessageThread
              messages={messages}
              currentUser={currentUser}
              onLoadOlder={loadOlder}
              hasMore={hasMore}
              loadingOlder={loadingOlder}
              conversationKey={otherUser ?? ''}
              scrollToBottomToken={scrollToBottomToken}
            />
            <MessageComposer onSend={handleSend} />
          </>
        ) : (
          <div className="flex-1 min-h-0 flex items-center justify-center text-center text-gray-500 px-4">
            <EmptyChatPlaceholder />
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatWindow;
