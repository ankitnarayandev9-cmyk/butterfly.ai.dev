import BackgroundHeroes from "./components/BackgroundHeroes";
import { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowRight,
  Clock,
  GitBranch,
  Lightbulb,
  ListChecks,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Target,
  Orbit,
} from "lucide-react";

import DecisionGraph from "./components/DecisionGraph";
import CompareAlternatives from "./components/CompareAlternatives";
import HolographicRings from "./components/HolographicRings";
import "./App.css";
import ScenarioCharacter from "./components/ScenarioCharacter";
import "./components/ScenarioCharacter.css";


type ScenarioType = "positive" | "neutral" | "negative";

type Scenario = {
  name: string;
  description: string;
  uncertainty: string;
  icon: ScenarioType;
  confidence: number;
  key_assumptions: string[];
  recommended_action: string;
  risk_reduction: string;
};

type AnalysisResponse = {
  decision: string;
  goal: string;
  scenarios: {
    name: string;
    description: string;
    uncertainty: string;
    type: ScenarioType;
    confidence: number;
    key_assumptions: string[];
    recommended_action: string;
    risk_reduction: string;
  }[];
  note?: string;
};

function App() {
  const [decision, setDecision] = useState("");
  const [goal, setGoal] = useState("Make the best decision");
  const [scenarios, setScenarios] = useState<Scenario[]>([]);
  const [showGraph, setShowGraph] = useState(false);
  const [analysisNote, setAnalysisNote] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function startSimulation() {
    if (decision.trim().length < 5) {
      setError("Please describe your decision in a little more detail.");
      return;
    }

    setLoading(true);
    setError("");
    setScenarios([]);
    setShowGraph(false);
    setAnalysisNote("");

    try {
      const response = await fetch(
        "https://butterfly-ai-bv5t.onrender.com/analyze-decision",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            decision: decision.trim(),
            goal,
          }),
        }
      );

      if (!response.ok) {
        let message = `Backend error: ${response.status}`;

        try {
          const data = await response.json();
          if (data.detail) message = data.detail;
        } catch {
          // Use the HTTP status message.
        }

        throw new Error(message);
      }

      const data: AnalysisResponse = await response.json();

      if (!Array.isArray(data.scenarios) || data.scenarios.length !== 3) {
        throw new Error("The AI did not return all three scenarios.");
      }

      const results: Scenario[] = data.scenarios.map((item) => ({
        name: item.name,
        description: item.description,
        uncertainty: item.uncertainty,
        icon: item.type,
        confidence: item.confidence,
        key_assumptions: item.key_assumptions,
        recommended_action: item.recommended_action,
        risk_reduction: item.risk_reduction,
      }));

      setScenarios(results);
      setAnalysisNote(
        data.note || "AI-generated scenarios are exploratory, not predictions."
      );
      setShowGraph(true);

      window.setTimeout(() => {
        document
          .getElementById("simulation-results")
          ?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } catch (err) {
      console.error(err);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Check your backend."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetSimulation() {
    setShowGraph(false);
    setScenarios([]);
    setAnalysisNote("");
    setError("");
  }

  return (
    <div className="app">
      <BackgroundHeroes />
      <div className="space-grid" />

      <nav className="navbar">
        <a className="logo" href="#">
          <span className="logo-symbol"><Orbit size={25} /></span>
          <span>BUTTERFLY<span className="logo-accent">.AI</span></span>
        </a>

        <div className="nav-links">
          <a href="#mission">Mission</a>
          <a href="#simulation">Decision Lab</a>
          <a href="#methodology">Technology</a>
        </div>

        <a className="nav-launch" href="#simulation">
          <span className="nav-live-dot" />
          LAUNCH SYSTEM <ArrowRight size={15} />
        </a>
      </nav>

      <main>
        <section className="hero">
          <div className="hero-content">
            <div className="system-status">
              <span className="status-pulse" />
              SYSTEM ONLINE
              <span className="status-divider">/</span>
              DECISION INTELLIGENCE PLATFORM
            </div>

            <div className="hero-eyebrow">THE FUTURE IS NOT A SINGLE PATH</div>

            <h1>
              EXPLORE
              <br />
              EVERY
              <br />
              <span>POSSIBILITY.</span>
            </h1>

            <p className="hero-description">
              Every decision creates a new direction. Explore possible
              outcomes, examine hidden risks, and discover a clearer
              way forward with Butterfly.AI.
            </p>

            <div className="hero-actions">
              <a className="button-primary" href="#simulation">
                START EXPLORING <ArrowRight size={17} />
              </a>

              <a className="button-secondary" href="#mission">
                DISCOVER THE SYSTEM <ArrowDown size={16} />
              </a>
            </div>

            <div className="hero-metrics">
              <div className="metric">
                <span className="metric-number">01</span>
                <span className="metric-label">DEFINE</span>
              </div>
              <div className="metric-line" />
              <div className="metric">
                <span className="metric-number">02</span>
                <span className="metric-label">SIMULATE</span>
              </div>
              <div className="metric-line" />
              <div className="metric">
                <span className="metric-number">03</span>
                <span className="metric-label">DECIDE</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-topline">
              <span>ORBITAL FACILITY / 001</span>
              <span>LIVE VISUALIZATION</span>
            </div>

            <HolographicRings />

            <div className="visual-caption">
              <div className="caption-indicator" />
              <span>DECISION SPACE: ACTIVE</span>
              <span className="caption-coordinates">37° 48' N / 122° W</span>
            </div>
          </div>

          <div className="hero-bottom-label">
            <span>01 — INTRODUCTION</span>
            <span>INTELLIGENCE THROUGH POSSIBILITY</span>
          </div>
        </section>

        <section className="mission-section" id="mission">
          <div className="section-kicker">
            <span>01</span> / THE BUTTERFLY PRINCIPLE
          </div>

          <div className="mission-layout">
            <h2>
              ONE CHOICE.
              <br />
              <span>INFINITE DIRECTIONS.</span>
            </h2>

            <div className="mission-copy">
              <p>
                Small decisions can create unexpected consequences.
                Butterfly.AI helps you explore different possibilities
                before committing to a path.
              </p>
              <div className="mission-note">
                <Sparkles size={17} />
                THINK BEYOND THE OBVIOUS.
              </div>
            </div>
          </div>

          <div className="process-grid">
            <article className="process-card">
              <span className="process-number">01 / INPUT</span>
              <div className="process-icon"><Target /></div>
              <h3>Define your decision</h3>
              <p>Describe the choice you are considering and your priority.</p>
            </article>

            <article className="process-card">
              <span className="process-number">02 / ANALYSIS</span>
              <div className="process-icon"><GitBranch /></div>
              <h3>Explore possible paths</h3>
              <p>Examine positive, neutral and negative scenarios.</p>
            </article>

            <article className="process-card">
              <span className="process-number">03 / INSIGHT</span>
              <div className="process-icon"><Lightbulb /></div>
              <h3>Make informed choices</h3>
              <p>Compare alternatives and consider the risks involved.</p>
            </article>
          </div>
        </section>

        <section className="simulation-section" id="simulation">
          <div className="section-kicker">
            <span>02</span> / COMMAND CENTER
          </div>

          <div className="simulation-heading">
            <div>
              <div className="system-status">
                <span className="status-pulse" />
                DECISION ENGINE READY
              </div>
              <h2>
                YOUR NEXT MOVE
                <br />
                <span>STARTS HERE.</span>
              </h2>
              <p>
                Enter a decision and let the analysis engine explore
                possible directions.
              </p>
            </div>

            <div className="engine-mark">
              <Orbit size={42} />
              <span>ENGINE / 01</span>
            </div>
          </div>

          <div className="simulator-layout">
            <div className="simulator-side">
              <div className="side-heading">
                <Activity size={17} />
                INPUT PARAMETERS
              </div>

              <div className="input-group">
                <label htmlFor="decision">YOUR DECISION</label>
                <textarea
                  id="decision"
                  value={decision}
                  onChange={(event) => {
                    setDecision(event.target.value);
                    setError("");
                  }}
                  placeholder="Describe the decision you are trying to make..."
                  rows={6}
                  maxLength={1000}
                  disabled={loading}
                />
                <span className="input-counter">
                  {decision.length} / 1000
                </span>
              </div>

              <div className="input-group">
                <label htmlFor="goal">PRIMARY OBJECTIVE</label>
                <select
                  id="goal"
                  value={goal}
                  onChange={(event) => setGoal(event.target.value)}
                  disabled={loading}
                >
                  <option>Make the best decision</option>
                  <option>Reduce risk</option>
                  <option>Save time</option>
                  <option>Maximize long-term value</option>
                  <option>Explore creative opportunities</option>
                </select>
              </div>

              <button
                className="button-primary analyze-button"
                onClick={startSimulation}
                disabled={loading}
              >
                <Sparkles size={17} />
                {loading ? "ANALYZING POSSIBILITIES..." : "INITIALIZE ANALYSIS"}
                {!loading && <ArrowRight size={17} />}
              </button>

              {error && (
                <div className="error-message" role="alert">
                  <AlertTriangle size={17} />
                  {error}
                </div>
              )}

              <div className="security-note">
                <ShieldCheck size={16} />
                AI-ASSISTED EXPLORATION
              </div>
            </div>

            <div className="simulator-info">
              <div className="info-top">
                <span>ANALYSIS PROTOCOL</span>
                <span className="info-code">BP / 001</span>
              </div>

              <div className="protocol-graphic">
                <div className="protocol-orbit protocol-orbit-one" />
                <div className="protocol-orbit protocol-orbit-two" />
                <div className="protocol-center">
                  <GitBranch size={38} />
                </div>
                <div className="protocol-node node-one" />
                <div className="protocol-node node-two" />
                <div className="protocol-node node-three" />
              </div>

              <h3>See beyond one outcome.</h3>
              <p>
                The analysis explores multiple hypothetical scenarios,
                their assumptions, possible actions and ways to reduce risk.
              </p>

              <div className="protocol-list">
                <div><span>01</span> POSITIVE SCENARIO <span>↗</span></div>
                <div><span>02</span> NEUTRAL SCENARIO <span>→</span></div>
                <div><span>03</span> NEGATIVE SCENARIO <span>↘</span></div>
              </div>
            </div>
          </div>

          {showGraph && (
            <div className="results-area" id="simulation-results">
              <div className="results-heading">
                <div>
                  <div className="section-kicker">
                    <span>03</span> / ANALYSIS OUTPUT
                  </div>
                  <h2>CONSEQUENCE MAP</h2>
                  <p>Your decision: {decision}</p>
                  <p>Primary objective: {goal}</p>
                </div>

                <button className="reset-button" onClick={resetSimulation}>
                  <RotateCcw size={16} /> RESET ANALYSIS
                </button>
              </div>

              <div className="graph-notice">
                <AlertTriangle size={17} />
                This graph is a rule-based demonstration of possible paths.
                It does not establish real-world causation.
              </div>

              <div className="graph-container">
                <DecisionGraph
                  decision={decision}
                  goal={goal}
                  scenarios={scenarios}
                />
              </div>

              <div className="section-kicker results-kicker">
                <span>04</span> / POSSIBLE FUTURES
              </div>

              <h2 className="scenario-title">THREE DIRECTIONS.</h2>

              <div className="scenario-grid">
                {scenarios.map((scenario, index) => (
                  <article
                    key={scenario.name}
                    className={`scenario-card scenario-${scenario.icon}`}
                  >
                    <div className="scenario-topline">
                      <span>SCENARIO / 0{index + 1}</span>
                      {scenario.icon === "positive" && <Lightbulb size={19} />}
                      {scenario.icon === "neutral" && <Clock size={19} />}
                      {scenario.icon === "negative" && <ShieldAlert size={19} />}
                    </div>

                    <ScenarioCharacter type={scenario.icon} />

                    <h3>{scenario.name}</h3>
                    <p>{scenario.description}</p>

                    <div className="scenario-confidence">
                      <div>
                        <span>AI ESTIMATE</span>
                        <strong>{scenario.confidence}%</strong>
                      </div>
                      <div className="confidence-track">
                        <div
                          className="confidence-fill"
                          style={{ width: `${scenario.confidence}%` }}
                        />
                      </div>
                      <small>Subjective estimate, not a measured probability.</small>
                    </div>

                    <div className="scenario-detail">
                      <h4><Target size={16} /> Recommended action</h4>
                      <p>{scenario.recommended_action}</p>
                    </div>

                    <div className="scenario-detail">
                      <h4><ListChecks size={16} /> Key assumptions</h4>
                      <ul>
                        {scenario.key_assumptions.map((item, i) => (
                          <li key={`${scenario.name}-${i}`}>{item}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="scenario-detail">
                      <h4><ShieldCheck size={16} /> Risk reduction</h4>
                      <p>{scenario.risk_reduction}</p>
                    </div>

                    <div className="scenario-uncertainty">
                      <strong>UNCERTAINTY</strong>
                      <p>{scenario.uncertainty}</p>
                    </div>
                  </article>
                ))}
              </div>

              <div className="simulation-disclaimer">
                {analysisNote} These scenarios are hypothetical decision
                aids, not guaranteed forecasts. Confidence figures are
                subjective AI estimates.
              </div>

              <div className="comparison-container">
                <div className="section-kicker">
                  <span>05</span> / ALTERNATIVE ANALYSIS
                </div>
                <CompareAlternatives />
              </div>
            </div>
          )}
        </section>

        <section className="technology-section" id="methodology">
          <div className="section-kicker">
            <span>03</span> / THE TECHNOLOGY
          </div>
          <h2>
            BUILT TO EXPLORE
            <br />
            <span>WHAT COMES NEXT.</span>
          </h2>

          <div className="technology-grid">
            <div>
              <Orbit size={23} />
              <h3>Decision intelligence</h3>
              <p>Explore possible outcomes from a single decision.</p>
            </div>
            <div>
              <GitBranch size={23} />
              <h3>Visual consequence maps</h3>
              <p>See the possible paths through an interactive graph.</p>
            </div>
            <div>
              <ShieldCheck size={23} />
              <h3>Risk awareness</h3>
              <p>Examine assumptions and potential risk-reduction actions.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <a className="logo" href="#">
          <Orbit size={22} />
          BUTTERFLY<span className="logo-accent">.AI</span>
        </a>
        <span>EXPLORE POSSIBILITIES. QUESTION ASSUMPTIONS.</span>
        <span>AI-GENERATED SCENARIOS · NOT GUARANTEED FUTURES</span>
      </footer>
    </div>
  );
}

export default App;