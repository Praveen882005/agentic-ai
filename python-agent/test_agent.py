import asyncio
import os
from dotenv import load_dotenv
from agent import agent

load_dotenv()

async def test_agent_multi_tool():
    print("--- Testing Agent Multi-Tool Calling ---")
    query = "What is the weather in Delhi and Tokyo?"
    print(f"Query: {query}")
    try:
        result = await agent.run(query)
        print(f"\nAI Response:\n{result}")
    except Exception as e:
        print(f"\nError message: {e}")

if __name__ == "__main__":
    asyncio.run(test_agent_multi_tool())
