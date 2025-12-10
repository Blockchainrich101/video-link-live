import os
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage

# Default model - using gpt-4o-mini for cost-effectiveness
DEFAULT_MODEL = "gpt-4o-mini"
DEFAULT_PROVIDER = "openai"

def summarize_room(
    title: str,
    host_name: str,
    description: str | None,
    city: str | None,
    viewers_count: int,
) -> str:
    """
    Calls OpenAI via Emergent integrations to generate a short, friendly
    summary of the live room for VideoLink Live.
    
    Args:
        title: Room title
        host_name: Host's name
        description: Room description (optional)
        city: City location (optional)
        viewers_count: Current viewer count
    
    Returns:
        Generated summary text
    """
    # Get API key from environment
    api_key = os.getenv("EMERGENT_LLM_KEY") or os.getenv("OPENAI_API_KEY")
    if not api_key:
        raise ValueError("EMERGENT_LLM_KEY or OPENAI_API_KEY not found in environment")
    
    # Build system message
    system_message = (
        "You are BrightRoot, an AI experience engine for a live social platform "
        "called VideoLink Live. Write a short, clear summary of a live room "
        "for viewers, in 2–3 sentences, in friendly, natural language. "
        "Do not invent details; use only what is provided."
    )
    
    # Build user prompt
    user_prompt = (
        f"Title: {title}\n"
        f"Host: {host_name}\n"
        f"Description: {description or 'N/A'}\n"
        f"City: {city or 'N/A'}\n"
        f"Current viewers: {viewers_count}\n\n"
        "Write a concise summary for the room. "
        "Make it inviting but honest. No hashtags, no emojis."
    )
    
    try:
        # Initialize LlmChat with Emergent Universal Key
        chat = LlmChat(
            api_key=api_key,
            session_id=f"room_summary_{title}",
            system_message=system_message
        ).with_model(DEFAULT_PROVIDER, DEFAULT_MODEL)
        
        # Create user message
        user_message = UserMessage(text=user_prompt)
        
        # Send message and get response (async call)
        response = asyncio.run(chat.send_message(user_message))
        
        return response.strip()
    
    except Exception as e:
        # Log the error but don't expose details
        print(f"LLM API error: {e}")
        raise
