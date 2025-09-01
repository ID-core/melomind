import ChatApp from '@/components/ChatApp';

export default function Home() {
  return (
    <main className="min-h-screen">
      <ChatApp
        onBack={() => {}}
        onUnreadCountChange={() => {}}
        currentUser={null}
        roomId={null}
      />
    </main>
  );
}