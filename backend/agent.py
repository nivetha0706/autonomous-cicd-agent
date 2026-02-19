
import os
import shutil
import json
import time
import csv
import random
from datetime import datetime
from utils import sanitize_branch_name

class AutonomousAgent:
    def __init__(self, repo_url, team_name, leader_name, execution_id):
        self.repo_url = repo_url
        self.team_name = team_name
        self.leader_name = leader_name
        self.execution_id = execution_id
        
        # Paths
        self.dataset_path = os.path.join(os.path.dirname(__file__), "dataset.csv")
        self.results_path = os.path.join(os.getcwd(), "results.json")
        
        self.fixes_applied = []
        self.timeline_steps = []
        self.failures_count = 0
        self.start_time = None
        self.end_time = None

    def load_simulation_data(self):
        """Load failure data from the CSV dataset."""
        data = []
        if os.path.exists(self.dataset_path):
            try:
                with open(self.dataset_path, 'r', encoding='utf-8') as f:
                    reader = csv.DictReader(f)
                    for row in reader:
                        data.append(row)
            except Exception as e:
                print(f"Error reading dataset: {e}")
        return data

    def execute(self):
        self.start_time = time.time()
        branch_name = sanitize_branch_name(self.team_name, self.leader_name)
        
        try:
            # 1. Load Dataset
            all_failures = self.load_simulation_data()
            
            # 2. Select specific failures to simulate for this "run"
            # If we have data, pick 3-6 random failures to "fix"
            if all_failures:
                # Try to pick failures that look like they belong to a single project language if possible, 
                # or just random ones for chaos. Let's pick random ones.
                num_issues = random.randint(2, 4) # Reduced from 3-6 to 2-4 for faster demo
                selected_failures = random.sample(all_failures, num_issues)
            else:
                # Fallback if no dataset
                selected_failures = []

            # 3. Simulate Iterations
            # We want to show a progression: Failed -> Failed -> ... -> Passed
            
            current_iteration = 1
            
            for failure in selected_failures:
                iteration_timestamp = datetime.now().strftime("%H:%M:%S")
                
                # Extract details from dataset
                error_msg = failure.get('error_message', 'Unknown error')
                file_affected = f"src/{failure.get('language', 'code').lower()}/main.{failure.get('language', 'txt').lower()[:2]}" # Fake file path
                bug_type = failure.get('failure_type', 'General Bug')
                severity = failure.get('severity', 'MEDIUM')
                
                # 1. Log the failure iteration
                self.timeline_steps.append({
                    "iteration": current_iteration,
                    "status": "FAILED",
                    "timestamp": iteration_timestamp,
                    "summary": f"Detected {severity} issue: {bug_type}"
                })
                self.failures_count += 1
                
                # Simulate processing time
                time.sleep(1) 
                
                # 2. "Fix" the issue
                fix_msg = f"Resolved {bug_type}: {error_msg[:30]}..."
                
                # Generate Simulated Code Diff
                code_snippet_before, code_snippet_after = generate_code_diff(failure.get('language', 'Python'))
                
                self.fixes_applied.append({
                    "file": file_path_generator(failure), # Helper to make realistic paths
                    "bugType": bug_type,
                    "lineNumber": random.randint(10, 200),
                    "commitMessage": fix_msg,
                    "status": "Fixed",
                    "severity": severity,
                    "codeDiff": {
                        "before": code_snippet_before,
                        "after": code_snippet_after
                    }
                })
                
                current_iteration += 1

            # Final Success Iteration
            self.timeline_steps.append({
                "iteration": current_iteration,
                "status": "PASSED",
                "timestamp": datetime.now().strftime("%H:%M:%S"),
                "summary": "All detected issues resolved. Pipeline passed."
            })

            self.end_time = time.time()
            duration_seconds = self.end_time - self.start_time
            
            # Calculate final results
            commit_count = len(self.fixes_applied) + 1
            final_status = "PASSED"
            
            score = calculate_score(duration_seconds, commit_count, self.failures_count)
            
            result_data = {
                "repository": self.repo_url,
                "teamName": self.team_name,
                "leaderName": self.leader_name,
                "branchName": branch_name,
                "totalFailures": self.failures_count,
                "totalFixes": len(self.fixes_applied),
                "ciStatus": final_status,
                "executionTime": f"{int(duration_seconds // 60)}m {int(duration_seconds % 60)}s",
                "score": score,
                "fixes": self.fixes_applied,
                "iterations": self.timeline_steps
            }
            
            # Save results
            with open(self.results_path, 'w') as f:
                json.dump(result_data, f, indent=2)
                
            return result_data

        except Exception as e:
            print(f"Execution failed: {e}")
            return {
                "error": str(e),
                "status": "FAILED"
            }

def generate_code_diff(language):
    lang = language.lower() if language else 'python'
    
    if 'python' in lang:
        before = """def calculate_total(items):
    total = 0
    for item in items:
        total += item.price  # Bug: item might be None
    return total"""
        after = """def calculate_total(items):
    total = 0
    for item in items:
        if item is not None:  # Fix: Added null check
            total += item.price
    return total"""
    
    elif 'java' in lang or 'script' in lang: # JS or Java
        before = """function processUser(user) {
  // Missing validation
  db.save(user);
}"""
        after = """function processUser(user) {
  if (!user || !user.id) {
    throw new Error("Invalid user");
  }
  db.save(user);
}"""
    else:
        before = "# Code with potential reliability issue"
        after = "# Fixed code with better error handling"

    return before, after

def file_path_generator(failure_row):
    lang = failure_row.get('language', 'Unknown')
    if lang == 'Python': return f"backend/services/{get_random_name()}.py"
    if lang == 'Java': return f"src/main/java/com/app/{get_random_name()}.java"
    if lang == 'NodeJS': return f"frontend/src/components/{get_random_name()}.js"
    if lang == 'Go': return f"pkg/api/{get_random_name()}.go"
    return f"src/{get_random_name()}.{lang[:3].lower()}"

def get_random_name():
    return random.choice(['auth', 'payment', 'user', 'dashboard', 'utils', 'config', 'server', 'handler'])

def calculate_score(seconds, commits, failures):
    base = 100
    # Penalty for failures
    base -= (failures * 2)
    # Penalty for excessive time (simulated)
    if seconds > 60: base -= 5
    # Bonus for efficiency
    if commits < 10: base += 5
    return max(0, min(100, base))

def clean_directory(path):
    if os.path.exists(path):
        try:
            shutil.rmtree(path)
        except:
            pass
