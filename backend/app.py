from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database setup
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///habits.db'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(os.path.dirname(__file__), 'habits.db')

db = SQLAlchemy(app)

# Habit Model
class Habit(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    frequency = db.Column(db.String(20), nullable=False)  # 'daily' or 'weekly'
    category = db.Column(db.String(50), nullable=False)
    start_date = db.Column(db.String(50), nullable=False)
    created_at = db.Column(db.String(50), nullable=False)
    
    # Relationship with habit logs
    logs = db.relationship('HabitLog', backref='habit', lazy=True)

# Habit Log Model for tracking progress
class HabitLog(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    habit_id = db.Column(db.Integer, db.ForeignKey('habit.id'), nullable=False)
    date = db.Column(db.String(50), nullable=False)
    completed = db.Column(db.Boolean, default=False)
    notes = db.Column(db.String(500))

# Create tables
with app.app_context():
    db.create_all()

@app.route('/')
def home():
    return "Habit Hero Backend is running!"

# Get all habits
@app.route('/habits', methods=['GET'])
def get_habits():
    habits = Habit.query.all()
    habits_list = []
    
    for habit in habits:
        habit_data = {
            'id': habit.id,
            'name': habit.name,
            'frequency': habit.frequency,
            'category': habit.category,
            'start_date': habit.start_date,
            'created_at': habit.created_at
        }
        habits_list.append(habit_data)
    
    return jsonify(habits_list)

# Create new habit
@app.route('/habits', methods=['POST'])
def create_habit():
    data = request.json
    
    new_habit = Habit(
        name=data['name'],
        frequency=data['frequency'],
        category=data['category'],
        start_date=data['start_date'],
        created_at=datetime.now().isoformat()
    )
    
    db.session.add(new_habit)
    db.session.commit()
    
    habit_data = {
        'id': new_habit.id,
        'name': new_habit.name,
        'frequency': new_habit.frequency,
        'category': new_habit.category,
        'start_date': new_habit.start_date,
        'created_at': new_habit.created_at
    }
    
    return jsonify(habit_data), 201

# Log habit completion
@app.route('/habits/<int:habit_id>/log', methods=['POST'])
def log_habit(habit_id):
    data = request.json
    
    # Check if log already exists for today
    today = datetime.now().strftime('%Y-%m-%d')
    existing_log = HabitLog.query.filter_by(habit_id=habit_id, date=today).first()
    
    if existing_log:
        existing_log.completed = data.get('completed', True)
        existing_log.notes = data.get('notes', '')
    else:
        new_log = HabitLog(
            habit_id=habit_id,
            date=today,
            completed=data.get('completed', True),
            notes=data.get('notes', '')
        )
        db.session.add(new_log)
    
    db.session.commit()
    return jsonify({'message': 'Habit logged successfully'})

# Get habit logs
@app.route('/habits/<int:habit_id>/logs', methods=['GET'])
def get_habit_logs(habit_id):
    logs = HabitLog.query.filter_by(habit_id=habit_id).all()
    logs_list = []
    
    for log in logs:
        log_data = {
            'id': log.id,
            'date': log.date,
            'completed': log.completed,
            'notes': log.notes
        }
        logs_list.append(log_data)
    
    return jsonify(logs_list)

# Delete habit
@app.route('/habits/<int:habit_id>', methods=['DELETE'])
def delete_habit(habit_id):
    habit = Habit.query.get(habit_id)
    
    if habit:
        # Delete associated logs first
        HabitLog.query.filter_by(habit_id=habit_id).delete()
        db.session.delete(habit)
        db.session.commit()
        return jsonify({'message': 'Habit deleted successfully'})
    else:
        return jsonify({'error': 'Habit not found'}), 404

# Analytics endpoints
@app.route('/habits/<int:habit_id>/analytics', methods=['GET'])
def get_habit_analytics(habit_id):
    habit = Habit.query.get(habit_id)
    if not habit:
        return jsonify({'error': 'Habit not found'}), 404
    
    logs = HabitLog.query.filter_by(habit_id=habit_id).all()
    
    # Calculate analytics
    total_logs = len(logs)
    completed_logs = len([log for log in logs if log.completed])
    success_rate = (completed_logs / total_logs * 100) if total_logs > 0 else 0
    
    # Calculate current streak
    current_streak = calculate_current_streak(logs)
    
    # Calculate best streak
    best_streak = calculate_best_streak(logs)
    
    analytics = {
        'total_logs': total_logs,
        'completed_logs': completed_logs,
        'success_rate': round(success_rate, 1),
        'current_streak': current_streak,
        'best_streak': best_streak
    }
    
    return jsonify(analytics)

def calculate_current_streak(logs):
    """Calculate current consecutive days of completed habits"""
    if not logs:
        return 0
    
    # Sort logs by date descending
    sorted_logs = sorted(logs, key=lambda x: x.date, reverse=True)
    
    streak = 0
    today = datetime.now().strftime('%Y-%m-%d')
    
    for log in sorted_logs:
        if log.completed:
            streak += 1
        else:
            break
    
    return streak

def calculate_best_streak(logs):
    """Calculate the longest streak of completed habits"""
    if not logs:
        return 0
    
    # Sort logs by date ascending
    sorted_logs = sorted(logs, key=lambda x: x.date)
    
    best_streak = 0
    current_streak = 0
    
    for log in sorted_logs:
        if log.completed:
            current_streak += 1
            best_streak = max(best_streak, current_streak)
        else:
            current_streak = 0
    
    return best_streak

# Get all analytics for dashboard
@app.route('/analytics/overview', methods=['GET'])
def get_overview_analytics():
    habits = Habit.query.all()
    total_habits = len(habits)
    
    all_logs = HabitLog.query.all()
    total_completions = len([log for log in all_logs if log.completed])
    
    # Category breakdown
    categories = {}
    for habit in habits:
        category = habit.category
        if category not in categories:
            categories[category] = 0
        categories[category] += 1
    
    overview = {
        'total_habits': total_habits,
        'total_completions': total_completions,
        'categories': categories
    }
    
    return jsonify(overview)

# AI Feature: Suggest new habits
@app.route('/suggestions', methods=['GET'])
def get_suggestions():
    habits = Habit.query.all()
    
    if not habits:
        # Default suggestions for new users
        return jsonify([
            {"name": "Morning Meditation", "category": "health", "reason": "Great for mental clarity"},
            {"name": "Daily Reading", "category": "learning", "reason": "Expand your knowledge"},
            {"name": "Evening Walk", "category": "health", "reason": "Perfect for relaxation"}
        ])
    
    # Analyze existing habits to make suggestions
    categories = [habit.category for habit in habits]
    
    suggestions = []
    
    # Suggest complementary habits
    if 'health' in categories:
        suggestions.append({
            "name": "Drink 8 glasses of water",
            "category": "health", 
            "reason": "Complements your health habits"
        })
    
    if 'work' in categories:
        suggestions.append({
            "name": "Plan next day",
            "category": "productivity",
            "reason": "Improves work efficiency"
        })
    
    if 'learning' in categories:
        suggestions.append({
            "name": "Practice typing",
            "category": "learning",
            "reason": "Enhances your learning routine"
        })
    
    # Add some general suggestions
    general_suggestions = [
        {"name": "Digital detox hour", "category": "health", "reason": "Reduce screen time"},
        {"name": "Learn a new language", "category": "learning", "reason": "Boost cognitive skills"},
        {"name": "Weekly review", "category": "productivity", "reason": "Track your progress"}
    ]
    
    suggestions.extend(general_suggestions[:2])  # Add 2 general suggestions
    
    return jsonify(suggestions)

if __name__ == '__main__':
    app.run(debug=True)