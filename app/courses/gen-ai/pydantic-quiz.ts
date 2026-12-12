import type { QuizItem } from "../java-chapters"

export const pydanticQuiz: QuizItem[] = [
  {
    prompt: "A v2 field is declared email: str | None with no default. What is accepted?",
    options: ["Both omission and null", "An explicit null, with the field still required", "Omission, but never null"],
    correct: 1,
    explanation: "The type permits None. The absence of a default makes the field required.",
  },
  {
    prompt: "You have a raw JSON string. Which method parses and validates it against a BaseModel?",
    options: ["model_validate_json", "model_dump_json", "model_validate"],
    correct: 0,
    explanation: "Use model_validate_json for raw JSON. Use model_validate when you already have a decoded mapping.",
  },
  {
    prompt: "Your parser must reject numeric strings and extra keys. What should you configure?",
    options: ["Only strict=True", "Only extra='forbid'", "Both strict=True and extra='forbid'"],
    correct: 2,
    explanation: "Strictness controls type coercion. The extra setting separately controls what happens to unknown keys.",
  },
  {
    prompt: "What is the clearest way to require last_page to be at least first_page?",
    options: ["An after model validator", "A field serialization alias", "A before validator that only sees one raw field"],
    correct: 0,
    explanation: "An after model validator can read both parsed numbers and enforce the cross-field invariant.",
  },
  {
    prompt: "Which call returns a Python dictionary whose values are JSON-compatible?",
    options: ["model_dump_json()", "model_dump(mode='json')", "model_json_schema()"],
    correct: 1,
    explanation: "JSON mode returns compatible Python data. model_dump_json returns JSON text, while model_json_schema describes the model.",
  },
  {
    prompt: "What is a suitable choice for validating a top-level JSON array of tagged actions?",
    options: ["Call model_construct on the list", "Check that the string starts with '['", "Use TypeAdapter for a list of discriminated unions"],
    correct: 2,
    explanation: "The adapter validates the list type directly, and the discriminator identifies the model for each action.",
  },
  {
    prompt: "A model response passes the JSON Schema and includes a source ID. What should you check next?",
    options: ["Whether the source was retrieved and supports the answer", "Only whether the JSON can be serialized again", "Whether the response uses the shortest possible ID"],
    correct: 0,
    explanation: "The schema checks structure. Validate the citation against the retrieved documents and verify the claim against the evidence.",
  },
  {
    prompt: "What do you do when a structured-output request returns a refusal or incomplete response?",
    options: ["Fill in missing fields with guessed values", "Handle that outcome before consuming the payload", "Run the request in a loop until it works"],
    correct: 1,
    explanation: "A refusal or incomplete response has its own handling path. For recoverable failures, use a bounded retry or an explicit fallback.",
  },
]
