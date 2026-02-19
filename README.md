# AI Agent with Tool Calling (LM Studio + Python + Next.js)

This project is a modern AI chat application that leverages **LM Studio** for local LLM inference, a **Python Agent** for tool calling (Agentic behavior), and a **Next.js** frontend for a premium user experience.

## 🧠 Architecture

```mermaid
graph TD
    User([User]) <--> Frontend[Next.js Frontend]
    Frontend <--> API_Route[Next.js /api/chat]
    API_Route <--> Python_Middleware[Python FastAPI Middleware]
    Python_Middleware <--> LM_Studio[LM Studio Server]
    Python_Middleware -- Executes --> Tools[Tools: Weather, Web Search, Email]
```

## 🚀 Getting Started

Follow these steps to get the entire system up and running.

### 1. LM Studio Setup (The Model)

1.  Download and install [LM Studio](https://lmstudio.ai/).
2.  Search for and download `qwen/qwen3-4b-2507` (or your preferred tool-calling model).
3.  Go to the **Local Server** tab.
4.  Click **Start Server**.
5.  Note the endpoint (usually `http://localhost:1234/v1`).
6.  **Important**: Ensure the IP is reachable from your environment (e.g., `http://10.227.119.38:1234/v1`).

---

### 2. Python Backend Setup (The Brain)

Exposes the AI Agent logic as an API.

1.  Navigate to the backend directory:
    ```bash
    cd python-agent
    ```
2.  Create and activate a virtual environment:
    ```bash
    python3 -m venv venv
    source venv/bin/activate
    ```
3.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
4.  Configure Environment Variables:
    Create/Edit `.env` in `python-agent/`:
    ```env
    LM_STUDIO_BASE_URL=http://your-ip:1234/v1
    LM_STUDIO_MODEL=qwen/qwen3-4b-2507
    ZOHO_USER=your-email@zoho.in
    ZOHO_APP_PASSWORD=your-app-password
    ```
5.  **Run the Middleware**:
    ```bash
    python3 api.py
    ```
    *The server will start on `http://localhost:8000`.*

---

### 3. Next.js Frontend Setup (The Interface)

1.  In the root directory, install Node dependencies:
    ```bash
    npm install
    ```
2.  Configure Environment Variables:
    Create `.env.local` in the root (copy values from backend `.env` if needed):
    ```env
    LM_STUDIO_BASE_URL=http://your-ip:1234/v1
    LM_STUDIO_MODEL=qwen/qwen3-4b-2507
    ```
3.  **Run the Frontend**:
    ```bash
    npm run dev
    ```
    *Access the UI at `http://localhost:3000`.*

---

## 🛠️ Available Tools

The Python Agent can autonomously decide to use these tools based on user intent:

-   **Get Weather**: Fetches real-time weather using `wttr.in`.
-   **Web Search**: Searches the web via DuckDuckGo.
-   **Send Email**: Sends formatted emails through Zoho SMTP.

## 📝 Usage Example

Ask the AI:
-   *"What's the weather like in Chennai?"*
-   *"Search for the latest news on SpaceX Starship."*
-   *"Send an email to user@example.com saying I will be late for the meeting."*

The Agent will call the necessary tools, process the results, and provide a final answer in the chat interface.
