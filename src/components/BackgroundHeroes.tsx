import { useState } from "react";
import "./BackgroundHeroes.css";

const heroes = ["spider-man", "iron-man", "hawkeye", "doctor-doom", "thanos", "fantastic-four"];

export default function BackgroundHeroes() {
  const [active, setActive] = useState("");

  return (
    <div className="heroes-layer">
      {heroes.map((name) => (
        <button
          key={name}
          type="button"
          className={`bg-hero ${name}`}
          aria-label={`Animate ${name}`}
          onClick={() => setActive(name)}
        >
          <img
            src={`/characters/${name}.png`}
            alt=""
            className={active === name ? "jump" : ""}
            onAnimationEnd={() => setActive("")}
            onError={(e) => (e.currentTarget.parentElement!.style.display = "none")}
          />
        </button>
      ))}
    </div>
  );
}