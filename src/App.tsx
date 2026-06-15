import { useHashRoute } from './hooks/useHashRoute';
import HomePage from './pages/HomePage';
import AnnouncementPage from './pages/AnnouncementPage';
import ChatPage from './pages/ChatPage';

function App() {
  const route = useHashRoute();

  // Full-screen, edge-to-edge experience (escapes the centered container).
  if (route === 'chat') return <ChatPage />;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <div className="mx-auto flex min-h-screen max-w-[1320px] flex-col gap-8 px-4 py-6 sm:px-6 lg:px-8">
        {route === 'announcement' ? <AnnouncementPage /> : <HomePage />}
      </div>
    </div>
  );
}

export default App;
