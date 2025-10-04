import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Analytics.css';

function Analytics({ habits }) {
  const [overview, setOverview] = useState(null);
  const [habitAnalytics, setHabitAnalytics] = useState({});

  useEffect(() => {
    fetchOverview();
    fetchAllHabitAnalytics();
  }, [habits]);

  const fetchOverview = async () => {
    try {
      const response = await axios.get('http://localhost:5000/analytics/overview');
      setOverview(response.data);
    } catch (error) {
      console.error('Error fetching overview:', error);
    }
  };

  const fetchAllHabitAnalytics = async () => {
    const analytics = {};
    for (const habit of habits) {
      try {
        const response = await axios.get(`http://localhost:5000/habits/${habit.id}/analytics`);
        analytics[habit.id] = response.data;
      } catch (error) {
        console.error(`Error fetching analytics for habit ${habit.id}:`, error);
      }
    }
    setHabitAnalytics(analytics);
  };

  if (!overview) {
    return <div className="analytics-loading">Loading analytics...</div>;
  }

  return (
    <div className="analytics">
      <h2>📊 Your Progress Overview</h2>
      
      {/* Overview Stats */}
      <div className="overview-stats">
        <div className="overview-card">
          <h3>Total Habits</h3>
          <p className="stat-number">{overview.total_habits}</p>
        </div>
        <div className="overview-card">
          <h3>Total Completions</h3>
          <p className="stat-number">{overview.total_completions}</p>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="category-breakdown">
        <h3>Habits by Category</h3>
        <div className="categories-grid">
          {Object.entries(overview.categories).map(([category, count]) => (
            <div key={category} className="category-card">
              <span className="category-name">{category}</span>
              <span className="category-count">{count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Individual Habit Analytics */}
      <div className="habits-analytics">
        <h3>Habit Performance</h3>
        <div className="analytics-grid">
          {habits.map(habit => {
            const analytics = habitAnalytics[habit.id];
            if (!analytics) return null;

            return (
              <div key={habit.id} className="analytics-card">
                <h4>{habit.name}</h4>
                <div className="analytics-stats">
                  <div className="analytics-stat">
                    <span>Success Rate</span>
                    <div className="progress-bar">
                      <div 
                        className="progress-fill"
                        style={{ width: `${analytics.success_rate}%` }}
                      ></div>
                    </div>
                    <span>{analytics.success_rate}%</span>
                  </div>
                  <div className="analytics-stat">
                    <span>Current Streak</span>
                    <span className="streak">{analytics.current_streak} 🔥</span>
                  </div>
                  <div className="analytics-stat">
                    <span>Best Streak</span>
                    <span className="streak">{analytics.best_streak} ⭐</span>
                  </div>
                  <div className="analytics-stat">
                    <span>Total Logs</span>
                    <span>{analytics.total_logs}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default Analytics;