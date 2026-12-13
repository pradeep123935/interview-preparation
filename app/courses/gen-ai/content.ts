import type { Lesson } from "./lesson"
import { pydanticLessons } from "./pydantic-lessons"
import { langChainLessons } from "./langchain-lessons"
import { langGraphLessons } from "./langgraph-lessons"
import { ragLessons } from "./rag-lessons"
import { guardrailLessons } from "./guardrail-lessons"

const guides = "https://developers.openai.com/api/docs/guides/"

const foundations: Lesson[] = [
  {
    slug: "llm-fundamentals",
    title: "How LLMs generate text",
    summary: "An autoregressive language model predicts one token at a time from the input and the tokens it has generated so far. A context window limits the information it can use in a request. Count tokens using the selected model's tokenizer because token boundaries vary.",
    example: "When you build a document summarizer, reserve enough room for the summary when choosing how much source text to send. Long documents may need to be split into sections and summarized in stages before you synthesize a final answer.",
    question: "Why can an LLM confidently state something false?",
    answer: "Plausible continuation is different from verifying a claim. Supply relevant evidence, ask it to identify unsupported answers, and use task-specific evaluations to measure factual accuracy.",
    sources: [{ label: "Text generation and context", url: guides + "text" }],
  },
  {
    slug: "prompting-and-output",
    title: "Prompting and output contracts",
    summary: "Specify the task, constraints, the input to use, and what to return. Short examples help when the expected label or format is ambiguous. Prefer provider-supported schema constraints for output that software consumes.",
    example: "For a support classifier, define what counts as billing, technical, or unknown. Give one borderline example and route unknown cases for review instead of forcing the classifier to choose a supported category without evidence.",
    question: "How do you tell whether a prompt change improved the system?",
    answer: "Compare both versions on the same representative examples, including ambiguous and adversarial inputs. Measure the behavior you care about, such as classification accuracy and how often the system correctly asks for review.",
    sources: [
      { label: "Prompt engineering in text generation", url: guides + "text" },
      { label: "Structured Outputs", url: guides + "structured-outputs" },
    ],
  },
  {
    slug: "retrieval-augmented-generation",
    title: "Embeddings and retrieval-augmented generation",
    summary: "Embeddings represent content as vectors that can be searched for semantic similarity. Retrieval-augmented generation first finds relevant chunks, then supplies them to the model as evidence. Metadata filters and keyword search help with exact terms that semantic retrieval may miss.",
    example: "For a policy assistant, index sections with their document ID and effective date. Filter to the applicable policy version and pass the top candidate sections to the model. If the answer is wrong, inspect whether the correct section was retrieved before tuning the prompt.",
    question: "When would you choose retrieval over fine-tuning?",
    answer: "Use retrieval when answers depend on versioned or changing facts and you need to cite evidence. Consider fine-tuning when you have quality examples that demonstrate a recurring behavior a prompt alone cannot achieve reliably. The techniques can be combined.",
    sources: [{ label: "Retrieval and semantic search", url: guides + "retrieval" }],
  },
]

const production: Lesson[] = [
  {
    slug: "tool-calling",
    title: "Tool calling and execution",
    summary: "A tool definition tells the model which action it can request and what arguments the application expects. The model emits a request. Application code validates the arguments, checks permissions, executes the tool, and returns the result.",
    example: "A support assistant proposes a ticket lookup. The application takes the user identity from its session, checks access to the requested ticket, and returns only the fields the model needs. The tool schema carries the ticket ID and leaves user identity to the application.",
    question: "How do you make a tool call safe to retry?",
    answer: "For a state-changing action, use an idempotency key and store the result so retries cannot repeat the effect. Enforce authorization at execution time and use timeouts and bounded retries for transient failures.",
    sources: [{ label: "Function calling lifecycle", url: guides + "function-calling" }],
  },
  {
    slug: "evaluation",
    title: "Evaluating GenAI applications",
    summary: "Use a versioned set of realistic examples and decide what counts as success before comparing changes. Track output validity, task quality, latency, and cost independently so improvements in one dimension do not hide regressions in another.",
    example: "For a policy assistant, include questions with clear answers, queries for obsolete policies, and questions the available material cannot answer. Measure whether the right source is retrieved, whether the answer is supported, and whether the assistant appropriately abstains.",
    question: "Is a high JSON validation pass rate enough to ship?",
    answer: "A valid payload can contain an unsupported conclusion. Evaluate well-formedness, citation support, and task outcomes separately, then review representative failures to find which layer needs work.",
    sources: [{ label: "Evaluation best practices", url: guides + "evaluation-best-practices" }],
  },
]

export const genAiModules: { title: string; description: string; lessons: Lesson[] }[] = [
  {
    title: "Generative AI foundations",
    description: "Models, prompts, and retrieval.",
    lessons: foundations,
  },
  {
    title: "Pydantic v2",
    description: "Validate Python inputs, tool arguments, and structured model responses.",
    lessons: pydanticLessons,
  },
  {
    title: "LangChain",
    description: "Build tool-calling agents, work with messages, and configure middleware and structured output.",
    lessons: langChainLessons,
  },
  {
    title: "LangGraph",
    description: "Build agent loops and workflows with explicit state, routing, checkpoints, and human approval.",
    lessons: langGraphLessons,
  },
  {
    title: "Retrieval-augmented generation",
    description: "Build two-step RAG, an agent with a retrieval tool, and a graph with an evidence check.",
    lessons: ragLessons,
  },
  {
    title: "Guardrails",
    description: "Validate model inputs and outputs, redact sensitive data, and gate tool execution.",
    lessons: guardrailLessons,
  },
  {
    title: "Production interview topics",
    description: "Tool execution, failure handling, and evaluation.",
    lessons: production,
  },
]

export const genAiLessons = genAiModules.flatMap(module => module.lessons)

export function genAiLessonPath(slug: string) {
  return `/courses/gen-ai/${slug}/`
}

export const genAiLessonIds = genAiLessons.map(({ slug }) => genAiLessonPath(slug))
