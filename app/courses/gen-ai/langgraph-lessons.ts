import type { Lesson } from "./lesson"

export const langGraphLessons: Lesson[] = [
  {
    slug: "langgraph-agent-loop",
    title: "Build a custom LangGraph inventory agent",
    summary: "A StateGraph defines shared state, nodes that return partial updates, and edges that choose the next step. In MessagesState, the message reducer merges updates by ID and appends new messages. ToolNode executes requested tools, and tools_condition routes a tool request to the tools node or ends the loop.",
    example: "Build a read-only inventory agent with explicit model and tool nodes. The application controls exactly where the loop can go and caps how many graph steps it can take.",
    install: "python -m pip install langchain==1.6.0 langgraph==1.3.3 langchain-openai",
    requirements: "Set OPENAI_API_KEY and CHAT_MODEL (an OpenAI chat model ID that supports tool calling) in your environment.",
    code: `import os

from langchain.messages import HumanMessage, SystemMessage
from langchain.tools import tool
from langchain_openai import ChatOpenAI
from langgraph.graph import START, MessagesState, StateGraph
from langgraph.prebuilt import ToolNode, tools_condition

@tool
def check_stock(sku: str) -> str:
    """Look up remaining stock for a sample SKU."""
    stock = {"MUG-BLUE": 7, "MUG-RED": 0}
    count = stock.get(sku.strip().upper())
    return "Unknown SKU." if count is None else f"{count} units in stock."

tools = [check_stock]
model = ChatOpenAI(model=os.environ["CHAT_MODEL"], temperature=0).bind_tools(tools)

def call_model(state: MessagesState):
    instruction = SystemMessage(content="Use the stock tool for inventory questions.")
    reply = model.invoke([instruction, *state["messages"]])
    return {"messages": [reply]}

agent = (
    StateGraph(MessagesState)
    .add_node("model", call_model)
    .add_node("tools", ToolNode(tools))
    .add_edge(START, "model")
    .add_conditional_edges("model", tools_condition)
    .add_edge("tools", "model")
    .compile()
)

result = agent.invoke(
    {"messages": [HumanMessage(content="How many MUG-BLUE units are left?")]},
    config={"recursion_limit": 12},
)
for message in result["messages"]:
    print(message.type, message.content)`,
    result: "On the expected path, the graph records a model tool request, a tool response of 7 units, and the final assistant response.",
    question: "When would you use this explicit loop instead of create_agent?",
    answer: "Prefer create_agent when the normal model-to-tools loop and middleware are enough. Choose a custom graph when explicit stages, state updates, routing, or checkpoint and approval boundaries are central to the use case. A graph can also include a prebuilt LangChain agent as a step.",
    sources: [
      { label: "LangGraph agent quickstart", url: "https://docs.langchain.com/oss/python/langgraph/quickstart" },
      { label: "Graph state and reducers", url: "https://docs.langchain.com/oss/python/langgraph/graph-api" },
    ],
  },
  {
    slug: "langgraph-approval",
    title: "Build a checkpointed approval workflow",
    summary: "Compile with a checkpointer and use a thread_id to identify a run. Use interrupt to pause and Command(resume=...) with the same thread ID to resume. The interrupted node restarts from the beginning, so put irreversible effects after the decision and protect them with idempotency.",
    example: "Prepare a customer email draft, pause for simulated review, then route to approved or rejected. The example only updates state.",
    install: "python -m pip install langgraph==1.3.3",
    code: `from typing import Literal
from typing_extensions import TypedDict

from langgraph.checkpoint.memory import InMemorySaver
from langgraph.graph import END, START, StateGraph
from langgraph.types import Command, interrupt

class State(TypedDict, total=False):
    ticket: str
    draft: str
    status: str

def draft_reply(state: State):
    return {"draft": f"We are reviewing ticket {state['ticket']}."}

def review(state: State) -> Command[Literal["approved", "rejected"]]:
    decision = interrupt({"draft": state["draft"], "question": "Approve this draft?"})
    return Command(goto="approved" if decision is True else "rejected")

def approved(state: State):
    return {"status": "approved"}

def rejected(state: State):
    return {"status": "rejected"}

workflow = (
    StateGraph(State)
    .add_node("draft_reply", draft_reply)
    .add_node("review", review)
    .add_node("approved", approved)
    .add_node("rejected", rejected)
    .add_edge(START, "draft_reply")
    .add_edge("draft_reply", "review")
    .add_edge("approved", END)
    .add_edge("rejected", END)
    .compile(checkpointer=InMemorySaver())
)

config = {"configurable": {"thread_id": "ticket-T-42"}}
pending = workflow.invoke({"ticket": "T-42"}, config=config, version="v2")
assert pending.interrupts[0].value["draft"] == "We are reviewing ticket T-42."
finished = workflow.invoke(Command(resume=True), config=config, version="v2")
assert finished.value["status"] == "approved"
print(finished.value)`,
    result: "The first invocation returns a pending interrupt. After approval, the resumed graph records the approved status without repeating the completed draft node.",
    question: "Would InMemorySaver let an approval survive a server restart?",
    answer: "InMemorySaver keeps checkpoints within one process. Use a durable checkpointer for restart recovery. A checkpointer captures thread state, while a store supports data you want to share or retrieve across threads.",
    sources: [
      { label: "Interrupt and resume behavior", url: "https://docs.langchain.com/oss/python/langgraph/interrupts" },
      { label: "Persistence", url: "https://docs.langchain.com/oss/python/langgraph/persistence" },
    ],
  },
  {
    slug: "langgraph-functional",
    title: "Build a workflow with the Functional API",
    summary: "The Functional API adds LangGraph execution capabilities to Python functions. An entrypoint is the workflow boundary, and tasks identify work that can be checkpointed when a checkpointer is configured. Use ordinary if statements and loops for control flow.",
    example: "Build a deterministic intake workflow that normalizes an incoming support note and sends it to the right queue. This offline example uses an explicit rule for routing.",
    install: "python -m pip install langgraph==1.3.3",
    code: `from langgraph.checkpoint.memory import InMemorySaver
from langgraph.func import entrypoint, task

@task
def normalize(note: str) -> str:
    return " ".join(note.lower().split())

@task
def choose_queue(note: str) -> str:
    return "incident" if "outage" in note else "support"

@entrypoint(checkpointer=InMemorySaver())
def intake(note: str) -> dict:
    clean = normalize(note).result()
    queue = choose_queue(clean).result()
    return {"note": clean, "queue": queue}

config = {"configurable": {"thread_id": "intake-demo"}}
result = intake.invoke("  Checkout OUTAGE  ", config=config)
assert result == {"note": "checkout outage", "queue": "incident"}
print(result)`,
    result: "The workflow returns a normalized note and the incident queue using only Python and LangGraph.",
    question: "When would you use the Functional API instead of StateGraph?",
    answer: "Use it when the logic already reads naturally as a Python function and you want durable task boundaries without describing edges explicitly. Use StateGraph when you want named nodes, shared state reducers, and explicit topology that the team can inspect.",
    sources: [
      { label: "Functional API overview", url: "https://docs.langchain.com/oss/python/langgraph/functional-api" },
      { label: "Graph API overview", url: "https://docs.langchain.com/oss/python/langgraph/graph-api" },
    ],
  },
]
