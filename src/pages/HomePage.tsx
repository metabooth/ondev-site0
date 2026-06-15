import FeaturedHero from '../components/FeaturedHero';
import CharacterGrid from '../components/CharacterGrid';

/** The landing feed: featured hero and character grid. */
function HomePage() {
  return (
    <main className="space-y-6">
      <FeaturedHero />
      <CharacterGrid />
    </main>
  );
}

export default HomePage;
