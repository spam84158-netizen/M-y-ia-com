import { ChatWorkspace } from '@/components/chat/chat-workspace';

export default function ChatPage() {
  return (
    <ChatWorkspace
      title="Chat"
      subtitle="Créer"
      mode="standard"
      task="chat"
      placeholder="Écrire un message..."
    />
  );
}
