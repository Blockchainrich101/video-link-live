# 📄 ExperiencePlan Schema

## Complete JSON Schema

```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "title": "ExperiencePlan",
  "type": "object",
  "required": ["intent", "sections", "context_snapshot"],
  "properties": {
    "intent": {
      "type": "object",
      "required": ["category", "confidence", "user_input", "interpreted_goal"],
      "properties": {
        "category": {
          "type": "string",
          "enum": ["explore", "creator_tools", "social", "event", "search"]
        },
        "confidence": {
          "type": "number",
          "minimum": 0.0,
          "maximum": 1.0
        },
        "user_input": {
          "type": "string"
        },
        "interpreted_goal": {
          "type": "string",
          "minLength": 10,
          "maxLength": 200
        }
      }
    },
    "sections": {
      "type": "array",
      "minItems": 3,
      "maxItems": 7,
      "items": {
        "type": "object",
        "required": ["id", "type", "priority", "data_source", "display_config"],
        "properties": {
          "id": {
            "type": "string",
            "pattern": "^[a-z0-9-]+$"
          },
          "type": {
            "type": "string",
            "enum": [
              "nearby_rooms",
              "trending_rooms",
              "recommended_rooms",
              "scheduled_events",
              "community_feed",
              "clips_grid",
              "creator_spotlight",
              "topic_carousel",
              "live_now_bar",
              "search_results",
              "creator_stats",
              "audience_insights",
              "content_performance",
              "monetization_overview",
              "growth_tools",
              "inbox_preview",
              "notifications_feed",
              "friend_activity",
              "collaboration_requests",
              "community_highlights",
              "quick_actions",
              "onboarding_steps",
              "settings_shortcuts"
            ]
          },
          "priority": {
            "type": "integer",
            "minimum": 1,
            "maximum": 10
          },
          "data_source": {
            "type": "string",
            "pattern": "^[a-z_]+\\.[a-z_]+$|^https?://"
          },
          "display_config": {
            "type": "object",
            "required": ["layout"],
            "properties": {
              "layout": {
                "type": "string",
                "enum": ["grid", "list", "carousel", "stack", "hero"]
              },
              "columns": {
                "type": "integer",
                "minimum": 1,
                "maximum": 4
              },
              "card_style": {
                "type": "string",
                "enum": ["compact", "standard", "featured"]
              },
              "show_headers": {
                "type": "boolean",
                "default": true
              },
              "max_items": {
                "type": "integer",
                "minimum": 1,
                "maximum": 50
              }
            }
          },
          "content": {
            "type": "object",
            "description": "Optional pre-loaded content for the section"
          }
        }
      }
    },
    "context_snapshot": {
      "type": "object",
      "required": ["user_id", "time_of_day", "device"],
      "properties": {
        "user_id": {
          "type": "string"
        },
        "location": {
          "type": "object",
          "properties": {
            "city": {"type": "string"},
            "country": {"type": "string"},
            "lat": {"type": "number"},
            "lng": {"type": "number"}
          }
        },
        "time_of_day": {
          "type": "string",
          "enum": ["morning", "afternoon", "evening", "night"]
        },
        "device": {
          "type": "string",
          "enum": ["mobile", "desktop", "tablet"]
        },
        "recent_activity": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "action": {"type": "string"},
              "target": {"type": "string"},
              "timestamp": {"type": "string"}
            }
          }
        }
      }
    },
    "metadata": {
      "type": "object",
      "properties": {
        "generated_at": {"type": "string", "format": "date-time"},
        "version": {"type": "string"},
        "model": {"type": "string"},
        "generation_time_ms": {"type": "number"}
      }
    }
  }
}
```

---

## Validation Rules

### Intent Validation
- ✅ Category must be one of 5 valid types
- ✅ Confidence between 0.0 and 1.0
- ✅ User input must be present
- ✅ Interpreted goal 10-200 characters

### Section Validation
- ✅ Minimum 3 sections, maximum 7
- ✅ Each section must have unique ID
- ✅ Priority 1-10 (lower = higher priority)
- ✅ Type must be valid section type
- ✅ Data source must match pattern
- ✅ Display config must have layout

### Context Validation
- ✅ User ID required
- ✅ Time of day must be valid enum
- ✅ Device must be valid enum
- ✅ Location optional but structured

---

## Example Valid ExperiencePlan

```json
{
  "intent": {
    "category": "explore",
    "confidence": 0.89,
    "user_input": "show me gaming streams",
    "interpreted_goal": "User wants to discover gaming live streams"
  },
  "sections": [
    {
      "id": "gaming-nearby",
      "type": "nearby_rooms",
      "priority": 1,
      "data_source": "content.rooms_nearby",
      "display_config": {
        "layout": "carousel",
        "columns": 3,
        "card_style": "featured",
        "max_items": 10
      }
    },
    {
      "id": "gaming-trending",
      "type": "trending_rooms",
      "priority": 2,
      "data_source": "content.trending_rooms",
      "display_config": {
        "layout": "grid",
        "columns": 2,
        "card_style": "standard",
        "max_items": 8
      }
    },
    {
      "id": "gaming-topics",
      "type": "topic_carousel",
      "priority": 3,
      "data_source": "content.topics",
      "display_config": {
        "layout": "carousel",
        "columns": 4,
        "card_style": "compact",
        "max_items": 12
      }
    }
  ],
  "context_snapshot": {
    "user_id": "user-abc123",
    "location": {
      "city": "Los Angeles",
      "country": "USA",
      "lat": 34.0522,
      "lng": -118.2437
    },
    "time_of_day": "evening",
    "device": "mobile",
    "recent_activity": [
      {
        "action": "viewed_room",
        "target": "room-456",
        "timestamp": "2025-01-15T19:23:00Z"
      }
    ]
  },
  "metadata": {
    "generated_at": "2025-01-15T19:30:00Z",
    "version": "1.0",
    "model": "gpt-5",
    "generation_time_ms": 1247
  }
}
```

---

## Common Validation Errors

### Error: Too Few Sections
```json
{"error": "sections array must contain at least 3 items"}
```

### Error: Invalid Intent Category
```json
{"error": "intent.category must be one of: explore, creator_tools, social, event, search"}
```

### Error: Priority Out of Range
```json
{"error": "sections[0].priority must be between 1 and 10"}
```

### Error: Invalid Layout
```json
{"error": "sections[1].display_config.layout must be one of: grid, list, carousel, stack, hero"}
```

---

## Schema Versioning

**Current Version:** 1.0

**Version History:**
- v1.0 (2025-01) - Initial schema

**Breaking Changes Policy:**
- Major version bump for breaking changes
- Minor version for new optional fields
- Backend must support previous minor version

---

*This schema is the contract between BrightRoot and the frontend.*