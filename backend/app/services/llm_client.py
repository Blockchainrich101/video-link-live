import os
from openai import OpenAI

# Default model - using gpt-4o-mini for cost-effectiveness
DEFAULT_MODEL = "gpt-4o-mini"

# Initialize OpenAI client
# Will use OPENAI_API_KEY from environment
_client = None

def get_client():
    global _client
    if _client is None:
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY not found in environment")
        _client = OpenAI(api_key=api_key)
    return _client


def summarize_room(
    title: str,
    host_name: str,
    description: str | None,
    city: str | None,
    viewers_count: int,
) -> str:
    """
    Calls OpenAI Chat Completions API to generate a short, friendly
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
    client = get_client()
    
    system_prompt = (
        "You are BrightRoot, an AI experience engine for a live social platform "
        "called VideoLink Live. Write a short, clear summary of a live room "
        "for viewers, in 2–3 sentences, in friendly, natural language. "
        "Do not invent details; use only what is provided."
    )
    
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
        response = client.chat.completions.create(
            model=DEFAULT_MODEL,
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": user_prompt},
            ],
            max_tokens=120,
            temperature=0.4,
        )
        
        text = response.choices[0].message.content or ""
        return text.strip()
    
    except Exception as e:
        # Log the error but don't expose details
        print(f"OpenAI API error: {e}")
        raise
