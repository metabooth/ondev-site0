import AnnouncementCard from './AnnouncementCard';
import RecommendedCharacterCard from './RecommendedCharacterCard';

function Sidebar() {
  return (
    <aside className="space-y-6">
      <AnnouncementCard />
      <RecommendedCharacterCard />
    </aside>
  );
}

export default Sidebar;
