from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional
import time
import random

# --- 1. CORE ALGORITHMIC CLASSES (Copied from ml/sentiment_engine.py for self-contained execution) ---

# Configuration Constants
SENTIMENT_SCORE_MAP = {
    'positive': 5.0,
    'neutral': 3.0,
    'negative': 1.0,
}
ALERT_THRESHOLD = 2.5
ALERT_DEBOUNCE_PERIOD_SECONDS = 30 * 60

# Interfaces (for clear OOP design)
class ISentimentClassifier:
    """Interface for classifying feedback text into a sentiment category and score."""
    def classify(self, text: str) -> Dict[str, Any]:
        raise NotImplementedError

class IMetricRepository:
    """Interface for managing the persistent state of driver metrics (simulated persistence)."""
    def get_metrics(self, driver_id: str) -> Optional[Dict[str, Any]]:
        raise NotImplementedError

    def update_metrics(self, driver_id: str, new_metrics: Dict[str, Any]):
        raise NotImplementedError

# Concrete Implementations
class SimpleRuleBasedClassifier(ISentimentClassifier):
    """Simple, fast, and rule-based classifier for demonstration."""
    def __init__(self):
        self.positive_keywords = {"great", "excellent", "clean", "safe", "friendly", "fast", "polite", "awesome", "loved", "5/5"}
        self.negative_keywords = {"late", "rude", "dirty", "unsafe", "slow", "bad", "terrible", "smell", "wait", "1/5"}

    def classify(self, text: str) -> Dict[str, Any]:
        text_lower = text.lower()
        pos_count = sum(1 for word in self.positive_keywords if word in text_lower)
        neg_count = sum(1 for word in self.negative_keywords if word in text_lower)

        if pos_count > neg_count and pos_count > 0:
            sentiment = 'positive'
        elif neg_count > pos_count and neg_count > 0:
            sentiment = 'negative'
        else:
            sentiment = 'neutral'

        score = SENTIMENT_SCORE_MAP.get(sentiment, 3.0)
        score += random.uniform(-0.2, 0.2)
        score = max(1.0, min(5.0, score))

        return {
            'sentiment': sentiment,
            'score': round(score, 2)
        }

class InMemoryMetricRepository(IMetricRepository):
    """Simulates a database (e.g., Redis) for quick metric lookups."""
    def __init__(self):
        self._metrics_db: Dict[str, Dict[str, Any]] = {}

    def get_metrics(self, driver_id: str) -> Optional[Dict[str, Any]]:
        return self._metrics_db.get(driver_id, None)

    def update_metrics(self, driver_id: str, new_metrics: Dict[str, Any]):
        self._metrics_db[driver_id] = new_metrics

class SentimentEngine:
    """The business logic orchestrator."""
    def __init__(self, classifier: ISentimentClassifier, repository: IMetricRepository):
        self.classifier = classifier
        self.repository = repository

    def _update_driver_metrics(self, driver_id: str, new_score: float) -> Dict[str, Any]:
        """Atomically updates the running average score."""
        current_metrics = self.repository.get_metrics(driver_id)

        if not current_metrics:
            current_metrics = {
                'total_score_sum': 0.0,
                'feedback_count': 0,
                'average_score': 3.0,
                'last_alert_timestamp': 0.0,
            }

        total_sum = current_metrics['total_score_sum'] + new_score
        count = current_metrics['feedback_count'] + 1
        new_avg = total_sum / count

        updated_metrics = {
            'total_score_sum': total_sum,
            'feedback_count': count,
            'average_score': round(new_avg, 2),
            'last_alert_timestamp': current_metrics['last_alert_timestamp']
        }

        self.repository.update_metrics(driver_id, updated_metrics)
        return updated_metrics

    def _check_and_trigger_alert(self, driver_id: str, current_metrics: Dict[str, Any]) -> bool:
        """Checks threshold and debounce time."""
        current_time = time.time()
        avg_score = current_metrics['average_score']

        is_alertable = (avg_score < ALERT_THRESHOLD)
        is_debounced = (current_time - current_metrics['last_alert_timestamp']) > ALERT_DEBOUNCE_PERIOD_SECONDS

        if is_alertable and is_debounced:
            print(f"!!! ALERT TRIGGERED !!! Driver {driver_id} dropped to {avg_score:.2f}")
            current_metrics['last_alert_timestamp'] = current_time
            self.repository.update_metrics(driver_id, current_metrics)
            return True
        elif is_alertable:
             print(f"[Info] Alert condition met for Driver {driver_id} ({avg_score:.2f}), but suppressed.")

        return False

    def process_feedback(self, driver_id: str, feedback_text: str):
        """Main processing pipeline."""
        classification_result = self.classifier.classify(feedback_text)
        new_score = classification_result['score']

        updated_metrics = self._update_driver_metrics(driver_id, new_score)
        alert_triggered = self._check_and_trigger_alert(driver_id, updated_metrics)

        return {
            "driver_id": driver_id,
            "sentiment": classification_result['sentiment'],
            "score": new_score,
            "average_score": updated_metrics['average_score'],
            "feedback_count": updated_metrics['feedback_count'],
            "alert_triggered": alert_triggered
        }

# --- 2. FASTAPI & PYDANTIC MODELS ---

# Input model (what the API expects in the request body)
class FeedbackRequest(BaseModel):
    """Data required to submit a new piece of feedback."""
    entity_type: str  # e.g., 'driver', 'trip', 'app', 'marshal'
    entity_id: str    # e.g., 'D-101', 'T-54321'
    feedback_text: str

# Output model (what the API returns)
class DriverMetricsResponse(BaseModel):
    """The real-time metrics and alert status after processing."""
    driver_id: str
    sentiment: str
    score: float
    average_score: float
    feedback_count: int
    alert_triggered: bool

# --- 3. APPLICATION INITIALIZATION ---

app = FastAPI(
    title="MoveInSync Driver Sentiment API",
    description="Real-time processing and alerting for driver feedback.",
    version="1.0.0"
)

# Initialize the core sentiment engine components
classifier = SimpleRuleBasedClassifier()
repository = InMemoryMetricRepository()
engine = SentimentEngine(classifier, repository)

# --- 4. Mock Data for Demonstration ---
# Pre-load some initial metrics for a few drivers
repository.update_metrics('D-101', {'total_score_sum': 15.0, 'feedback_count': 5, 'average_score': 3.0, 'last_alert_timestamp': 0.0})
repository.update_metrics('D-202', {'total_score_sum': 20.0, 'feedback_count': 4, 'average_score': 5.0, 'last_alert_timestamp': 0.0})
repository.update_metrics('D-303', {'total_score_sum': 10.0, 'feedback_count': 5, 'average_score': 2.0, 'last_alert_timestamp': time.time()})
print("Initial driver metrics loaded into in-memory repository.")


# --- 5. API ENDPOINTS ---

@app.post("/feedback", response_model=DriverMetricsResponse, status_code=200)
def submit_feedback(request: FeedbackRequest):
    """
    Accepts rider feedback, classifies sentiment, updates driver metrics,
    and checks for alert conditions in real-time.
    """
    if not request.feedback_text.strip():
        raise HTTPException(status_code=400, detail="Feedback text cannot be empty.")

    # NOTE: In a production system, only feedback for the 'driver' entity
    # would trigger the SentimentEngine update. Other entity feedback
    # (trip, app, marshal) would be stored separately.
    if not request.entity_id.startswith('D-'):
        # For non-driver entities, just acknowledge and store the classification
        classification = classifier.classify(request.feedback_text)
        return DriverMetricsResponse(
            driver_id=request.entity_id,
            sentiment=classification['sentiment'],
            score=classification['score'],
            average_score=3.0, # Default/irrelevant for non-driver entities
            feedback_count=1,
            alert_triggered=False
        )

    # Process Driver Feedback
    try:
        results = engine.process_feedback(request.entity_id, request.feedback_text)
        return results
    except Exception as e:
        # Log the error (e.g., failed DB connection, classification error)
        print(f"Error processing feedback: {e}")
        raise HTTPException(status_code=500, detail="Internal processing error.")

@app.get("/metrics/{driver_id}")
def get_driver_metrics(driver_id: str):
    """Retrieves the current metrics for a specific driver."""
    metrics = repository.get_metrics(driver_id)
    if not metrics:
        raise HTTPException(status_code=404, detail=f"Driver ID {driver_id} not found.")

    # We only expose the necessary response fields
    return {
        "driver_id": driver_id,
        "average_score": metrics['average_score'],
        "feedback_count": metrics['feedback_count'],
        "alert_threshold": ALERT_THRESHOLD,
        "is_alert": metrics['average_score'] < ALERT_THRESHOLD,
        "last_alert_timestamp": metrics['last_alert_timestamp']
    }

# Endpoint for health check
@app.get("/")
def health_check():
    return {"status": "ok", "message": "Sentiment Engine API is running."}

# To run this file, save it as main.py and execute:
# uvicorn main:app --reload