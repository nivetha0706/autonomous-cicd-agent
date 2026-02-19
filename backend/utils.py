import os
import shutil
import re
from datetime import datetime, timedelta
import random

def format_timestamp():
    return datetime.now().strftime("%Y-%m-%d %H:%M:%S")

def calculate_score(execution_time_seconds, commit_count):
    """
    Score logic:
    - Base: 100
    - Bonus: +10 if time < 5 minutes (300 seconds)
    - Penalty: -2 per commit > 20
    """
    score = 100
    if execution_time_seconds < 300:
        score += 10
    
    if commit_count > 20:
        penalty = (commit_count - 20) * 2
        score -= penalty
        
    return max(0, min(100, score))  # Ensure 0-100 range (though max can be 110 with bonus? Let's cap at 100 for safety per standard UI bars)

def clean_directory(path):
    if os.path.exists(path):
        try:
            # On Windows, Git uses read-only files sometimes.
            # Handle Windows git folder deletion issues (often read-only files)
            def on_rm_error(func, path, exc_info):
                os.chmod(path, 0o777)
                func(path)
                
            shutil.rmtree(path, onerror=on_rm_error)
        except Exception as e:
            print(f"Error cleaning directory {path}: {e}")

def detect_bug_type(error_message):
    """
    Simulate bug type detection from error message.
    """
    error_message = error_message.lower()
    if "syntax" in error_message or "syntaxerror" in error_message:
        return "SYNTAX"
    if "indent" in error_message or "indentationerror" in error_message:
        return "INDENTATION"
    if "import" in error_message or "modulenotfound" in error_message:
        return "IMPORT"
    if "type" in error_message or "typeerror" in error_message:
        return "TYPE_ERROR"
    if "logic" in error_message or "assertionerror" in error_message:
        return "LOGIC"
    if "lint" in error_message or "flake8" in error_message:
        return "LINTING"
    return "LOGIC"  # Default fallback

def sanitize_branch_name(team_name, leader_name):
    """
    Format: TEAMNAME_LEADERNAME_AI_Fix
    Uppercase, spaces replaced with underscores.
    """
    s_team = re.sub(r'[^a-zA-Z0-9]', '_', team_name).upper()
    s_leader = re.sub(r'[^a-zA-Z0-9]', '_', leader_name).upper()
    return f"{s_team}_{s_leader}_AI_Fix"
