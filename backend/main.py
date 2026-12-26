
import json
import os

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from groq import Groq
from pydantic import BaseModel, Field

load_dotenv(os.path.join(os.path.dirname(__file__), ".env"))

app = FastAPI(
    title="Butterfly.AI API",
    description="AI-powered decision scenario exploration.",
    version="0.4.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

api_key = os.getenv("GROQ_API_KEY")
client = Groq(api_key=api_key) if api_key else None


class DecisionRequest(BaseModel):
    decision: str = Field(min_length=5, max_length=1000)
    goal: str = Field(default="Make the best decision", max_length=100)


class ComparisonRequest(BaseModel):
    options: list[str] = Field(min_length=2, max_length=3)
    goal: str = Field(
        default="Maximize long-term value",
        max_length=100,
    )


@app.get("/")
def home():
    return {
        "app": "Butterfly.AI",
        "message": "Backend is running",
        "version": "0.4.0",
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "butterfly-api",
        "ai_configured": client is not None,
    }


@app.post("/analyze-decision")
def analyze_decision(request: DecisionRequest):
    if client is None:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing. Check backend/.env.",
        )

    prompt = f"""
You are Butterfly.AI, a careful decision-analysis assistant.

Analyze the user's decision and generate exactly three plausible
scenarios: an optimistic path, expected challenges, and an adverse path.

USER'S DECISION:
{request.decision}

PRIMARY GOAL:
{request.goal}

Return ONLY valid JSON with this structure:
{{
  "scenarios": [
    {{
      "name": "Optimistic path",
      "description": "A plausible positive outcome.",
      "type": "positive",
      "uncertainty": "High",
      "confidence": 35,
      "key_assumptions": ["Assumption one", "Assumption two"],
      "recommended_action": "One concrete action.",
      "risk_reduction": "One way to limit risk."
    }},
    {{
      "name": "Expected challenges",
      "description": "Likely obstacles and trade-offs.",
      "type": "neutral",
      "uncertainty": "High",
      "confidence": 40,
      "key_assumptions": ["Assumption one", "Assumption two"],
      "recommended_action": "One concrete action.",
      "risk_reduction": "One way to reduce risk."
    }},
    {{
      "name": "Adverse path",
      "description": "A plausible downside without exaggeration.",
      "type": "negative",
      "uncertainty": "High",
      "confidence": 25,
      "key_assumptions": ["Assumption one", "Assumption two"],
      "recommended_action": "One practical action.",
      "risk_reduction": "A fallback plan or warning sign."
    }}
  ],
  "note": "These are AI-generated scenarios, not verified predictions."
}}

Rules:
- Return exactly three scenarios, one of each type.
- Confidence values must be between 0 and 100 and sum to 100.
- These values are subjective estimates, not calibrated probabilities.
- Keep the scenarios specific to the decision.
- Use clear, respectful language.
- Do not present hypothetical outcomes as certain predictions.
"""

    try:
        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Provide balanced, practical decision analysis. "
                        "Return valid JSON matching the requested structure."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.7,
            max_tokens=2500,
            response_format={"type": "json_object"},
        )

        content = completion.choices[0].message.content
        if not content:
            raise ValueError("The AI returned an empty response.")

        data = json.loads(content)
        scenarios = data.get("scenarios")

        if not isinstance(scenarios, list) or len(scenarios) != 3:
            raise ValueError("Expected exactly three scenarios.")

        expected_types = {"positive", "neutral", "negative"}
        if (
            not all(isinstance(s, dict) for s in scenarios)
            or {s.get("type") for s in scenarios} != expected_types
        ):
            raise ValueError("Scenario types are invalid or duplicated.")

        required_fields = [
            "name",
            "description",
            "uncertainty",
            "recommended_action",
            "risk_reduction",
        ]

        for scenario in scenarios:
            for field in required_fields:
                if (
                    not isinstance(scenario.get(field), str)
                    or not scenario[field].strip()
                ):
                    raise ValueError(f"Invalid scenario field: {field}")

            assumptions = scenario.get("key_assumptions")
            if (
                not isinstance(assumptions, list)
                or not 2 <= len(assumptions) <= 3
                or not all(
                    isinstance(item, str) and item.strip()
                    for item in assumptions
                )
            ):
                raise ValueError("Invalid key_assumptions.")

            confidence = scenario.get("confidence")
            if (
                not isinstance(confidence, (int, float))
                or isinstance(confidence, bool)
                or not 0 <= confidence <= 100
            ):
                raise ValueError("Invalid confidence value.")

        if abs(sum(s["confidence"] for s in scenarios) - 100) > 0.01:
            raise ValueError("Confidence values must sum to 100.")

        return {
            "decision": request.decision,
            "goal": request.goal,
            "scenarios": scenarios,
            "note": data.get(
                "note",
                "These are AI-generated scenarios, not verified predictions.",
            ),
        }

    except Exception as exc:
        print(f"Decision analysis error: {exc}")
        raise HTTPException(
            status_code=502,
            detail="AI analysis failed. Check the backend terminal.",
        ) from exc


@app.post("/compare-alternatives")
def compare_alternatives(request: ComparisonRequest):
    if client is None:
        raise HTTPException(
            status_code=500,
            detail="GROQ_API_KEY is missing. Check backend/.env.",
        )

    options = [option.strip() for option in request.options]

    if any(not option or len(option) > 300 for option in options):
        raise HTTPException(
            status_code=422,
            detail="Each alternative must contain 1 to 300 characters.",
        )

    if len({option.casefold() for option in options}) != len(options):
        raise HTTPException(
            status_code=422,
            detail="Please enter different alternatives to compare.",
        )

    prompt = f"""
Compare these alternatives against the user's goal.

GOAL:
{json.dumps(request.goal)}

ALTERNATIVES:
{json.dumps(options)}

Return ONLY valid JSON:
{{
  "options": [
    {{
      "name": "Alternative name",
      "benefits": ["Benefit one", "Benefit two"],
      "drawbacks": ["Drawback one", "Drawback two"],
      "risks": ["Risk one", "Risk two"],
      "score": 75
    }}
  ],
  "recommendation": "Recommended alternative.",
  "reasoning": "Explain the recommendation and trade-offs."
}}

Rules:
- Return exactly one entry per supplied alternative.
- Preserve each alternative's meaning.
- Provide 2 to 4 concise benefits, drawbacks, and risks per option.
- Scores must be from 0 to 100 and are subjective AI judgments.
- Do not automatically prefer the first option.
- Explain uncertainty and trade-offs honestly.
"""

    try:
        completion = client.chat.completions.create(
            model="openai/gpt-oss-120b",
            messages=[
                {
                    "role": "system",
                    "content": (
                        "Provide balanced comparisons. Return valid JSON. "
                        "Never present subjective scores as objective facts."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            temperature=0.5,
            max_tokens=2500,
            response_format={"type": "json_object"},
        )

        content = completion.choices[0].message.content
        if not content:
            raise ValueError("The AI returned an empty response.")

        data = json.loads(content)
        results = data.get("options")

        if not isinstance(results, list) or len(results) != len(options):
            raise ValueError("The AI returned the wrong number of options.")

        validated_results = []
        for result in results:
            if not isinstance(result, dict):
                raise ValueError("An option result is invalid.")

            name = result.get("name")
            if not isinstance(name, str) or not name.strip():
                raise ValueError("Invalid option name.")

            for field in ("benefits", "drawbacks", "risks"):
                items = result.get(field)
                if (
                    not isinstance(items, list)
                    or not 2 <= len(items) <= 4
                    or not all(
                        isinstance(item, str) and item.strip()
                        for item in items
                    )
                ):
                    raise ValueError(f"Invalid {field}.")

            score = result.get("score")
            if (
                not isinstance(score, (int, float))
                or isinstance(score, bool)
                or not 0 <= score <= 100
            ):
                raise ValueError("Invalid comparison score.")

            validated_results.append({
                "name": name.strip(),
                "benefits": result["benefits"],
                "drawbacks": result["drawbacks"],
                "risks": result["risks"],
                "score": score,
            })

        recommendation = data.get("recommendation")
        reasoning = data.get("reasoning")

        if (
            not isinstance(recommendation, str)
            or not recommendation.strip()
            or not isinstance(reasoning, str)
            or not reasoning.strip()
        ):
            raise ValueError("Missing recommendation or reasoning.")

        return {
            "options": validated_results,
            "recommendation": recommendation,
            "reasoning": reasoning,
        }

    except Exception as exc:
        print(f"Alternative comparison error: {exc}")
        raise HTTPException(
            status_code=502,
            detail="AI comparison failed. Check the backend terminal.",
        ) from exc
