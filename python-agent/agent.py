import os
import json
import asyncio
from dotenv import load_dotenv
from openai import OpenAI

from tools import get_weather, search_web, send_email

# Load environment variables
load_dotenv()

# Configuration from environment
BASE_URL = os.getenv("LM_STUDIO_BASE_URL", "http://10.83.133.112:1234/v1")
MODEL_NAME = os.getenv("LM_STUDIO_MODEL", "qwen/qwen3-4b-2507")

# Initialize OpenAI Client
client = OpenAI(
    base_url=BASE_URL,
    api_key="lm-studio"  # Any string works for LM Studio
)

# Tool Definitions (JSON Schema)
tools_schema = [
    {
        "type": "function",
        "function": {
            "name": "get_weather",
            "description": "Get the current weather for a given city.",
            "parameters": {
                "type": "object",
                "properties": {
                    "city": {
                        "type": "string",
                        "description": "The name of the city to get weather for"
                    }
                },
                "required": ["city"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "search_web",
            "description": "Search the web using DuckDuckGo.",
            "parameters": {
                "type": "object",
                "properties": {
                    "query": {
                        "type": "string",
                        "description": "The search query"
                    }
                },
                "required": ["query"]
            }
        }
    },
    {
        "type": "function",
        "function": {
            "name": "send_email",
            "description": "Send an email through Zoho mail.",
            "parameters": {
                "type": "object",
                "properties": {
                    "to_email": {
                        "type": "string",
                        "description": "Recipient email address"
                    },
                    "subject": {
                        "type": "string",
                        "description": "Email subject line"
                    },
                    "message": {
                        "type": "string",
                        "description": "Email body content"
                    },
                    "cc_email": {
                        "type": "string",
                        "description": "Optional CC email address"
                    }
                },
                "required": ["to_email", "subject", "message"]
            }
        }
    }
]

# Map names to functions for easy execution
available_functions = {
    "get_weather": get_weather,
    "search_web": search_web,
    "send_email": send_email
}

class Agent:
    def __init__(self, system_prompt):
        self.messages = [
            {"role": "system", "content": system_prompt}
        ]

    async def run(self, user_input=None, history=None):
        if history is not None:
            self.messages = history
        
        if user_input:
            self.messages.append({"role": "user", "content": user_input})
        
        while True:
            # Request completion with tools
            response = client.chat.completions.create(
                model=MODEL_NAME,
                messages=self.messages,
                tools=tools_schema,
                tool_choice="auto"
            )
            
            response_message = response.choices[0].message
            # Filter out function_call if it exists but tool_calls is used
            # Some models might return both, but OpenAI client likes tool_calls
            
            # Convert response message to dict for storage if it's not already
            # Actually, OpenAI's message object is fine for subsequent calls
            self.messages.append(response_message)
            
            # Check if model wants to call a tool
            if response_message.tool_calls:
                print(f"DEBUG: Model requested {len(response_message.tool_calls)} tool calls.")
                
                for tool_call in response_message.tool_calls:
                    function_name = tool_call.function.name
                    function_args = json.loads(tool_call.function.arguments)
                    
                    print(f"DEBUG: Executing tool: {function_name} with args: {function_args}")
                    
                    try:
                        function_to_call = available_functions[function_name]
                        function_response = await function_to_call(**function_args)
                        print(f"DEBUG: Tool response: {function_response}")
                    except Exception as e:
                        print(f"DEBUG: Error executing tool {function_name}: {e}")
                        function_response = f"Error: {str(e)}"
                    
                    # Add tool result to history
                    self.messages.append(
                        {
                            "role": "tool",
                            "tool_call_id": tool_call.id,
                            "name": function_name,
                            "content": function_response,
                        }
                    )
                
                # After executing all requested tools, loop back to the model 
                # to get the final response or more tool calls.
                continue
            
            # If no tool calls, this is the final final response
            break
            
        return response_message.content

# Initialize the Agent
agent = Agent(
    system_prompt=(
        "You are a helpful assistant with access to various tools. "
        "You can search the web, get the weather, and send emails. "
        "Use tools whenever necessary to provide accurate and helpful information."
    )
)

if __name__ == "__main__":
    async def main():
        print(f"Agent initialized using model: {MODEL_NAME}")
        print("Type 'exit' to quit.")
        
        while True:
            user_input = input("\nYou: ")
            if user_input.lower() in ["exit", "quit"]:
                break
            
            try:
                result = await agent.run(user_input)
                print(f"\nAI: {result}")
            except Exception as e:
                print(f"\nError: {e}")

    asyncio.run(main())
