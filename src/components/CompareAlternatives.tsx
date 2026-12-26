
import { useState } from "react";
import { GitCompareArrows, Sparkles, AlertTriangle } from "lucide-react";

type ComparisonResult = {
  options: {
    name: string;
    benefits: string[];
    drawbacks: string[];
    risks: string[];
    score: number;
  }[];
  recommendation: string;
  reasoning: string;
};

export default function CompareAlternatives() {
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [goal, setGoal] = useState("Maximize long-term value");
  const [result, setResult] = useState<ComparisonResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function compareOptions() {
    const options = [optionA, optionB, optionC]
      .map((option) => option.trim())
      .filter(Boolean);

    if (options.length < 2) {
      setError("Enter at least two alternatives to compare.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);

    try {
      const response = await fetch(
        "https://butterfly-ai-bv5t.onrender.com/compare-alternatives",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ options, goal }),
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(
          data?.detail || `Comparison failed (${response.status}).`
        );
      }

      const data: ComparisonResult = await response.json();
      setResult(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not compare the alternatives."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="compare-panel">
      <div className="section-tag">05 / ALTERNATIVE LAB</div>
      <h3>
        <GitCompareArrows size={22} /> Compare alternatives
      </h3>
      <p>
        Compare different approaches against the same goal before choosing
        a direction.
      </p>

      <div className="compare-form">
        <label htmlFor="option-a">Alternative A</label>
        <input
          id="option-a"
          value={optionA}
          onChange={(e) => setOptionA(e.target.value)}
          placeholder="e.g. Learn web development"
          maxLength={300}
          disabled={loading}
        />

        <label htmlFor="option-b">Alternative B</label>
        <input
          id="option-b"
          value={optionB}
          onChange={(e) => setOptionB(e.target.value)}
          placeholder="e.g. Learn AI automation"
          maxLength={300}
          disabled={loading}
        />

        <label htmlFor="option-c">
          Alternative C <span>(optional)</span>
        </label>
        <input
          id="option-c"
          value={optionC}
          onChange={(e) => setOptionC(e.target.value)}
          placeholder="e.g. Learn both gradually"
          maxLength={300}
          disabled={loading}
        />

        <label htmlFor="comparison-goal">Comparison priority</label>
        <select
          id="comparison-goal"
          value={goal}
          onChange={(e) => setGoal(e.target.value)}
          disabled={loading}
        >
          <option>Maximize long-term value</option>
          <option>Reduce risk</option>
          <option>Save time</option>
          <option>Minimize cost</option>
          <option>Make the best decision</option>
        </select>

        <button
          className="primary-button"
          onClick={compareOptions}
          disabled={loading}
        >
          <Sparkles size={16} />
          {loading ? "Comparing alternatives..." : "Compare with AI"}
        </button>

        {error && (
          <p className="error-message" role="alert">
            <AlertTriangle size={16} /> {error}
          </p>
        )}
      </div>

      {result && (
        <div className="comparison-results">
          <h4>Comparison results</h4>

          <div className="comparison-grid">
            {result.options.map((option) => (
              <article className="comparison-card" key={option.name}>
                <h5>{option.name}</h5>
                <p className="comparison-score">
                  AI evaluation: {option.score}/100
                </p>

                <h6>Benefits</h6>
                <ul>
                  {option.benefits.map((item, i) => (
                    <li key={`benefit-${i}`}>{item}</li>
                  ))}
                </ul>

                <h6>Drawbacks</h6>
                <ul>
                  {option.drawbacks.map((item, i) => (
                    <li key={`drawback-${i}`}>{item}</li>
                  ))}
                </ul>

                <h6>Risks</h6>
                <ul>
                  {option.risks.map((item, i) => (
                    <li key={`risk-${i}`}>{item}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>

          <div className="comparison-recommendation">
            <h4>Recommended option</h4>
            <p>{result.recommendation}</p>
            <h5>Why?</h5>
            <p>{result.reasoning}</p>
          </div>

          <p className="simulation-disclaimer">
            Scores and recommendations are AI-generated judgments, not
            objective measurements or guarantees.
          </p>
        </div>
      )}
    </section>
  );
}
