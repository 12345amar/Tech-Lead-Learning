# Day 08 — Generative AI & LLM Fundamentals

## Learning goals
- Explain AI, ML, Deep Learning, Generative AI and LLMs.
- Understand tokens, context windows, training, inference, embeddings and hallucinations.
- Describe a secure, high-level LLM application architecture.

## 1. AI landscape

| Term | Meaning | Example |
|---|---|---|
| Artificial Intelligence (AI) | Broad field of building systems that perform tasks associated with human intelligence. | Speech recognition |
| Machine Learning (ML) | A part of AI where systems learn patterns from data. | Fraud detection |
| Deep Learning | ML using neural networks with many layers. | Image recognition |
| Generative AI | Models that generate new content such as text, images, audio or code. | Text generation |
| Large Language Model (LLM) | A large deep-learning model trained to understand and generate language. | Chat assistants |

**Remember:** AI is the broad field; ML is a part of AI; deep learning is a part of ML. Modern LLMs are deep-learning models used for language generation and understanding.

## 2. Core LLM concepts

### Token
A token is a unit of text processed by an LLM. It may be a whole word, part of a word, punctuation or another symbol. Token counts are not the same as word counts.

- Input tokens: instructions, user prompt and supplied context.
- Output tokens: generated response.
- Token usage commonly affects API cost and processing limits.

**Interview answer:** A token is the basic text unit an LLM processes. It can be a word, word fragment or symbol; model usage is commonly measured in input and output tokens.

### Context window
The context window is the maximum number of tokens a model can process in one request. Depending on the model/API, this includes input instructions, conversation history, supplied documents and room for generated output.

**Engineering impact:** Large prompts can increase cost and latency. Keep relevant history, summarize older turns when appropriate, and retrieve only useful documents.

**Interview answer:** The context window is the model's token capacity for the current interaction, including supplied input and generated output capacity.

### Training vs. inference

| Training | Inference |
|---|---|
| The model learns patterns from training data by adjusting parameters. | A trained model processes new input and generates output. |
| Model development stage. | Application runtime stage. |

**Interview answer:** Training teaches the model from data; inference uses the trained model to produce a prediction or response for new input.

### Embeddings
An embedding is a numerical vector representation of information, such as text. Embeddings place semantically related content near each other in a vector space, allowing similarity search by meaning rather than exact keyword matching.

**Used in:** semantic search, recommendations, document retrieval and Retrieval-Augmented Generation (RAG).

**Interview answer:** Embeddings turn content into vectors that capture useful semantic relationships, enabling similarity search and retrieval.

### Hallucination
A hallucination is an output that is false, fabricated or unsupported, even when it sounds confident.

**Ways to reduce risk:**
1. Retrieve evidence from trusted sources (for example, with RAG).
2. Give clear instructions and provide relevant context.
3. Require the model to say when evidence is missing.
4. Validate output format and business rules.
5. Use human approval for high-impact actions.

**Important:** RAG can reduce unsupported answers, but it does not guarantee correctness. Retrieved sources and generated answers still need evaluation.

## 3. High-level LLM application architecture

```text
React / Web or Mobile UI
          |
          v
Node.js + TypeScript API
          |
          +--> Authentication / Authorization
          |
          +--> Input validation / rate limiting
          |
          v
     Prompt builder
          |
          v
      LLM provider API
          |
          v
    Generated response
          |
          v
Output validation + business rules
          |
          v
       UI response
```

**Responsibilities**
- Frontend: collect user input and render the response.
- Backend: protect credentials, authenticate users, enforce limits and orchestrate model calls.
- Prompt builder: combine system instructions with the user's request and approved context.
- LLM provider: perform inference and return generated content.
- Validation layer: check schema, permissions and business rules before using or displaying output.

**Tech Lead security rules**
- Never put provider API keys in browser/mobile client code. Keep secrets on the server.
- Treat user input and retrieved documents as untrusted data.
- Enforce authorization in the backend; a model response must not grant access.
- Add rate limits, timeouts, usage budgets, safe logging and monitoring.
- Do not send personal, customer or confidential data to a model unless the use is approved and protected.

## 4. Optional TypeScript example — validate an AI response

LLM output is untrusted text. If the application expects JSON, parse it and validate its shape before using it. This small example uses a basic runtime check; production applications should use a schema validator for nested or complex data.

```ts
type SupportReply = {
  answer: string;
  needsHuman: boolean;
};

function parseSupportReply(raw: string): SupportReply {
  const value: unknown = JSON.parse(raw);

  if (
    typeof value !== "object" ||
    value === null ||
    !("answer" in value) ||
    !("needsHuman" in value) ||
    typeof value.answer !== "string" ||
    typeof value.needsHuman !== "boolean"
  ) {
    throw new Error("Invalid AI response format");
  }

  return {
    answer: value.answer,
    needsHuman: value.needsHuman,
  };
}
```

**Key point:** TypeScript types do not validate external JSON at runtime. Validate model output at the system boundary.

## 5. Interview quick revision

**Q: What is the difference between an LLM and Generative AI?**
A: Generative AI is the broader category of models that create content. An LLM is a type of generative model focused on language.

**Q: Why do tokens matter?**
A: Token counts affect context capacity and commonly influence API usage cost and latency.

**Q: What happens when the context window is exceeded?**
A: The request may be rejected or the application/provider may need to truncate or otherwise manage the context. The exact behavior depends on the API.

**Q: Are embeddings the same as LLM output?**
A: No. Embeddings are vectors used to represent meaning; a generative LLM produces content such as text.

**Q: Does RAG eliminate hallucinations?**
A: No. RAG provides relevant evidence and can reduce unsupported answers, but retrieval quality and model generation can still be wrong.

**Q: Where should an LLM API key live?**
A: On a trusted server-side component, never in frontend code.

## 6. One-minute memory sheet

| Concept | Remember |
|---|---|
| Token | Small text unit processed by a model |
| Context window | Maximum tokens for an interaction |
| Training | Learning patterns from data |
| Inference | Using a trained model to generate output |
| Embedding | Numerical vector representing meaning |
| Hallucination | Confident but false or unsupported output |
| RAG | Retrieve relevant external information and provide it as context |

## 7. Self-check

1. Why is a token not always equal to one word?
2. What information can consume the context window?
3. Explain training vs. inference in one sentence each.
4. How do embeddings help semantic search?
5. Why does RAG not guarantee a correct answer?
6. Why must the backend validate model output and protect API keys?

## Day 08 completion criteria
- [ ] Explain the AI/ML/Deep Learning/Generative AI/LLM relationship.
- [ ] Define token, context window, training, inference, embedding and hallucination.
- [ ] Draw and explain a secure LLM application flow.
- [ ] Explain why model output must be treated as untrusted input.

**Next:** Day 09 — How LLMs work internally: neural networks, Transformer architecture, attention and next-token prediction.

---
*Learning note: concise interview revision material. Provider-specific limits, APIs and model behavior vary by model and version.*