from fastapi import FastAPI, HTTPException, BackgroundTasks, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, HttpUrl
import uuid
import json
import os
import shutil
import uvicorn
from agent import AutonomousAgent, clean_directory
from utils import sanitize_branch_name

app = FastAPI(title="Autonomous CI/CD Healing Agent API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For development, allow all. In production, specify frontend URL.
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Global Exception Handler (Equivalent to the requested app.use middleware)
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Global Error: {exc}") # Log the error to console
    return JSONResponse(
        status_code=500,
        content={"error": "Internal Server Error"}
    )

@app.get("/")
def read_root():
    return {"message": "Autonomous CI/CD Healing Agent API is running"}


class RunRequest(BaseModel):
    repoUrl: HttpUrl
    teamName: str
    leaderName: str

class AgentResponse(BaseModel):
    executionId: str
    status: str
    message: str

# In-memory storage with persistence
EXECUTIONS_FILE = "executions.json"

def load_executions():
    if os.path.exists(EXECUTIONS_FILE):
        try:
            with open(EXECUTIONS_FILE, "r") as f:
                return json.load(f)
        except:
            return {}
    return {}

def save_executions():
    with open(EXECUTIONS_FILE, "w") as f:
        json.dump(executions, f, indent=2)

executions = load_executions()

@app.post("/run-agent", response_model=AgentResponse)
async def run_agent_endpoint(request: RunRequest, background_tasks: BackgroundTasks):
    try:
        # Validate inputs (basic check, Pydantic handles URL format)
        if not request.teamName or not request.leaderName:
            raise HTTPException(status_code=400, detail="Team Name and Leader Name are required.")
            
        execution_id = str(uuid.uuid4())
        
        # Start background task
        background_tasks.add_task(process_agent_run, request.repoUrl, request.teamName, request.leaderName, execution_id)
        
        # Store initial status
        details = request.dict()
        details['repoUrl'] = str(details['repoUrl'])
        executions[execution_id] = {"status": "RUNNING", "details": details}
        save_executions()

        return {
            "executionId": execution_id,
            "status": "ACCEPTED",
            "message": "Agent run initiated successfully."
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/status/{execution_id}")
def get_status(execution_id: str):
    if execution_id not in executions:
        raise HTTPException(status_code=404, detail="Execution ID not found")
    
    return executions[execution_id]

# Background Worker Function
def process_agent_run(repo_url, team_name, leader_name, execution_id):
    print(f"Starting agent run {execution_id} for {repo_url}")
    
    try:
        agent = AutonomousAgent(str(repo_url), team_name, leader_name, execution_id)
        result = agent.execute()
        
        executions[execution_id]["status"] = "COMPLETED"
        executions[execution_id]["result"] = result
        save_executions()
        
        # Save explicitly to generic results.json as requested
        with open("results.json", "w") as f:
            json.dump(result, f, indent=2)
            
    except Exception as e:
        executions[execution_id]["status"] = "FAILED"
        executions[execution_id]["error"] = str(e)
        save_executions()
        print(f"Agent run {execution_id} failed: {e}")

if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
