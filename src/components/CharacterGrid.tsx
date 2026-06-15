import { characters } from '../data/content';
import CharacterCard from './CharacterCard';

function CharacterGrid() {
  return (
    <div className="grid gap-6 md:grid-cols-2">
      {characters.map((character) => (
        <CharacterCard key={character.title} character={character} />
      ))}
    </div>
  );
}

export default CharacterGrid;
