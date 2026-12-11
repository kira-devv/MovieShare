// Defines a chat message.
export interface Message {
  id: number;
  sender_id: string;
  content: string;
  timestamp?: string;
}

// Defines a friend conversation.
export interface Conversation {
  id: string;
  sender_id: string;
  username: string;
}

// Renders the messages heading.
function ConversationListTitle() {
  return (
    <h1 className="flex h-22 items-center justify-center text-2xl font-bold">
      Messages
    </h1>
  );
}

// Defines conversation list inputs.
interface ConversationListProps {
  conversations: Conversation[];
  profilePictures: Record<string, string | null>;
  onSelect: (conv: Conversation) => void;
}

// Renders the conversation list.
function ConversationList({ conversations, profilePictures, onSelect }: ConversationListProps) {
  return (
    <div>
      <ConversationListTitle />

      {conversations.map((conv) => (
        <div
          key={conv.id}
          onClick={() => onSelect(conv)}
          className="flex items-center gap-3 bg-[#11161d] p-4 border-t border-gray-800 cursor-pointer hover:bg-[#181f28] active:bg-[#1d2633] transition-colors"
        >
          <img
            className="w-10 h-10 rounded-full"
            src={profilePictures[conv.username] ? `/api/profile/resources/${profilePictures[conv.username]}` : '/profile-pic.webp'}
            alt={`${conv.username}'s profile picture`}
          />

          <p className="font-bold">{conv.username}</p>
        </div>
      ))}
    </div>
  );
}

export default ConversationList;