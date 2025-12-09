# LLM Client Architecture

## Dependency Injection Pattern for AI Integration

This document describes the **LLM Client interface pattern** used throughout BrightRoot and other VideoLink Live services. This architecture enables clean testing, easy provider switching, and consistent AI integration patterns.

---

## Design Goals

✅ **Testability**: Replace real LLM calls with fakes in unit tests  
✅ **Flexibility**: Swap OpenAI for Claude, local models, or custom providers  
✅ **Consistency**: Single interface for all LLM interactions  
✅ **Type Safety**: Full TypeScript types for prompts and responses  

---

## 1. Core Interface

### File: `services/brightroot/src/llm/llm-client.ts`

```typescript
// Core interface for all LLM interactions
export interface LlmChatParams {
  systemPrompt: string;
  userPrompt: string;
}

export interface LlmClient {
  /**
   * Sends a chat request to an LLM and returns the raw string content.
   * The content SHOULD be JSON in your BrightRoot use case.
   */
  chat(params: LlmChatParams): Promise<string>;
}

// NestJS dependency injection token
export const LLM_CLIENT = Symbol('LLM_CLIENT');
```

**Key Design Decisions:**
- Simple interface with single `chat()` method
- Returns raw string (caller handles JSON parsing)
- System + user prompt structure (OpenAI-style)
- Symbol-based DI token for type safety

---

## 2. Production Implementation

### File: `services/brightroot/src/llm/openai-llm-client.ts`

```typescript
import { Injectable, InternalServerErrorException, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LlmClient, LlmChatParams } from './llm-client';

@Injectable()
export class OpenAiLlmClient implements LlmClient {
  private readonly logger = new Logger(OpenAiLlmClient.name);
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.apiKey = this.configService.get<string>('OPENAI_API_KEY', '');
    if (!this.apiKey) {
      this.logger.warn('OPENAI_API_KEY is not set – OpenAiLlmClient will fail.');
    }
  }

  async chat(params: LlmChatParams): Promise<string> {
    if (!this.apiKey) {
      throw new InternalServerErrorException('OPENAI_API_KEY not configured');
    }

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-mini', // or whichever model
        messages: [
          { role: 'system', content: params.systemPrompt },
          { role: 'user', content: params.userPrompt },
        ],
        temperature: 0.2,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      this.logger.error(`OpenAI call failed: ${response.status} - ${text}`);
      throw new InternalServerErrorException('LLM call failed');
    }

    const json = await response.json();
    const content = json.choices?.[0]?.message?.content;
    if (!content) {
      this.logger.error('Unexpected OpenAI response shape', json);
      throw new InternalServerErrorException('Invalid LLM response shape');
    }

    return content;
  }
}
```

**Features:**
- Validates API key at startup (warns if missing)
- Robust error handling for network and API failures
- Structured logging for debugging
- Uses latest OpenAI chat completion API
- Configurable temperature and model

---

## 3. Module Registration

### File: `services/brightroot/src/brightroot.module.ts`

```typescript
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { BrightrootService } from './brightroot.service';
import { BrightrootController } from './brightroot.controller';
import { LLM_CLIENT } from './llm/llm-client';
import { OpenAiLlmClient } from './llm/openai-llm-client';

@Module({
  imports: [ConfigModule.forRoot()],
  controllers: [BrightrootController],
  providers: [
    BrightrootService,
    OpenAiLlmClient,
    {
      provide: LLM_CLIENT,
      useExisting: OpenAiLlmClient,
    },
  ],
})
export class BrightrootModule {}
```

**How it works:**
- `OpenAiLlmClient` is registered as a regular provider
- `LLM_CLIENT` token points to the same singleton instance
- Services inject via `@Inject(LLM_CLIENT)` for loose coupling

---

## 4. Service Integration

### Updated BrightrootService

```typescript
import { Injectable, InternalServerErrorException, Logger, Inject } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { LlmClient, LLM_CLIENT } from './llm/llm-client';
import type { BrightrootResponse } from './types/experience-plan';

@Injectable()
export class BrightrootService {
  private readonly logger = new Logger(BrightrootService.name);

  constructor(
    private readonly configService: ConfigService,
    @Inject(LLM_CLIENT) private readonly llmClient: LlmClient,
  ) {}

  async generatePlanFromWayfinder(
    inputText: string,
    contextSnapshot: any,
  ): Promise<BrightrootResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildWayfinderUserPrompt(inputText, contextSnapshot);

    const raw = await this.llmClient.chat({ systemPrompt, userPrompt });

    const parsed = this.safeParseJson<BrightrootResponse>(raw);
    if (!parsed) {
      this.logger.error('Failed to parse LLM JSON response, raw:', raw);
      throw new InternalServerErrorException('Invalid LLM JSON response');
    }

    if (!parsed.experiencePlan || !parsed.experiencePlan.sections) {
      this.logger.error('LLM response missing experiencePlan.sections');
      throw new InternalServerErrorException('LLM response incomplete');
    }

    return parsed;
  }

  async generateHomePlan(contextSnapshot: any): Promise<BrightrootResponse> {
    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildHomeUserPrompt(contextSnapshot);

    const raw = await this.llmClient.chat({ systemPrompt, userPrompt });

    const parsed = this.safeParseJson<BrightrootResponse>(raw);
    if (!parsed) {
      this.logger.error('Failed to parse LLM JSON response for home layout, raw:', raw);
      throw new InternalServerErrorException('Invalid LLM JSON response (home)');
    }

    if (!parsed.experiencePlan || !parsed.experiencePlan.sections) {
      this.logger.error('LLM home response missing experiencePlan.sections');
      throw new InternalServerErrorException('LLM home response incomplete');
    }

    if (!parsed.intent || !parsed.intent.type) {
      parsed.intent = { type: 'discover_content' };
    }

    return parsed;
  }

  // ... keep buildSystemPrompt, buildWayfinderUserPrompt, buildHomeUserPrompt, safeParseJson ...
}
```

**Benefits:**
- Service depends on interface, not implementation
- Easy to swap providers without changing service code
- Testable via dependency injection
- Clear separation of concerns

---

## 5. Testing Implementation

### File: `services/brightroot/test/fakes/fake-llm-client.ts`

```typescript
import { LlmClient, LlmChatParams } from '../../src/llm/llm-client';

export type LlmMatcher = (params: LlmChatParams) => boolean;
export type LlmHandler = (params: LlmChatParams) => string | Promise<string>;

interface HandlerEntry {
  match: LlmMatcher;
  handle: LlmHandler;
}

/**
 * Small in-memory fake LLM client:
 * - records all calls
 * - lets you register handlers based on prompt content
 * - has a default response if nothing matches
 */
export class FakeLlmClient implements LlmClient {
  public calls: LlmChatParams[] = [];
  private handlers: HandlerEntry[] = [];
  private defaultResponse = '{}';

  setDefaultResponse(response: object | string) {
    this.defaultResponse =
      typeof response === 'string' ? response : JSON.stringify(response);
  }

  /**
   * Add a handler that triggers when `match(params)` is true.
   */
  addHandler(match: LlmMatcher, handle: LlmHandler) {
    this.handlers.push({ match, handle });
  }

  /**
   * Convenience: respond when userPrompt contains a substring.
   */
  respondWhenUserPromptIncludes(substring: string, response: object | string) {
    const resp =
      typeof response === 'string' ? response : JSON.stringify(response);

    this.addHandler(
      ({ userPrompt }) => userPrompt.includes(substring),
      () => resp,
    );
  }

  /**
   * Core chat method used by BrightrootService.
   */
  async chat(params: LlmChatParams): Promise<string> {
    this.calls.push(params);

    for (const { match, handle } of this.handlers) {
      if (match(params)) {
        return await Promise.resolve(handle(params));
      }
    }

    return this.defaultResponse;
  }
}
```

**Testing Features:**
- Records all LLM calls for inspection
- Scriptable responses based on prompt matching
- Default fallback response
- Reusable across all test suites
- No external dependencies or API calls

---

## 6. Future Provider Implementations

### Claude (Anthropic)

```typescript
export class ClaudeLlmClient implements LlmClient {
  async chat(params: LlmChatParams): Promise<string> {
    // Call Anthropic API
    // Transform system+user prompts to Claude format
  }
}
```

### Local Model (Ollama)

```typescript
export class OllamaLlmClient implements LlmClient {
  async chat(params: LlmChatParams): Promise<string> {
    // Call local Ollama instance
    // No API key needed
  }
}
```

### Provider Selection

```typescript
@Module({
  providers: [
    OpenAiLlmClient,
    ClaudeLlmClient,
    OllamaLlmClient,
    {
      provide: LLM_CLIENT,
      useFactory: (config: ConfigService, ...clients) => {
        const provider = config.get('LLM_PROVIDER', 'openai');
        switch (provider) {
          case 'claude': return clients[1];
          case 'ollama': return clients[2];
          default: return clients[0];
        }
      },
      inject: [ConfigService, OpenAiLlmClient, ClaudeLlmClient, OllamaLlmClient],
    },
  ],
})
```

---

## 7. Best Practices

### ✅ DO

- Always inject via `LLM_CLIENT` token, not concrete class
- Handle JSON parsing at the service layer
- Log raw LLM responses for debugging
- Use fake client in all unit tests
- Set reasonable timeouts for production calls

### ❌ DON'T

- Don't spy on private methods in tests
- Don't hard-code model names in client (use config)
- Don't let LLM exceptions crash the app
- Don't skip input/output validation
- Don't forget to mock in integration tests

---

## Related Documentation

- [BrightRoot Testing Strategy](./BrightRoot%20Testing%20Strategy.md)
- [BrightRoot System Prompts](./BrightRoot%20System%20Prompts.md)
- [API Configuration Guide](../⚙️%20Engineering%20Hub/API%20Configuration.md)
