import type { Lesson } from "./lesson"

const docs = "https://pydantic.dev/docs/validation/latest"

export const pydanticLessons: Lesson[] = [
  {
    slug: "pydantic-models",
    title: "Model validation and coercion",
    summary: "Turn a Python mapping or a JSON response into a typed object. Use model_validate for an already decoded Python value and model_validate_json for raw JSON.",
    example: "A support assistant returns an intent and a ticket ID. The default lax parser can turn a numeric string into an integer. Downstream code gets a predictable Python type even when the producer varies the representation.",
    code: `from typing import Literal
from pydantic import BaseModel, ValidationError

class TicketIntent(BaseModel):
    ticket_id: int
    intent: Literal["billing", "technical", "other"]

ticket = TicketIntent.model_validate_json(
    '{"ticket_id": "42", "intent": "billing"}'
)
assert ticket.ticket_id == 42

try:
    TicketIntent.model_validate({"ticket_id": 42, "intent": "unknown"})
except ValidationError as exc:
    assert exc.errors()[0]["loc"] == ("intent",)
else:
    raise AssertionError("An unsupported intent should fail")`,
    result: "The first payload becomes a TicketIntent with integer ticket_id 42. The second raises ValidationError at intent.",
    question: "What does successful Pydantic validation guarantee?",
    answer: "The resulting object meets the model's implemented type constraints and validators. It cannot establish that a generated ticket ID exists in your database. Look up the ID in the authoritative system before using it.",
    sources: [{ label: "Pydantic models", url: docs + "/concepts/models/" }],
  },
  {
    slug: "pydantic-strict-mode",
    title: "Strict types, extra fields, and useful errors",
    summary: "Type coercion and unknown fields are separate decisions. Strict validation rejects unwanted conversions. Use extra='forbid' when unexpected keys indicate a broken contract.",
    example: "An assistant is extracting a refund amount into integer cents. The service expects a JSON number and wants to detect unexpected keys rather than silently discard them.",
    code: `from pydantic import BaseModel, ConfigDict, Field, ValidationError

class RefundDraft(BaseModel):
    model_config = ConfigDict(strict=True, extra="forbid")
    amount_cents: int = Field(gt=0)

assert RefundDraft.model_validate_json('{"amount_cents": 1200}').amount_cents == 1200

try:
    RefundDraft.model_validate({"amount_cents": "1200", "currency": "USD"})
except ValidationError as exc:
    assert {error["type"] for error in exc.errors()} == {
        "int_type", "extra_forbidden"
    }
else:
    raise AssertionError("Both issues should be reported")`,
    result: "The numeric amount passes. The Python mapping raises two errors, one for the string amount and one for the extra currency field.",
    question: "Does strict mode mean Python and JSON inputs accept identical representations?",
    answer: "No. JSON has no native date type, for example, so a strict JSON validation can accept a date string where strict validation of a Python string rejects it. Test the ingestion path your service actually uses.",
    sources: [
      { label: "Strict mode", url: docs + "/concepts/strict_mode/" },
      { label: "Extra data in models", url: docs + "/concepts/models/#extra-data" },
    ],
  },
  {
    slug: "pydantic-fields",
    title: "Required, nullable, and default fields",
    summary: "In Pydantic v2, str | None allows None. A default determines whether the caller can omit a field. Field adds constraints and default_factory creates fresh values for each model.",
    example: "A document extraction parser expects an email key even when the email is unknown. Tags may be omitted, and the fallback confidence must satisfy the same bounds as explicit values.",
    code: `from pydantic import BaseModel, Field, ValidationError

class Contact(BaseModel):
    email: str | None
    label: str | None = None
    tags: list[str] = Field(default_factory=list)
    confidence: float = Field(default=0.5, ge=0, le=1, validate_default=True)

first = Contact(email=None)
second = Contact(email="support@example.com")
first.tags.append("review")
assert second.tags == []
assert first.label is None and first.confidence == 0.5

try:
    Contact.model_validate({})
except ValidationError as exc:
    assert exc.errors()[0]["loc"] == ("email",)
else:
    raise AssertionError("The email key is required")`,
    result: "email=None is accepted, omitting email fails, and the two objects have independent tag lists.",
    question: "What is the difference between alias and serialization_alias?",
    answer: "An alias can participate in both input and output. Use validation_alias for input-only naming or serialization_alias for output-only naming. Pass by_alias=True when you want the dump to use aliases explicitly.",
    sources: [{ label: "Fields, defaults, and aliases", url: docs + "/concepts/fields/" }],
  },
  {
    slug: "pydantic-validators",
    title: "Field validators and cross-field rules",
    summary: "A before field validator sees the raw input. An after field validator runs with the parsed type and is usually easier to reason about. An after model validator can enforce rules that depend on multiple parsed fields.",
    example: "A document citation points to an inclusive page range. Use declarative bounds for page numbers, normalize the title, and verify the range after both numbers have been parsed.",
    code: `from typing import Self
from pydantic import BaseModel, Field, ValidationError, field_validator, model_validator

class Citation(BaseModel):
    title: str
    first_page: int = Field(ge=1)
    last_page: int = Field(ge=1)

    @field_validator("title")
    @classmethod
    def normalize_title(cls, value: str) -> str:
        value = value.strip()
        if not value:
            raise ValueError("title cannot be blank")
        return value

    @model_validator(mode="after")
    def check_page_range(self) -> Self:
        if self.last_page < self.first_page:
            raise ValueError("last_page must be at least first_page")
        return self

assert Citation(title=" Handbook ", first_page=2, last_page=5).title == "Handbook"

try:
    Citation(title="Handbook", first_page=5, last_page=2)
except ValidationError as exc:
    assert exc.errors()[0]["type"] == "value_error"
else:
    raise AssertionError("A reversed range should fail")`,
    result: "The title loses surrounding whitespace. Reversed pages fail at the model level.",
    question: "Should a validator call a search service to confirm a title exists?",
    answer: "Keep deterministic checks in the model. Perform network lookups and permission checks in the application so timeouts, retries, and authorization have explicit handling.",
    sources: [{ label: "Field and model validators", url: docs + "/concepts/validators/" }],
  },
  {
    slug: "pydantic-serialization",
    title: "Serialization, aliases, and v1 migration",
    summary: "model_dump produces a Python dictionary. Use model_dump(mode='json') for JSON-compatible values or model_dump_json for a JSON string. In v2, common replacements are model_validate for parse_obj, model_validate_json for JSON inputs previously passed to parse_raw, and model_json_schema for schema.",
    example: "An audit endpoint uses camelCase on the wire and includes a timestamp. Keep a datetime in application code and convert it at the boundary.",
    code: `import json
from datetime import datetime
from pydantic import BaseModel, Field

class RunSummary(BaseModel):
    run_id: str = Field(serialization_alias="runId")
    created_at: datetime

run = RunSummary(run_id="run-7", created_at="2026-01-10T12:00:00Z")
assert isinstance(run.model_dump()["created_at"], datetime)

payload = run.model_dump(mode="json", by_alias=True)
assert payload["runId"] == "run-7"
assert isinstance(payload["created_at"], str)
assert json.loads(run.model_dump_json(by_alias=True)) == payload`,
    result: "The Python dump keeps a datetime. Both JSON forms carry an ISO-formatted string and the runId field.",
    question: "When might exclude_unset=True be useful?",
    answer: "For a partial update, it lets you distinguish fields omitted by the caller from fields explicitly supplied, including an explicit null when the type permits it. This differs from exclude_none=True, which drops None values.",
    sources: [
      { label: "Serialization modes and exclusions", url: docs + "/concepts/serialization/" },
      { label: "Pydantic v2 migration guide", url: docs + "/get-started/migration/" },
    ],
  },
  {
    slug: "pydantic-type-adapter",
    title: "TypeAdapter and discriminated unions",
    summary: "Use TypeAdapter to validate a type such as list[Model] without wrapping it in another model. For variant payloads, a discriminator selects a branch by a tag instead of trying to infer the shape.",
    example: "A support assistant returns a batch of suggested actions. Each suggestion is tagged with kind so callers can route a ticket lookup and a handoff request predictably.",
    code: `from typing import Annotated, Literal
from pydantic import BaseModel, Field, TypeAdapter

class Lookup(BaseModel):
    kind: Literal["lookup"]
    ticket_id: int

class Handoff(BaseModel):
    kind: Literal["handoff"]
    reason: str

Action = Annotated[Lookup | Handoff, Field(discriminator="kind")]
actions = TypeAdapter(list[Action])

items = actions.validate_json(
    '[{"kind":"lookup","ticket_id":42},{"kind":"handoff","reason":"needs review"}]'
)
assert isinstance(items[0], Lookup)
assert isinstance(items[1], Handoff)
assert actions.json_schema()["type"] == "array"`,
    result: "The adapter produces two different typed action objects from a top-level JSON array.",
    question: "Why reuse a TypeAdapter instance in a hot path?",
    answer: "Creating an adapter builds validation and serialization machinery. Build it once for a recurring type. The discriminator selects the right shape, while your application still decides which actions the caller may execute.",
    sources: [
      { label: "TypeAdapter", url: docs + "/concepts/type_adapter/" },
      { label: "Discriminated unions", url: docs + "/concepts/unions/#discriminated-unions" },
    ],
  },
  {
    slug: "pydantic-vs-typeddict-vs-dataclass",
    title: "Pydantic vs. TypedDict vs. dataclass",
    summary: "Choose based on where the data comes from and how callers need to use it. TypedDict describes a dictionary for static type checking. A standard dataclass creates an ordinary Python object with generated methods. A Pydantic BaseModel adds runtime parsing and validation.",
    comparison: [
      { approach: "TypedDict", runtime: "Plain dict. Python leaves the supplied values as they are.", use: "An existing dictionary interface whose keys and value types should be checked by mypy or Pyright." },
      { approach: "Standard @dataclass", runtime: "Class instance with generated methods such as __init__ and __eq__. Type annotations alone leave the supplied values as they are.", use: "An internal object with attributes, defaults, methods, or value equality." },
      { approach: "Pydantic BaseModel", runtime: "Class instance with runtime validation, configurable coercion, serialization, and JSON Schema generation.", use: "Untrusted API payloads, LLM output, and tool arguments that need a runtime contract." },
    ],
    example: "A model returns a support ticket ID as the JSON string \"42\". Pass the same payload to all three representations and inspect the resulting value. Then turn on strict validation to see how the boundary can reject the input.",
    code: `import json
from dataclasses import dataclass
from typing import TypedDict

from pydantic import BaseModel, ValidationError

class TicketDict(TypedDict):
    ticket_id: int

@dataclass
class TicketData:
    ticket_id: int

class TicketModel(BaseModel):
    ticket_id: int

raw = '{"ticket_id": "42"}'
payload = json.loads(raw)

typed_dict = TicketDict(**payload)
data_class = TicketData(**payload)
model = TicketModel.model_validate_json(raw)

assert type(typed_dict) is dict
assert typed_dict["ticket_id"] == "42"
assert data_class.ticket_id == "42"
assert model.ticket_id == 42
assert TicketModel.model_json_schema()["properties"]["ticket_id"]["type"] == "integer"

try:
    TicketModel.model_validate_json(raw, strict=True)
except ValidationError as exc:
    assert exc.errors()[0]["type"] == "int_type"
else:
    raise AssertionError("Strict validation should reject the string ID")`,
    result: "The TypedDict and dataclass keep the string. Pydantic converts it to an integer in lax mode and raises ValidationError in strict mode.",
    question: "Would you use Pydantic for every internal object if an LLM sends JSON into your application?",
    answer: "Validate the raw JSON at the boundary. Use BaseModel when you want a validated object and JSON Schema, a dataclass for internal domain behavior, or TypedDict when downstream callers expect a dictionary. Pydantic's TypeAdapter can add runtime validation to a TypedDict or a standard dataclass when you want to preserve that representation. A dataclass can also implement explicit checks in __post_init__.",
    sources: [
      { label: "Python TypedDict", url: "https://docs.python.org/3/library/typing.html#typing.TypedDict" },
      { label: "Python dataclasses", url: "https://docs.python.org/3/library/dataclasses.html" },
      { label: "Pydantic TypeAdapter", url: docs + "/concepts/type_adapter/" },
      { label: "Pydantic model validation", url: docs + "/concepts/models/" },
    ],
  },
  {
    slug: "pydantic-structured-output",
    title: "Structured LLM output and JSON Schema",
    summary: "Use a small model as the shared contract for generation and validation. model_json_schema describes the contract. Confirm that the chosen provider supports your schema features, then validate the returned data and enforce domain rules locally.",
    example: "An assistant returns an answer plus document IDs. The schema ensures a list of strings. The application compares IDs against retrieved documents and sends unsupported answers for review.",
    code: `from pydantic import BaseModel, ConfigDict

class Answer(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    answer: str
    source_ids: list[str]

schema = Answer.model_json_schema()
assert schema["additionalProperties"] is False
assert set(schema["required"]) == {"answer", "source_ids"}

# Sample model response. No model API call is needed to run this example.
raw = '{"answer":"Returns are accepted for 30 days.","source_ids":["policy-8"]}'
parsed = Answer.model_validate_json(raw)
retrieved_ids = {"policy-8", "policy-10"}
assert parsed.source_ids and set(parsed.source_ids) <= retrieved_ids`,
    result: "The payload passes shape validation and its citation ID belongs to the retrieved set. The caller must still verify that the source supports the answer.",
    question: "How should a production pipeline handle refusal, truncation, invalid structure, and incorrect claims?",
    answer: "Check refusal and incompleteness before consuming output. Validate the payload and record parse errors separately from domain failures. Use a bounded retry or a fallback for recoverable failures, and evaluate factual accuracy against source evidence.",
    sources: [
      { label: "Generating JSON Schema", url: docs + "/concepts/json_schema/" },
      { label: "Structured Outputs and refusal handling", url: "https://developers.openai.com/api/docs/guides/structured-outputs" },
    ],
  },
]
