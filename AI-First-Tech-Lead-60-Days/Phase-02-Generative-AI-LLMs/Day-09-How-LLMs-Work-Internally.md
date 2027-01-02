# Day 09 — How LLMs Work Internally

## Learning goals
- Explain neural networks and Transformer architecture.
- Understand self-attention and Query, Key, Value (Q, K, V).
- Explain next-token prediction and temperature.

## 1. Neural networks
A neural network is a computational model inspired by the human brain. It contains connected units called neurons, organised into layers that learn patterns from data.

| Layer | Responsibility |
|---|---|
| Input layer | Receives input features. |
| Hidden layers | Learn patterns and relationships. |
| Output layer | Produces a prediction or result. |

**Deep learning** uses neural networks with multiple layers to learn complex patterns. Modern LLMs are built using deep-learning architectures.

**Interview answer:** A neural network is a computational model made of interconnected neurons organised into layers. These layers learn patterns from data and use them to produce outputs.

## 2. Transformer architecture
A Transformer is a deep-learning architecture built around attention mechanisms. It models relationships between tokens and supports parallel processing of sequence positions during training.

**Why it matters:** Transformers are a key foundation of modern LLMs because they can learn long-range relationships between tokens effectively and scale to large datasets and models.

### High-level flow
1. **Tokenization:** Convert input text into tokens.
2. **Embeddings:** Convert tokens into numerical vectors.
3. **Positional information:** Represent token order/position.
4. **Transformer layers:** Process token representations using attention and feed-forward networks.
5. **Output layer:** Produce scores for possible next tokens.

**Important distinction:** GPT-style models are typically decoder-only Transformers. The original Transformer design included encoder and decoder stacks; not every LLM uses both.

**Interview answer:** A Transformer is an attention-based neural network architecture. It uses self-attention and feed-forward layers to process token representations and capture relationships within a sequence. It is a foundation of many modern LLMs.

## 3. Attention and self-attention
Attention helps a model decide which tokens are relevant when building the representation of a particular token. Self-attention allows tokens in the same input sequence to attend to one another.

Example: In “The developer opened the laptop because **he** needed to debug the code”, attention can help the model learn the relationship between “he” and “developer”.

### Query, Key and Value (Q, K, V)

| Part | Simple meaning |
|---|---|
| Query (Q) | What information is this token looking for? |
| Key (K) | What information does each token offer for matching? |
| Value (V) | What content is passed forward if a token is relevant? |

**Memory aid:** Query searches, Key matches, Value supplies information.

Attention compares queries with keys, converts the scores into weights, then uses those weights to combine values.

\[Attention(Q,K,V)=softmax\left(\frac{QK^T}{\sqrt{d_k}}\right)V\]

You do not need to derive the formula for a high-level interview. Understand the flow: compare → score → weight → combine.

### Multi-head attention
Multi-head attention runs several attention operations in parallel. Different heads can learn different relationships or patterns in the same sequence.

**Interview answer:** Attention identifies relevant relationships between tokens. Q, K and V are used to calculate attention weights and combine relevant information. Multi-head attention lets the model learn different relationships in parallel.

## 4. Next-token prediction
An autoregressive language model predicts the next token based on the tokens already in the sequence. It assigns scores/probabilities to candidate tokens, selects one using a decoding strategy, appends it and repeats.

Example:

```text
Prompt: React is a JavaScript
Possible next tokens (illustrative):
- library: 72%
- framework: 20%
- language: 8%
```

These probabilities are only an example. The model may select the highest-scoring token (greedy decoding) or sample according to a strategy. It then predicts again using the expanded sequence.

**Memory aid:** Predict → Select → Append → Repeat.

**Interview answer:** Next-token prediction is how an autoregressive LLM generates text. It estimates likely next tokens from the existing sequence, selects a token using a decoding strategy and repeats until a stop condition is reached.

## 5. Temperature
Temperature changes the sharpness of the probability distribution used during token sampling. It influences randomness/variation, not the number of input or output tokens.

| Temperature | Typical effect |
|---|---|
| Lower | More predictable and consistent choices. |
| Higher | More varied and less predictable choices. |

**Important corrections:**
- Temperature does not set response length.
- Output length is controlled separately, for example by an output-token limit and stop conditions.
- Higher temperature does not guarantee better or more relevant information.
- Exact behaviour and supported ranges depend on the model/provider.

**Practical choice:** Start with lower temperature for predictable support responses and structured tasks; consider higher temperature for creative generation. Always evaluate outputs.

**Interview answer:** Temperature controls randomness during token sampling. Lower values generally make output more predictable, while higher values generally increase variation. It does not control the output token limit.

## 6. Simplified generation pseudocode

```ts
// Conceptual only — not a complete LLM implementation.
let sequence = tokenize(userPrompt);

while (!stopCondition(sequence)) {
  const scores = model.predictNextToken(sequence);
  const probabilities = applyTemperature(scores, temperature);
  const nextToken = decode(probabilities);
  sequence.push(nextToken);
}

return detokenize(sequence);
```

An actual LLM also performs embedding, positional processing and many Transformer-layer computations. The pseudocode shows only the autoregressive generation loop.

## 7. Architecture diagram

![High-level LLM processing flow](images/day-09-transformer-llm-flow.svg)

## 8. Interview quick revision

**Q: What is a neural network?**
A: A computational model of connected neurons arranged in layers that learn patterns from data.

**Q: Why are Transformers important?**
A: Their attention-based design models relationships between tokens and supports parallel sequence processing during training.

**Q: What does attention do?**
A: It weights relevant information from tokens when building contextual representations.

**Q: What are Q, K and V?**
A: Query represents what is being sought, Key is used to match, and Value contains the information to combine.

**Q: What is next-token prediction?**
A: Predicting and selecting the next token from the existing sequence, then repeating the process.

**Q: What does temperature control?**
A: The randomness of token sampling, not response length.

## 9. Tech Lead takeaways
- LLM generation is probabilistic; fluent output is not proof of correctness.
- Token-by-token generation affects response latency.
- Context size, output limits and model choice affect cost and performance.
- Temperature is a generation setting, not a correctness guarantee.
- Validate AI output and enforce business rules in the application backend.

## 10. Self-check
1. What are the three main layers in a basic neural network?
2. Why does a Transformer use positional information?
3. Explain Query, Key and Value using the search analogy.
4. What is the difference between self-attention and multi-head attention?
5. Explain the next-token generation loop.
6. Why does higher temperature not mean more tokens?

## Day 09 completion checklist
- [ ] Explain neural networks and their layers.
- [ ] Describe the high-level Transformer flow.
- [ ] Explain attention and Q, K, V.
- [ ] Explain next-token prediction.
- [ ] Explain temperature without confusing it with token length.

**Next:** Day 10 — Prompt Engineering and Effective Prompt Design.

---
*Concise interview revision notes. Model architecture and generation settings vary by provider and model.*