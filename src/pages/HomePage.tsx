import Header from '../components/Header';
import Sidebar from '../components/Sidebar';
import FeaturedHero from '../components/FeaturedHero';
import CharacterGrid from '../components/CharacterGrid';

/** The landing feed: header, sidebar (announcement + recommended), featured hero and character grid. */
function HomePage() {
  return (
    <>
      <Header />

      <main className="grid gap-8 lg:grid-cols-[360px_minmax(0,1fr)]">
        <Sidebar />

        <section className="space-y-6">
          <FeaturedHero />
          <CharacterGrid />
        </section>
      </main>
    </>
  );
}

export default HomePage;
