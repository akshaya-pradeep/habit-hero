import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './suggestions.css';

function Suggestions({ onAddSuggestion }) {
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchSuggestions();
  }, []);

  const fetchSuggestions = async () => {
    try {
      const response = await axios.get('http://localhost:5000/suggestions');
      setSuggestions(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setLoading(false);
    }
  };

  const handleAddSuggestion = (suggestion) => {
    onAddSuggestion(suggestion);
    // Remove the added suggestion from the list
    setSuggestions(suggestions.filter(s => s.name !== suggestion.name));
  };

  if (loading) {
    return <div className="suggestions-loading">Loading suggestions... 🤖</div>;
  }

  return (
    <div className="suggestions">
      <h3>💡 AI Habit Suggestions</h3>
      <p className="suggestions-subtitle">Based on your current habits</p>
      
      <div className="suggestions-grid">
        {suggestions.map((suggestion, index) => (
          <div key={index} className="suggestion-card">
            <h4>{suggestion.name}</h4>
            <p className="suggestion-category">🏷️ {suggestion.category}</p>
            <p className="suggestion-reason">💡 {suggestion.reason}</p>
            <button 
              onClick={() => handleAddSuggestion(suggestion)}
              className="add-suggestion-btn"
            >
              Add to My Habits
            </button>
          </div>
        ))}
      </div>
      
      {suggestions.length === 0 && (
        <p className="no-suggestions">No more suggestions for now. Great job building habits! 🎉</p>
      )}
    </div>
  );
}

export default Suggestions;