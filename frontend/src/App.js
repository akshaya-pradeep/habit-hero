import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Analytics from './components/Analytics';
import Suggestions from './components/suggestions';
import './App.css';

function App() {
  const [habits, setHabits] = useState([]);
  const [selectedHabit, setSelectedHabit] = useState(null);
  const [habitLogs, setHabitLogs] = useState([]);
  const [newHabit, setNewHabit] = useState({
    name: '',
    frequency: 'daily',
    category: 'health',
    start_date: new Date().toISOString().split('T')[0]
  });
  const [newLog, setNewLog] = useState({
    completed: true,
    notes: ''
  });
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Load habits when component mounts
  useEffect(() => {
    fetchHabits();
  }, []);

  const fetchHabits = async () => {
    try {
      const response = await axios.get('http://localhost:5000/habits');
      setHabits(response.data);
    } catch (error) {
      console.error('Error fetching habits:', error);
    }
  };

  const fetchHabitLogs = async (habitId) => {
    try {
      const response = await axios.get(`http://localhost:5000/habits/${habitId}/logs`);
      setHabitLogs(response.data);
    } catch (error) {
      console.error('Error fetching habit logs:', error);
    }
  };

  const createHabit = async (habitData) => {
    try {
      await axios.post('http://localhost:5000/habits', habitData);
      fetchHabits(); // Refresh the list
      return true;
    } catch (error) {
      console.error('Error creating habit:', error);
      return false;
    }
  };

  const handleCreateHabit = async (e) => {
    e.preventDefault();
    const success = await createHabit(newHabit);
    if (success) {
      setNewHabit({
        name: '',
        frequency: 'daily',
        category: 'health',
        start_date: new Date().toISOString().split('T')[0]
      });
    }
  };

  // Add this function to handle adding suggestions
  const handleAddSuggestion = async (suggestion) => {
    const habitData = {
      name: suggestion.name,
      frequency: 'daily',
      category: suggestion.category,
      start_date: new Date().toISOString().split('T')[0]
    };
    
    const success = await createHabit(habitData);
    if (success) {
      alert(`Added "${suggestion.name}" to your habits!`);
    }
  };

  const logHabit = async (habitId) => {
    try {
      await axios.post(`http://localhost:5000/habits/${habitId}/log`, newLog);
      setNewLog({ completed: true, notes: '' });
      alert('Habit logged successfully!');
      if (selectedHabit?.id === habitId) {
        fetchHabitLogs(habitId);
      }
    } catch (error) {
      console.error('Error logging habit:', error);
    }
  };

  const deleteHabit = async (habitId) => {
    if (window.confirm('Are you sure you want to delete this habit?')) {
      try {
        await axios.delete(`http://localhost:5000/habits/${habitId}`);
        fetchHabits();
        if (selectedHabit?.id === habitId) {
          setSelectedHabit(null);
          setHabitLogs([]);
        }
      } catch (error) {
        console.error('Error deleting habit:', error);
      }
    }
  };

  const handleInputChange = (e) => {
    setNewHabit({
      ...newHabit,
      [e.target.name]: e.target.value
    });
  };

  const handleLogChange = (e) => {
    setNewLog({
      ...newLog,
      [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value
    });
  };

  const selectHabit = (habit) => {
    setSelectedHabit(habit);
    fetchHabitLogs(habit.id);
  };

  const calculateStreak = (logs) => {
    // Simple streak calculation (you can enhance this later)
    const completedLogs = logs.filter(log => log.completed);
    return completedLogs.length;
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>🚀 Habit Hero</h1>
        <p>Build better routines and stay consistent</p>
      </header>

      <div className="container">
        {/* Add Habit Form */}
        <section className="add-habit">
          <h2>Add New Habit</h2>
          <form onSubmit={handleCreateHabit}>
            <input
              type="text"
              name="name"
              placeholder="Habit name (e.g., Morning Exercise)"
              value={newHabit.name}
              onChange={handleInputChange}
              required
            />
            
            <select 
              name="frequency" 
              value={newHabit.frequency} 
              onChange={handleInputChange}
            >
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
            </select>
            
            <select 
              name="category" 
              value={newHabit.category} 
              onChange={handleInputChange}
            >
              <option value="health">Health</option>
              <option value="work">Work</option>
              <option value="learning">Learning</option>
              <option value="productivity">Productivity</option>
            </select>
            
            <input
              type="date"
              name="start_date"
              value={newHabit.start_date}
              onChange={handleInputChange}
            />
            
            <button type="submit">Add Habit</button>
          </form>
        </section>

        {/* AI Suggestions */}
        <section className="suggestions-section">
          <button 
            onClick={() => setShowSuggestions(!showSuggestions)}
            className="toggle-suggestions-btn"
          >
            {showSuggestions ? 'Hide' : 'Show'} AI Suggestions 🤖
          </button>
          
          {showSuggestions && (
            <Suggestions onAddSuggestion={handleAddSuggestion} />
          )}
        </section>

        {/* Analytics Dashboard */}
        <section className="analytics-section">
          <Analytics habits={habits} />
        </section>

        {/* Habits List */}
        <section className="habits-section">
          <h2>Your Habits</h2>
          {habits.length === 0 ? (
            <p className="no-habits">No habits yet. Add your first habit above! 🌟</p>
          ) : (
            <div className="habits-grid">
              {habits.map(habit => (
                <div key={habit.id} className={`habit-card ${selectedHabit?.id === habit.id ? 'selected' : ''}`}>
                  <div className="habit-header">
                    <h3 onClick={() => selectHabit(habit)} style={{cursor: 'pointer'}}>
                      {habit.name}
                    </h3>
                    <button 
                      className="delete-btn"
                      onClick={() => deleteHabit(habit.id)}
                    >
                      ×
                    </button>
                  </div>
                  <p>📅 Frequency: {habit.frequency}</p>
                  <p>🏷️ Category: {habit.category}</p>
                  <p>📅 Started: {new Date(habit.start_date).toLocaleDateString()}</p>
                  
                  {selectedHabit?.id === habit.id && (
                    <div className="habit-logging">
                      <h4>Log Progress for Today</h4>
                      <div className="log-form">
                        <label>
                          <input
                            type="checkbox"
                            name="completed"
                            checked={newLog.completed}
                            onChange={handleLogChange}
                          />
                          Completed
                        </label>
                        <textarea
                          name="notes"
                          placeholder="Add notes (optional)"
                          value={newLog.notes}
                          onChange={handleLogChange}
                          rows="2"
                        />
                        <button 
                          onClick={() => logHabit(habit.id)}
                          className="log-btn"
                        >
                          Log Progress
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Habit Logs */}
        {selectedHabit && (
          <section className="logs-section">
            <h2>Progress for {selectedHabit.name}</h2>
            <div className="stats">
              <div className="stat-card">
                <h3>Current Streak</h3>
                <p>{calculateStreak(habitLogs)} days</p>
              </div>
              <div className="stat-card">
                <h3>Total Logs</h3>
                <p>{habitLogs.length}</p>
              </div>
            </div>
            
            <div className="logs-list">
              <h3>Recent Activity</h3>
              {habitLogs.length === 0 ? (
                <p>No activity yet. Start logging your progress!</p>
              ) : (
                <div className="logs-grid">
                  {habitLogs.map(log => (
                    <div key={log.id} className={`log-card ${log.completed ? 'completed' : 'missed'}`}>
                      <p><strong>Date:</strong> {new Date(log.date).toLocaleDateString()}</p>
                      <p><strong>Status:</strong> {log.completed ? '✅ Completed' : '❌ Missed'}</p>
                      {log.notes && <p><strong>Notes:</strong> {log.notes}</p>}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

export default App;