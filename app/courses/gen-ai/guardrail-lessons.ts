import type { Lesson } from "./lesson"

export const guardrailLessons: Lesson[] = [
  {
    slug: "guardrails-input-output",
    title: "Build input and output guardrails",
    summary: "A guardrail is an application check that decides whether to continue, redact, reject, abstain, or request review. Apply checks before sending input to a model, before running a tool, and before publishing the answer. Use deterministic checks for exact rules and classifiers or model-based judges for contextual decisions. Treat model output and retrieved text as untrusted data.",
    example: "Build a guard around a policy assistant. Limit the question, validate the response schema, and check that every citation ID was retrieved. The model is represented by sample JSON so you can run this without a key.",
    code: `from pydantic import BaseModel, ConfigDict, Field, ValidationError

class PolicyReply(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True)
    answer: str = Field(min_length=1, max_length=400)
    source_ids: list[str] = Field(min_length=1, max_length=3)

FALLBACK = "I could not verify an answer from the policy excerpts."

def check_question(raw: str) -> str:
    question = raw.strip()
    if not 1 <= len(question) <= 600:
        raise ValueError("Question must contain 1 to 600 characters")
    return question

def guard_reply(raw_json: str, retrieved_ids: set[str]) -> str:
    if len(raw_json.encode("utf-8")) > 8192:
        return FALLBACK

    try:
        reply = PolicyReply.model_validate_json(raw_json)
    except ValidationError:
        return FALLBACK

    if not set(reply.source_ids) <= retrieved_ids:
        return FALLBACK

    citations = " ".join(f"[{source_id}]" for source_id in reply.source_ids)
    return f"{reply.answer} {citations}"

assert check_question("  How long is the return window?  ").endswith("?")
assert guard_reply('{"answer":"30 days","source_ids":["returns"]}', {"returns"}) == (
    "30 days [returns]"
)
assert guard_reply('{"answer":"30 days","source_ids":["missing"]}', {"returns"}) == FALLBACK
assert guard_reply("not JSON", {"returns"}) == FALLBACK

try:
    check_question(" " * 20)
except ValueError:
    pass
else:
    raise AssertionError("Empty input should be rejected")`,
    result: "The wrapper accepts the expected shape and a known citation ID. Invalid JSON, unknown citations, and empty input take an explicit fallback or rejection path.",
    question: "Can schema validation and a known citation ID prove that the answer is correct?",
    answer: "A schema checks structure, and citation membership confirms which evidence was supplied. Check whether the passage supports the actual claim through evaluation or review. Use a moderation classifier for content policy, with separate handling for flagged input and classifier errors. Track false positives, misses, fallback rates, and latency on representative examples.",
    sources: [
      { label: "LangChain guardrail patterns", url: "https://docs.langchain.com/oss/python/langchain/guardrails" },
      { label: "Pydantic model validation", url: "https://pydantic.dev/docs/validation/latest/concepts/models/" },
      { label: "OpenAI moderation guide", url: "https://developers.openai.com/api/docs/guides/moderation" },
    ],
  },
  {
    slug: "guardrails-langchain-middleware",
    title: "Implement PII redaction and call limits with middleware",
    summary: "Apply input redaction before the model sees a user message, tool-result redaction before tool data returns to the model, and output checks before the application publishes a response. Bound model calls to limit accidental loops and cost.",
    example: "Build a sample support assistant that reads a synthetic contact record. Use PIIMiddleware for emails at three boundaries and return only the final response from invoke.",
    install: "python -m pip install langchain==1.6.0 langchain-openai",
    requirements: "Set OPENAI_API_KEY and CHAT_MODEL to an OpenAI chat model ID that supports tool calling. The example uses synthetic addresses.",
    code: `import os

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware, PIIMiddleware
from langchain.tools import tool
from langchain_openai import ChatOpenAI

@tool
def support_directory() -> str:
    """Read the sample support contact record."""
    return "Support queue: returns. Contact: demo@example.com."

agent = create_agent(
    model=ChatOpenAI(model=os.environ["CHAT_MODEL"]),
    tools=[support_directory],
    system_prompt="Use the directory for queue questions. Reply with the queue name only.",
    middleware=[
        PIIMiddleware(
            "email",
            strategy="redact",
            apply_to_input=True,
            apply_to_tool_results=True,
            apply_to_output=True,
        ),
        ModelCallLimitMiddleware(run_limit=4, exit_behavior="error"),
    ],
)

result = agent.invoke({"messages": [
    {"role": "user", "content": "Which queue should I use? My email is sam@example.com."}
]})
print(result["messages"][-1].content)`,
    result: "The expected final answer is the returns queue. The example applies an email detector, so production systems should still minimize sensitive data at the source and define separate rules for traces, logs, and other identifiers.",
    question: "Can you turn on token streaming and rely on apply_to_output=True to hide sensitive text?",
    answer: "That check updates the agent state after a model call. Streaming can expose content before the check runs. For a route that requires output filtering, buffer the answer and release it after validation, or use a separately designed streaming policy. Redaction and moderation serve different purposes, so evaluate each against the data it should catch.",
    sources: [
      { label: "LangChain middleware and streaming behavior", url: "https://docs.langchain.com/oss/python/langchain/middleware/built-in#pii-detection" },
      { label: "LangChain guardrails", url: "https://docs.langchain.com/oss/python/langchain/guardrails" },
    ],
  },
  {
    slug: "guardrails-tool-approval",
    title: "Enforce tool permissions and review before execution",
    summary: "Use server-authenticated identity and a narrow tool schema. Check access before presenting a proposal and again at execution time. Require a trusted approval bound to the exact proposed action when it changes state. Apply idempotency to handle retries.",
    example: "Implement a mock support tool that adds a note only when the authenticated actor owns the ticket and a reviewer has approved the exact action. Test missing approval, missing access, and retrying a successful operation.",
    code: `from pydantic import BaseModel, ConfigDict, Field

class AddNote(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True)
    ticket_id: str = Field(pattern=r"^T-[0-9]+$")
    note: str = Field(min_length=1, max_length=200)

owners = {"T-42": "user-a"}
notes: dict[str, list[str]] = {"T-42": []}
completed: dict[tuple[str, str], AddNote] = {}

def add_note(
    actor: str,
    operation_id: str,
    proposal: AddNote,
    approved: AddNote | None,
) -> str:
    # actor, operation_id, and approved come from trusted application state.
    if owners.get(proposal.ticket_id) != actor:
        return "denied"
    if approved != proposal:
        return "review required"

    key = (actor, operation_id)
    if key in completed:
        return "already applied" if completed[key] == proposal else "conflict"

    notes[proposal.ticket_id].append(proposal.note)
    completed[key] = proposal
    return "applied"

proposal = AddNote(ticket_id="T-42", note="Confirm preferred contact time.")
assert add_note("user-b", "req-1", proposal, proposal) == "denied"
assert add_note("user-a", "req-1", proposal, None) == "review required"
assert notes["T-42"] == []

reviewed = proposal  # Simulates a trusted reviewer approving these exact arguments.
assert add_note("user-a", "req-1", proposal, reviewed) == "applied"
assert add_note("user-a", "req-1", proposal, reviewed) == "already applied"
assert notes["T-42"] == [proposal.note]`,
    result: "The sample changes data only after authorization and review. The in-memory data is for the demo. In production, persist approval and write the effect and idempotency record atomically, or use the downstream provider’s idempotency API.",
    question: "Where would you place these checks in LangChain or LangGraph?",
    answer: "Use HumanInTheLoopMiddleware to pause selected LangChain tool calls, or use a LangGraph interrupt when review is a named workflow stage. Resume from the same authorized thread after verifying the reviewer. Keep resource authorization, approved argument matching, and idempotency in the execution service so they also apply to resumed and retried calls.",
    sources: [
      { label: "Human-in-the-loop middleware", url: "https://docs.langchain.com/oss/python/langchain/human-in-the-loop" },
      { label: "LangGraph interruptions and idempotency", url: "https://docs.langchain.com/oss/python/langgraph/interrupts" },
    ],
  },
]
