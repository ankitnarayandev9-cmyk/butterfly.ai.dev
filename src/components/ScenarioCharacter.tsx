
type ScenarioCharacterProps = {
  type: "positive" | "neutral" | "negative";
};

const characters = {
  positive: {
    name: "DOCTOR DOOM",
    role: "OPTIMISTIC OUTLOOK",
    image: "/characters/doctor-doom.png",
    description: "Exploring the opportunity",
  },
  neutral: {
    name: "THANOS",
    role: "EXPECTED CHALLENGES",
    image: "/characters/thanos.png",
    description: "Evaluating the challenges",
  },
  negative: {
    name: "IRON MAN",
    role: "ADVERSE OUTLOOK",
    image: "/characters/iron-man.png",
    description: "Preparing for possible risks",
  },
};

function ScenarioCharacter({ type }: ScenarioCharacterProps) {
  const character = characters[type];

  return (
    <div className={`character-stage character-${type}`}>
      <div className="character-aura" />
      <div className="character-orbit character-orbit-one" />
      <div className="character-orbit character-orbit-two" />

      <img
        className="scenario-character-image"
        src={character.image}
        alt={`${character.name} character`}
      />

      <div className="character-label">
        <span className="character-status-dot" />
        {character.name}
      </div>

      <div className="character-role">{character.role}</div>
      <div className="character-description">
        {character.description}
      </div>
    </div>
  );
}

export default ScenarioCharacter;
