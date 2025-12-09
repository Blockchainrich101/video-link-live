# 🧠 BrightRoot AI System

## Overview

BrightRoot is the AI orchestration engine that powers VideoLink Live's adaptive experiences.

**Core Capability:** Transforms user intent into personalized interfaces in real-time.

---

## How BrightRoot Works

### 1. Intent Understanding
**Input:** User text, context data
**Process:** LLM analyzes input + context
**Output:** Structured intent with confidence score

### 2. Experience Generation
**Input:** Intent + user context
**Process:** LLM selects sections, layout, data sources
**Output:** ExperiencePlan JSON

### 3. Schema Enforcement
**Input:** Raw LLM output
**Process:** JSON validation + correction
**Output:** Valid ExperiencePlan

### 4. Section Selection
**Input:** User type, intent, context
**Process:** AI chooses 3-7 relevant sections
**Output:** Prioritized section list

### 5. Personalization
**Input:** User history, preferences
**Process:** Content filtering + ranking
**Output:** Customized data for each section

---

## Architecture

```
User Input
    ↓
[🎯 Wayfinder / Home Request]
    ↓
[API Gateway]
    ↓
[Context Service] → Gathers user context
    ↓
[BrightRoot Service]
    ├─ Prompt Builder
    ├─ LLM Integration (GPT-5/Claude)
    ├─ JSON Extractor
    ├─ Schema Validator
    └─ Error Handler
    ↓
[ExperiencePlan JSON]
    ↓
[Content Service] → Fetches data for sections
    ↓
[Frontend] → Renders personalized UI
    ↓
User sees adaptive experience
```

---

## Key Components

### Prompt Builder
**Purpose:** Constructs AI prompts from intent + context

**Inputs:**
- Intent category
- User input
- Context snapshot
- Section registry

**Output:** Optimized LLM prompt

### LLM Integration
**Purpose:** Communicates with AI models

**Supported Models:**
- GPT-5 (primary)
- Claude Sonnet (fallback)
- Gemini (future)

**Features:**
- Streaming responses
- Retry logic
- Token optimization
- Cost tracking

### JSON Extractor
**Purpose:** Extracts valid JSON from LLM output

**Handles:**
- Markdown code blocks
- Extra text before/after JSON
- Incomplete responses
- Malformed JSON

### Schema Validator
**Purpose:** Ensures ExperiencePlans meet spec

**Checks:**
- Required fields
- Data types
- Enum values
- Logical consistency
- Security (no injection)

### Error Handler
**Purpose:** Gracefully handles failures

**Strategies:**
- Retry with modified prompt
- Fallback to simpler model
- Return default experience
- Log for analysis

---

## Performance Requirements

### Latency
- **Target:** < 2 seconds end-to-end
- **P50:** < 1.5 seconds
- **P95:** < 3 seconds
- **P99:** < 5 seconds

### Accuracy
- **Intent Classification:** > 95%
- **JSON Validity:** > 99%
- **User Satisfaction:** > 90%

### Reliability
- **Uptime:** 99.9%
- **Fallback Rate:** < 1%
- **Error Rate:** < 0.5%

---

## Monitoring & Metrics

### Real-time Metrics
- Requests per minute
- Average latency
- Error rate
- LLM token usage
- Fallback trigger rate

### Quality Metrics
- Intent accuracy
- User engagement post-experience
- Section relevance scores
- User feedback

### Cost Metrics
- LLM API costs
- Cost per request
- Cost per active user
- Budget utilization

---

## Admin Dashboard

See [[📄 Admin Dashboard]] subpage for:
- Real-time monitoring
- Prompt management
- A/B testing tools
- Error analysis
- Performance tuning

---

*BrightRoot is the heart of VideoLink Live's adaptive platform.*