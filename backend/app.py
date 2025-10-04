from flask import Flask, jsonify, request
from flask_cors import CORS
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
import os

app = Flask(__name__)
CORS(app)

# Database setup
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///habits.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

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

if __name__ == '__main__':
    app.run(debug=True)