import asyncio
import os
from dotenv import load_dotenv
from tools import get_weather, search_web
from pydantic_ai import RunContext

load_dotenv()

async def test_weather():
    print("--- Testing Weather Tool ---")
    # Mocking ctx since get_weather doesn't use it yet
    ctx = None 
    result = await get_weather(ctx, "London")
    print(f"Weather in London: {result}")

async def test_search():
    print("\n--- Testing Search Tool ---")
    ctx = None
    result = await search_web(ctx, "PydanticAI")
    print(f"Search result for PydanticAI: {result[:200]}...")

async def main():
    await test_weather()
    await test_search()

if __name__ == "__main__":
    asyncio.run(main())
