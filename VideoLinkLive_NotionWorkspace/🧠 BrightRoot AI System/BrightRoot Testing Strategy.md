# BrightRoot Testing Strategy

## Comprehensive Jest Unit Tests for AI-Powered Experience Engine

This document outlines the testing approach for BrightRoot, VideoLink Live's AI engine that generates personalized user experiences. It includes test patterns, best practices, and complete examples.

---

## Testing Philosophy

### Core Principles

1. **Fake External Dependencies**: Never call real LLM APIs in unit tests
2. **Test Business Logic**: Focus on prompt construction, JSON parsing, validation
3. **Fast & Reliable**: Tests should run in milliseconds, not seconds
4. **Comprehensive Coverage**: Test happy paths, edge cases, and error conditions

### What We Test

✅ **Prompt Construction**: System and user prompts contain expected context  
✅ **JSON Parsing**: Handles plain JSON and markdown-fenced JSON  
✅ **Error Handling**: Gracefully handles malformed LLM responses  
✅ **Business Rules**: Defaults, validations, and data transformations  
✅ **Context Integration**: User profiles, preferences, and stats flow correctly  

### What We DON'T Test in Unit Tests

❌ Real OpenAI API calls (use integration tests)  
❌ Database queries (mock the repository layer)  
❌ HTTP requests (use fake controllers)  
❌ Frontend rendering (use React Testing Library)  

---

## Test File Structure

### File: `services/brightroot/src/brightroot.service.spec.ts`

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import { BrightrootService } from './brightroot.service';
import type { BrightrootResponse } from './types/experience-plan';
import type { ContextSnapshot } from '../../context-profile/src/types/context.types';

describe('BrightrootService', () => {
  let service: BrightrootService;

  // Reusable fake context for all tests
  const fakeContext: ContextSnapshot = {
    user: {
      id: 'user_123',
      username: 'user_123',
      displayName: 'Demo User 123',
      role: 'hybrid',
      createdAt: '2025-01-01T00:00:00Z',
      country: 'US',
      city: 'Madison',
      language: 'en',
    },
    preferences: {
      userId: 'user_123',
      topics: ['student loans', 'housing', 'credit'],
      languages: ['en'],
      contentLengthPreference: 'mixed',
      interactionStyle: 'both',
      notificationsEnabled: true,
    },
    stats: {
      userId: 'user_123',
      totalWatchMinutes: 10400,
      totalLiveMinutes: 1800,
      totalVideosWatched: 620,
      totalRoomsJoined: 160,
      totalRoomsHosted: 24,
      recentWatchMinutes: 800,
      recentLiveMinutes: 300,
      recentVideosWatched: 54,
      recentRoomsJoined: 12,
      recentRoomsHosted: 3,
    },
    profileType: 'creator',
    isViewerHeavy: false,
    isCreatorHeavy: true,
    localTime: '2025-12-08T18:30:00.000Z',
    timezone: 'America/Chicago',
  };

  beforeAll(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrightrootService,
        {
          provide: ConfigService,
          useValue: {
            get: (key: string, defaultValue?: any) => {
              if (key === 'OPENAI_API_KEY') return 'test-openai-key';
              return defaultValue;
            },
          },
        },
      ],
    }).compile();

    service = module.get<BrightrootService>(BrightrootService);
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  // Tests go here...
});
```

---

## Test Cases

### 1. Wayfinder Prompt Construction

**What it tests:** Verify that `generatePlanFromWayfinder` builds correct prompts and parses JSON.

```typescript
it('generatePlanFromWayfinder builds correct prompts and parses plain JSON', async () => {
  const inputText = 'Find live rooms near me about housing and credit';

  const fakeResponse: BrightrootResponse = {
    intent: {
      type: 'find_rooms',
      topic: 'housing and credit',
      filters: { location: 'Madison' },
    },
    experiencePlan: {
      layoutType: 'wayfinder_result',
      sections: [
        {
          id: 'hero_nearby_housing_credit',
          type: 'live_room_highlight',
          title: 'Live rooms near Madison about housing and credit',
          subtitle: 'Join a debate or Q&A on housing and credit right now.',
          cta: {
            label: 'Start your own live room',
            action: {
              type: 'start_live',
              topic: 'Housing & Credit Q&A',
              mode: 'debate',
            },
          },
          dataSource: {
            type: 'rooms_nearby',
            limit: 1,
            params: {
              topic: 'housing,credit',
              radiusKm: 25,
            },
          },
        },
      ],
    },
  };

  // Spy on the private callLlm method
  const callLlmSpy = jest
    .spyOn(service as any, 'callLlm')
    .mockResolvedValue(JSON.stringify(fakeResponse));

  const result = await service.generatePlanFromWayfinder(inputText, fakeContext);

  // Ensure callLlm was called once with system+user prompts
  expect(callLlmSpy).toHaveBeenCalledTimes(1);
  const [systemPrompt, userPrompt] = callLlmSpy.mock.calls[0];

  // Check that prompts include expected content
  expect(systemPrompt).toContain('BrightRoot');
  expect(systemPrompt).toContain('EXPERIENCE PLAN');
  expect(userPrompt).toContain(inputText);
  expect(userPrompt).toContain('"user_123"'); // context JSON embedded

  // Check that parsed response matches fakeResponse
  expect(result.intent.type).toBe('find_rooms');
  expect(result.experiencePlan.layoutType).toBe('wayfinder_result');
  expect(result.experiencePlan.sections[0].id).toBe('hero_nearby_housing_credit');
});
```

**What it proves:**
- Input text flows into user prompt
- Context snapshot is serialized and included
- System prompt contains BrightRoot schema documentation
- Service correctly parses and returns typed response

---

### 2. Fenced JSON Parsing

**What it tests:** Verify that markdown code fences don't break JSON parsing.

```typescript
it('generatePlanFromWayfinder correctly parses JSON wrapped in ```json fences', async () => {
  const inputText = 'Just test fenced JSON';

  const fakeResponse: BrightrootResponse = {
    intent: {
      type: 'discover_content',
    },
    experiencePlan: {
      layoutType: 'wayfinder_result',
      sections: [],
    },
  };

  const fenced = [
    '```json',
    JSON.stringify(fakeResponse, null, 2),
    '```',
  ].join('\n');

  const callLlmSpy = jest
    .spyOn(service as any, 'callLlm')
    .mockResolvedValue(fenced);

  const result = await service.generatePlanFromWayfinder(inputText, fakeContext);

  // Still parsed correctly despite fences
  expect(result.intent.type).toBe('discover_content');
  expect(result.experiencePlan.layoutType).toBe('wayfinder_result');
  expect(callLlmSpy).toHaveBeenCalledTimes(1);
});
```

**What it proves:**
- `safeParseJson` utility strips markdown fences
- LLMs that return code blocks don't break the system
- Robust parsing handles real-world LLM response variations

---

### 3. Home Layout Generation

**What it tests:** Verify home-specific prompt and default intent enforcement.

```typescript
it('generateHomePlan uses home prompt and enforces default intent', async () => {
  const fakeHomeResponse: BrightrootResponse = {
    intent: {
      // Intentionally leave type empty to test defaulting
      type: '' as any,
    },
    experiencePlan: {
      layoutType: 'home',
      sections: [
        {
          id: 'for_you_clips',
          type: 'video_feed',
          title: 'Short clips for you',
          dataSource: {
            type: 'personalized_clips',
            limit: 10,
          },
        },
      ],
    },
  };

  const callLlmSpy = jest
    .spyOn(service as any, 'callLlm')
    .mockImplementation(async (systemPrompt: string, userPrompt: string) => {
      // home prompt should talk about "home layout"
      expect(userPrompt).toContain('Generate an experiencePlan for a "home" layout');
      // context JSON should appear
      expect(userPrompt).toContain('"user_123"');
      return JSON.stringify(fakeHomeResponse);
    });

  const result = await service.generateHomePlan(fakeContext);

  // Default intent should be enforced as 'discover_content'
  expect(result.intent.type).toBe('discover_content');
  expect(result.experiencePlan.layoutType).toBe('home');
  expect(result.experiencePlan.sections[0].id).toBe('for_you_clips');

  expect(callLlmSpy).toHaveBeenCalledTimes(1);
});
```

**What it proves:**
- `generateHomePlan` uses different prompt template
- Business rule: missing intent.type defaults to 'discover_content'
- Context snapshot is passed correctly
- Home-specific validation logic works

---

## Advanced Testing Patterns

### Using FakeLlmClient Instead of Spies

**Better approach:** Use dependency injection with `FakeLlmClient` (see [LLM Client Architecture](./LLM%20Client%20Architecture.md)).

```typescript
import { LLM_CLIENT } from './llm/llm-client';
import { FakeLlmClient } from '../test/fakes/fake-llm-client';

describe('BrightrootService with FakeLlmClient', () => {
  let service: BrightrootService;
  let fakeLlm: FakeLlmClient;

  beforeAll(async () => {
    fakeLlm = new FakeLlmClient();

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BrightrootService,
        { provide: ConfigService, useValue: { get: () => 'test-key' } },
        { provide: LLM_CLIENT, useValue: fakeLlm },
      ],
    }).compile();

    service = module.get<BrightrootService>(BrightrootService);
  });

  beforeEach(() => {
    fakeLlm.calls = [];
    (fakeLlm as any).handlers = [];
  });

  it('generates wayfinder plan with fake client', async () => {
    const fakeResponse = { /* ... */ };
    fakeLlm.respondWhenUserPromptIncludes('Find live rooms', fakeResponse);

    const result = await service.generatePlanFromWayfinder(
      'Find live rooms near me',
      fakeContext,
    );

    expect(fakeLlm.calls).toHaveLength(1);
    expect(result.intent.type).toBe('find_rooms');
  });
});
```

**Advantages:**
- No private method spying
- Reusable across all test suites
- Cleaner test setup
- Better encapsulation

---

## Error Case Testing

### Invalid JSON Response

```typescript
it('throws error when LLM returns invalid JSON', async () => {
  jest.spyOn(service as any, 'callLlm')
    .mockResolvedValue('This is not JSON at all');

  await expect(
    service.generatePlanFromWayfinder('test', fakeContext)
  ).rejects.toThrow('Invalid LLM JSON response');
});
```

### Missing Required Fields

```typescript
it('throws error when experiencePlan.sections is missing', async () => {
  const invalidResponse = {
    intent: { type: 'discover_content' },
    experiencePlan: { layoutType: 'home' }, // missing sections
  };

  jest.spyOn(service as any, 'callLlm')
    .mockResolvedValue(JSON.stringify(invalidResponse));

  await expect(
    service.generateHomePlan(fakeContext)
  ).rejects.toThrow('LLM response incomplete');
});
```

### OpenAI API Failure

```typescript
it('handles OpenAI API errors gracefully', async () => {
  jest.spyOn(service as any, 'callLlm')
    .mockRejectedValue(new Error('Network timeout'));

  await expect(
    service.generatePlanFromWayfinder('test', fakeContext)
  ).rejects.toThrow();
});
```

---

## Coverage Goals

### Minimum Coverage Targets

- **Statements**: 80%+
- **Branches**: 75%+
- **Functions**: 90%+
- **Lines**: 80%+

### Critical Paths (100% Coverage Required)

- Prompt construction logic
- JSON parsing and validation
- Error handling and logging
- Business rule enforcement

---

## Running Tests

### Single Test File

```bash
npm test brightroot.service.spec.ts
```

### With Coverage

```bash
npm test -- --coverage
```

### Watch Mode (Development)

```bash
npm test -- --watch
```

### CI/CD (All Tests)

```bash
npm run test:backend -- --runInBand --ci
```

---

## Best Practices

### ✅ DO

- Use fake LLM client in all unit tests
- Test both happy paths and error conditions
- Keep test data fixtures in separate files
- Use descriptive test names that explain what's being tested
- Mock at the boundary (LLM client, not internal methods)
- Run tests before every commit

### ❌ DON'T

- Don't call real OpenAI API in unit tests
- Don't test implementation details (private methods)
- Don't skip error case testing
- Don't copy-paste test fixtures (use shared constants)
- Don't ignore flaky tests (fix them immediately)
- Don't commit code without running tests

---

## Integration Testing

While unit tests use fake clients, integration tests should:

1. **Spin up full NestJS app** with test database
2. **Use real LLM calls** (with dedicated test API keys)
3. **Test end-to-end flows** (HTTP request → LLM → database → response)
4. **Run in separate CI pipeline** (slower, less frequent)

### Example Integration Test

```typescript
describe('BrightrootController (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleFixture = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/brightroot/wayfinder (POST) generates real plan', async () => {
    return request(app.getHttpServer())
      .post('/brightroot/wayfinder')
      .send({
        inputText: 'Find rooms about student loans',
        userId: 'test_user_123',
      })
      .expect(200)
      .expect((res) => {
        expect(res.body.intent).toBeDefined();
        expect(res.body.experiencePlan.sections).toBeInstanceOf(Array);
      });
  });

  afterAll(async () => {
    await app.close();
  });
});
```

---

## Troubleshooting

### Tests Timeout

**Cause:** Real LLM calls or slow mocks  
**Fix:** Ensure `callLlm` is mocked, increase Jest timeout:

```typescript
jest.setTimeout(10000); // 10 seconds
```

### Flaky Tests

**Cause:** Shared state between tests  
**Fix:** Clear mocks in `beforeEach`, avoid global variables

### Coverage Not Updating

**Cause:** Cached test results  
**Fix:** Clear Jest cache:

```bash
npm test -- --clearCache
```

---

## Related Documentation

- [LLM Client Architecture](./LLM%20Client%20Architecture.md)
- [CI/CD Setup Guide](../⚙️%20Engineering%20Hub/CI-CD%20Setup%20Guide.md)
- [BrightRoot System Prompts](./BrightRoot%20System%20Prompts.md)
- [End-to-End Testing Guide](../⚙️%20Engineering%20Hub/E2E%20Testing%20Guide.md)
