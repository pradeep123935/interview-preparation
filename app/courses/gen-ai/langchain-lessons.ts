import type { Lesson } from "./lesson"

export const langChainLessons: Lesson[] = [
  {
    slug: "langchain-messages",
    title: "Message types and the tool-call transcript",
    summary: "SystemMessage sets instructions, HumanMessage carries user input, AIMessage contains a response or tool requests, and ToolMessage supplies a tool result. AIMessageChunk represents an incremental model response. Use content_blocks when consuming normalized text or multimodal blocks.",
    example: "Build the transcript of a support lookup without credentials. The assistant asks to call a tool, the application returns the matching result, and a final assistant message explains the outcome.",
    install: "python -m pip install langchain==1.6.0",
    code: `from langchain.messages import (
    AIMessage, AIMessageChunk, HumanMessage, SystemMessage, ToolMessage,
)

transcript = [
    SystemMessage(content="Answer using the support records."),
    HumanMessage(content="What is the status of T-42?"),
    AIMessage(content="", tool_calls=[
        {"name": "ticket_status", "args": {"ticket_id": "T-42"}, "id": "call_42"}
    ]),
]
call = transcript[-1].tool_calls[0]
transcript.append(ToolMessage(
    content="awaiting customer reply",
    tool_call_id=call["id"],
    name=call["name"],
    artifact={"record_id": "T-42"},
))
transcript.append(AIMessage(content="T-42 is awaiting your reply."))
print([(message.type, message.content) for message in transcript])

streamed = AIMessageChunk(content="Ticket ") + AIMessageChunk(content="T-42")
assert streamed.content == "Ticket T-42"`,
    result: "The tool result carries the original call ID. The artifact stores metadata for application use outside the message content.",
    question: "Why is tool_call_id essential when a model requests several tools?",
    answer: "It correlates each tool result with the specific call that produced it. Preserve IDs and answer every requested call before continuing the model turn.",
    sources: [
      { label: "Messages and content blocks", url: "https://docs.langchain.com/oss/python/langchain/messages" },
    ],
  },
  {
    slug: "langchain-support-agent",
    title: "Build a LangChain support agent",
    summary: "Use create_agent when a model needs to select from a small tool set and decide when it has enough information. Pass a configured chat model instance for explicit settings or a provider-qualified model string for a shorter configuration. Both use the same agent factory.",
    example: "Create a support agent that can look up a local sample ticket or return a product policy. The model requests a read-only operation and the framework feeds its result back into the conversation.",
    install: "python -m pip install langchain==1.6.0 langgraph==1.3.3 langchain-openai",
    requirements: "Set OPENAI_API_KEY and CHAT_MODEL (an OpenAI chat model ID that supports tool calling) in your environment.",
    code: `import os

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware
from langchain.tools import tool
from langchain_openai import ChatOpenAI

TICKETS = {"T-42": "awaiting customer reply", "T-18": "resolved"}
POLICIES = {"returns": "Unused items can be returned within 30 days."}

@tool
def ticket_status(ticket_id: str) -> str:
    """Look up the status of a sample support ticket by ID."""
    return TICKETS.get(ticket_id.strip().upper(), "Ticket not found.")

@tool
def lookup_policy(topic: str) -> str:
    """Look up a policy by topic, such as returns."""
    return POLICIES.get(topic.lower(), "No matching policy.")

agent = create_agent(
    model=ChatOpenAI(model=os.environ["CHAT_MODEL"], temperature=0),
    tools=[ticket_status, lookup_policy],
    system_prompt=(
        "Use the appropriate read-only tool for factual questions. "
        "Say when a record is missing. Do not invent a status or policy."
    ),
    middleware=[ModelCallLimitMiddleware(run_limit=4, exit_behavior="error")],
)

result = agent.invoke({"messages": [
    {"role": "user", "content": "What is the status of ticket T-42?"}
]})
print(result["messages"][-1].content)`,
    result: "A successful tool-backed answer reports that T-42 is awaiting a customer reply. Model wording can vary.",
    question: "When would you replace this agent with ordinary code?",
    answer: "Use a function or fixed pipeline when callers already specify the operation or every request must follow one sequence. The LangChain agent earns its cost when the model has to choose between tools or make several dependent calls. Older LangGraph examples using create_react_agent should be migrated to create_agent.",
    sources: [
      { label: "LangChain agents", url: "https://docs.langchain.com/oss/python/langchain/agents" },
      { label: "LangGraph v1 migration", url: "https://docs.langchain.com/oss/python/migrate/langgraph-v1" },
      { label: "Prebuilt middleware", url: "https://docs.langchain.com/oss/python/langchain/middleware/built-in" },
    ],
  },
  {
    slug: "langchain-middleware",
    title: "Control agent behavior with middleware",
    summary: "The node hooks before_agent and after_agent run at run boundaries. before_model and after_model run at model steps. Wrap hooks intercept each model or tool call and can modify the request, skip execution, or handle failures. Before hooks follow registration order, after hooks run in reverse, and wrap hooks nest.",
    example: "Define reusable middleware for a returns assistant. It logs the run, changes the model request without mutating the original, measures tool latency, and enforces a per-run call limit.",
    install: "python -m pip install langchain==1.6.0 langgraph==1.3.3 langchain-openai",
    requirements: "Set OPENAI_API_KEY and CHAT_MODEL (an OpenAI chat model ID that supports tool calling) in your environment.",
    code: `import os
from time import perf_counter

from langchain.agents import create_agent
from langchain.agents.middleware import (
    ModelCallLimitMiddleware, before_agent, wrap_model_call, wrap_tool_call,
)
from langchain.messages import SystemMessage
from langchain.tools import tool
from langchain_openai import ChatOpenAI

@before_agent
def record_start(state, runtime):
    print("Run started")
    return None

@wrap_model_call
def set_response_policy(request, handler):
    prompt = SystemMessage(content=(
        "You are a returns assistant. Check the policy tool for return questions. "
        "Keep the final answer under three sentences."
    ))
    return handler(request.override(system_message=prompt))

@wrap_tool_call
def measure_tool(request, handler):
    start = perf_counter()
    try:
        return handler(request)
    finally:
        print(f"Tool {request.tool_call['name']}: {perf_counter() - start:.3f}s")

@tool
def returns_policy() -> str:
    """Read the sample store's returns policy."""
    return "Unused items are eligible for return within 30 days."

agent = create_agent(
    model=ChatOpenAI(model=os.environ["CHAT_MODEL"]),
    tools=[returns_policy],
    middleware=[
        record_start, set_response_policy, measure_tool,
        ModelCallLimitMiddleware(run_limit=4, exit_behavior="error"),
    ],
)
result = agent.invoke({"messages": [
    {"role": "user", "content": "What is the return window for unused items?"}
]})
print(result["messages"][-1].content)`,
    result: "The run hook logs once. The model wrapper applies the policy on each model call. If the agent calls the tool, the tool wrapper logs its latency without dumping arguments.",
    question: "What belongs in middleware, and what belongs in graph topology?",
    answer: "Cross-cutting behavior such as logging, limits, retries, summarization, and request overrides fits middleware. Required business stages and branches fit graph topology. Tool filtering can improve selection, while authorization still belongs at execution time. Use AgentMiddleware when related hooks and settings should live together.",
    sources: [
      { label: "Custom hooks and execution order", url: "https://docs.langchain.com/oss/python/langchain/middleware/custom" },
      { label: "Prebuilt limits, retry, and summarization", url: "https://docs.langchain.com/oss/python/langchain/middleware/built-in" },
    ],
  },
  {
    slug: "langchain-structured-agent",
    title: "Build a structured ticket triage agent",
    summary: "Use response_format to return application data. A schema passed directly allows LangChain to select a compatible strategy. ProviderStrategy asks the provider to enforce the schema. ToolStrategy presents the schema through tool calling.",
    example: "Turn an incoming support message into a typed category, urgency, and summary. The caller inspects structured_response before using the result.",
    install: "python -m pip install langchain==1.6.0 langgraph==1.3.3 langchain-openai",
    requirements: "Set OPENAI_API_KEY and CHAT_MODEL (an OpenAI chat model ID that supports tool calling) in your environment.",
    code: `import os
from typing import Literal

from langchain.agents import create_agent
from langchain.agents.middleware import ModelCallLimitMiddleware
from langchain.agents.structured_output import ToolStrategy
from langchain_openai import ChatOpenAI
from pydantic import BaseModel, Field

class TriageResult(BaseModel):
    category: Literal["billing", "technical", "other"]
    urgency: Literal["low", "normal", "high"]
    summary: str = Field(min_length=1)

triage = create_agent(
    model=ChatOpenAI(model=os.environ["CHAT_MODEL"]),
    tools=[],
    system_prompt="Classify the ticket. Use high only for an active outage.",
    response_format=ToolStrategy(TriageResult, handle_errors=False),
    middleware=[ModelCallLimitMiddleware(run_limit=3, exit_behavior="error")],
)
result = triage.invoke({"messages": [
    {"role": "user", "content": "The production checkout is down for every customer."}
]})
record = result.get("structured_response")
if not isinstance(record, TriageResult):
    raise RuntimeError("The model did not return a triage record")
print(record.model_dump())`,
    result: "The caller receives a Pydantic object when validation succeeds. The expected case is a high-urgency technical ticket. The app should evaluate the quality of that classification separately.",
    question: "Why would a successful parse still be insufficient to auto-escalate?",
    answer: "The schema can enforce a known urgency value, while escalation correctness depends on business rules, evidence, and permissions. Test those independently. Handle refusals, validation exceptions, and call limits as distinct outcomes.",
    sources: [
      { label: "Structured output strategies", url: "https://docs.langchain.com/oss/python/langchain/structured-output" },
    ],
  },
]
