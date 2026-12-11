import { useState, useRef, useEffect, useLayoutEffect } from 'react';
import { Link } from 'react-router';
import { BsSendFill } from 'react-icons/bs';
import type { Message, Conversation } from './MessageList';

// Parses an ISO timestamp from the API.
function parseDate(value?: string): Date | null {
  if (!value) return null;
  const d = new Date(value);
  return isNaN(d.getTime()) ? null : d;
}

// Returns "HH:MM" for the time shown under each message.
function timeOnly(value?: string): string {
  const d = parseDate(value);
  return d ? d.toTimeString().slice(0, 5) : '';
}

// Returns a label when the day changes: Today / Yesterday / 21 Nov 2026.
function dayLabel(value?: string): string {
  const d = parseDate(value);
  if (!d) return '';
  const now = new Date();
  const sameDay = (a: Date, b: Date) =>
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate();
  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  if (sameDay(d, now)) return 'Today';
  if (sameDay(d, yesterday)) return 'Yesterday';
  const options: Intl.DateTimeFormatOptions =
    d.getFullYear() === now.getFullYear()
      ? { day: '2-digit', month: 'short' }
      : { day: '2-digit', month: 'short', year: 'numeric' };
  return d.toLocaleDateString('en-GB', options);
}

// Renders the empty-chat prompt.
export function EmptyChatPlaceholder() {
  return <p className="text-gray-500">Select a conversation to start messaging</p>;
}

// Defines message display inputs.
interface MessageThreadProps {
  messages: Message[];
  currentUser: string;
  onLoadOlder: () => void;
  hasMore: boolean;
  loadingOlder: boolean;
  conversationKey: string;
  scrollToBottomToken: number;
}

// Renders conversation messages.
export function MessageThread({ messages, currentUser, onLoadOlder, hasMore, loadingOlder, conversationKey, scrollToBottomToken }: MessageThreadProps) {
  const messagesContainer = useRef<HTMLDivElement>(null);
  const topSentinel = useRef<HTMLDivElement>(null);
  const prevFirstId = useRef<number | null>(null);
  const scrollHeightRef = useRef(0);
  const scrollTopRef = useRef(0);
  const nearBottomRef = useRef(true);
  const forceBottomRef = useRef(false);

  // Reset the scroll bookkeeping when a different conversation is opened.
  useEffect(() => {
    prevFirstId.current = null;
    scrollHeightRef.current = 0;
    scrollTopRef.current = 0;
    nearBottomRef.current = true;
    forceBottomRef.current = false;
    const container = messagesContainer.current;
    if (container) container.scrollTop = 0;
  }, [conversationKey]);

  // Sending a message is an explicit request to return to the newest messages.
  useLayoutEffect(() => {
    if (scrollToBottomToken === 0) return;
    const container = messagesContainer.current;
    if (!container) return;
    forceBottomRef.current = true;
    nearBottomRef.current = true;
    container.scrollTop = container.scrollHeight;
  }, [scrollToBottomToken]);

  // Track the scroll position and ask for older messages near the top.
  useEffect(() => {
    const container = messagesContainer.current;
    if (!container) return;
    const onScroll = () => {
      scrollHeightRef.current = container.scrollHeight;
      scrollTopRef.current = container.scrollTop;
      nearBottomRef.current =
        container.scrollHeight - container.scrollTop - container.clientHeight < 120;
      if (container.scrollTop < 60 && hasMore && !loadingOlder) {
        onLoadOlder();
      }
    };
    container.addEventListener('scroll', onScroll);
    return () => container.removeEventListener('scroll', onScroll);
  }, [hasMore, loadingOlder, onLoadOlder]);

  // Loads older messages when the top sentinel becomes visible.
  useEffect(() => {
    const container = messagesContainer.current;
    const sentinel = topSentinel.current;
    if (!container || !sentinel || !hasMore || loadingOlder) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadOlder();
        }
      },
      { root: container, rootMargin: '80px 0px 0px 0px', threshold: 0 },
    );
    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMore, loadingOlder, onLoadOlder, messages.length]);

useLayoutEffect(() => {
  const el = messagesContainer.current;
  if (!el || !messages.length) return;

  const firstId = messages[0].id;

  if (forceBottomRef.current || prevFirstId.current === null) {
    // first load or right after sending -> instant jump to newest
    el.scrollTop = el.scrollHeight;
    forceBottomRef.current = false;
  } else if (prevFirstId.current !== firstId) {
    // older messages prepended -> keep the viewport anchored
    el.scrollTop = el.scrollHeight - scrollHeightRef.current + scrollTopRef.current;
  } else if (nearBottomRef.current) {
    // new message and already at the bottom -> smooth scroll
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
  }

  prevFirstId.current = firstId;
  scrollHeightRef.current = el.scrollHeight;
  scrollTopRef.current = el.scrollTop;
}, [messages]);

  return (
    <div ref={messagesContainer} className="flex-1 min-h-0 min-w-0 flex flex-col w-full overflow-y-auto break-all minimal-scrollbar">
      <div ref={topSentinel} className="h-px w-full shrink-0" aria-hidden="true" />
      {messages.map((msg, index) => {
        const isCurrentUser = msg.sender_id === currentUser;
        const previous = messages[index - 1];
        const currentDay = parseDate(msg.timestamp);
        const previousDay = parseDate(previous?.timestamp);
        const showDay =
          currentDay !== null &&
          (previousDay === null ||
            currentDay.toDateString() !== previousDay.toDateString());

        return (
          <div key={msg.id}>
            {showDay && (
              <div className="text-center text-xs text-gray-500 py-2">
                {dayLabel(msg.timestamp)}
              </div>
            )}
            <div className="flex w-full min-w-0">
              <div className={`flex w-fit max-w-[70%] flex-col rounded m-4 px-4 py-2 ${isCurrentUser ? 'bg-gray-800' : 'bg-red-900 ml-auto'}`}>
                <p>{msg.content}</p>
                <span className="ml-auto text-[10px] opacity-60">{timeOnly(msg.timestamp)}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

// Defines message composer inputs.
interface MessageComposerProps {
  onSend: (content: string) => boolean;
}

// Renders the message composer.
export function MessageComposer({ onSend }: MessageComposerProps) {
  const [text, setText] = useState('');

  function handleSubmit() {
    if (!text.trim()) return;
    if (onSend(text)) setText('');
  }

  return (
    <div className="flex-shrink-0 flex items-center justify-center h-20 px-3 sm:px-0 bg-[#0d1117] border-t border-gray-800">
      <div className="flex w-full sm:w-[85%] h-[60%] min-w-0 overflow-hidden rounded-xl bg-gray-800">
        <input
          value={text}
          maxLength={1000}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          placeholder="Type a message ..."
          className="flex-1 min-w-0 bg-transparent px-3 sm:px-4 outline-none"
        />
        <span className="flex items-center px-2 text-xs text-gray-400">{text.length}/1000</span>

        <button
          type="button"
          onClick={handleSubmit}
          className="flex w-12 cursor-pointer items-center justify-center bg-red-900 transition-colors hover:bg-red-800"
        >
          <BsSendFill className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}


// Defines conversation header inputs.
interface ConversationHeaderProps {
  selected_message: Conversation;
  profilePictureUrl: string | null;
  isOnline: boolean;
  onBack: () => void;
}

// Renders the selected-user header.
export function ConversationHeader({ selected_message, profilePictureUrl, isOnline, onBack }: ConversationHeaderProps) {
  return (
    <div className="w-full h-[89px] shrink-0 bg-black border-b border-gray-800">
      <div className="flex h-full w-full min-w-0 items-center">
        <button type="button" onClick={onBack} aria-label="Back to friends" className="md:hidden shrink-0 px-3 text-xl text-gray-300">
          ‹
        </button>
        <Link to={`/profile/${encodeURIComponent(selected_message.username)}`} className="flex flex-1 min-w-0 items-center">
          <img
            className="w-10 h-10 shrink-0 ml-2 md:ml-4 rounded-full"
            src={profilePictureUrl ? `/api/profile/resources/${profilePictureUrl}` : '/profile-pic.webp'}
            alt={`${selected_message.username}'s profile picture`}
          />
          <div className="flex flex-1 min-w-0 flex-col justify-center pl-3">
            <p className="truncate font-bold">{selected_message.sender_id}</p>
            <p className="truncate">{isOnline ? 'online' : 'offline'}</p>
          </div>
        </Link>
      </div>
    </div>
  );
}
