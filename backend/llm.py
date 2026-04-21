"""
Gemini LLM client wrapper.
Uses the google-genai SDK to call Gemini 1.5 Flash.
"""

import os
import json
import asyncio
from google import genai
from google.genai import types
from dotenv import load_dotenv

load_dotenv()

# Primary client for general features
client = genai.Client(api_key=os.environ.get("GEMINI_API_KEY"))

# Secondary client for mock interview (to distribute load)
client_mock = genai.Client(api_key=os.environ.get("GEMINI_API_KEY_MOCK"))

# Try the lite version which should be faster
MODEL = "models/gemini-2.5-flash-lite"


async def call_llm(system_prompt: str, user_prompt: str, json_mode: bool = True, max_retries: int = 3, use_mock_key: bool = False) -> dict | str:
    """
    Call Gemini with a system + user prompt.
    If json_mode=True, forces JSON output and parses it.
    Includes retry logic for rate limit errors.
    use_mock_key=True uses the secondary API key for mock interviews.
    """
    # Select which client to use
    selected_client = client_mock if use_mock_key else client
    
    config_kwargs = {
        "temperature": 0.5,  # Reduced for faster, more focused responses
        "max_output_tokens": 4096,  # Reduced for faster generation
    }

    if json_mode:
        config_kwargs["response_mime_type"] = "application/json"

    config = types.GenerateContentConfig(
        system_instruction=system_prompt,
        **config_kwargs,
    )

    for attempt in range(max_retries):
        try:
            response = selected_client.models.generate_content(
                model=MODEL,
                contents=user_prompt,
                config=config,
            )

            content = response.text

            if json_mode:
                try:
                    return json.loads(content)
                except json.JSONDecodeError as e:
                    # If JSON parsing fails, try to extract valid JSON
                    print(f"JSON parse error: {e}")
                    print(f"Response length: {len(content)}")
                    print(f"First 500 chars: {content[:500]}")
                    print(f"Last 500 chars: {content[-500:]}")
                    
                    # Try to fix common JSON issues
                    content = content.strip()
                    if not content.endswith('}') and not content.endswith(']'):
                        # Response was truncated, retry with smaller request
                        if attempt < max_retries - 1:
                            print("Response truncated, retrying...")
                            await asyncio.sleep(1)
                            continue
                    raise
            return content
            
        except json.JSONDecodeError:
            if attempt >= max_retries - 1:
                raise Exception(f"Failed to parse JSON response after {max_retries} attempts")
            continue
            
        except Exception as e:
            error_str = str(e)
            
            # Check for rate limit error
            if "429" in error_str or "RESOURCE_EXHAUSTED" in error_str:
                if attempt < max_retries - 1:
                    # Extract retry delay if available, otherwise use exponential backoff
                    wait_time = 2 ** attempt  # 1s, 2s, 4s
                    if "retry in" in error_str.lower():
                        try:
                            import re
                            match = re.search(r'retry in (\d+\.?\d*)', error_str.lower())
                            if match:
                                wait_time = float(match.group(1))
                        except:
                            pass
                    
                    print(f"Rate limit hit. Retrying in {wait_time}s... (attempt {attempt + 1}/{max_retries})")
                    await asyncio.sleep(wait_time)
                    continue
                else:
                    raise Exception(f"Rate limit exceeded. Please wait before making more requests. Error: {error_str}")
            
            # For other errors, raise immediately
            raise Exception(f"Gemini API error: {error_str}")
    
    raise Exception("Max retries exceeded")
