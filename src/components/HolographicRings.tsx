
import "./HolographicRings.css";

function HolographicRings() {
  return (
    <div className="orbital-scene" aria-label="Futuristic orbital station">
      <div className="orbital-stars">
        <span>✦</span>
        <span>✧</span>
        <span>·</span>
        <span>✦</span>
        <span>·</span>
        <span>✧</span>
      </div>

      <div className="orbital-planet-glow" />
      <div className="orbital-planet" />

      <div className="orbital-energy energy-one" />
      <div className="orbital-energy energy-two" />

      <div className="orbital-tower">
        <div className="tower-top" />
        <div className="tower-core" />
        <div className="tower-panel tower-panel-left" />
        <div className="tower-panel tower-panel-right" />
        <div className="tower-light" />
        <div className="tower-base" />
      </div>

      <div className="butterfly-orbital-ring ring-upper">
        <div className="ring-inner-glow" />
        <div className="ring-energy" />
      </div>

      <div className="butterfly-orbital-ring ring-main">
        <div className="ring-inner-glow" />
        <div className="ring-energy" />
      </div>

      <div className="butterfly-orbital-ring ring-lower">
        <div className="ring-inner-glow" />
        <div className="ring-energy" />
      </div>

      <div className="orbital-scanline" />
    </div>
  );
}

export default HolographicRings;
