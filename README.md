🚀 Habit Hero
A full-stack habit tracker application to build better routines and stay consistent.

🌟 Features
Core Features
Create & Manage Habits - Add habits with name, frequency (daily/weekly), category, and start date

Track Progress - Daily check-ins with completion status and optional notes

Habit Analytics - View streaks, success rates, and performance metrics

Category Organization - Organize habits by health, work, learning, productivity

Advanced Features
AI-Powered Suggestions - Get smart habit recommendations based on your current habits

Progress Dashboard - Visual analytics with progress bars and statistics

Streak Tracking - Current and best streak calculations

Responsive Design - Works seamlessly on desktop and mobile devices

🛠️ Tech Stack
Frontend
React.js - Modern UI components and state management

Axios - HTTP client for API communication

CSS3 - Responsive design with gradients and animations

Backend
Python Flask - RESTful API server

SQLAlchemy - ORM for database operations

SQLite - Lightweight database (can be upgraded to PostgreSQL)

Development Tools
Git - Version control

VS Code - Development environment

📦 Installation & Setup
Prerequisites
Python 3.8+

Node.js 14+

Git

Backend Setup
Navigate to backend directory:
cd backend

Install Python dependencies:
pip install flask flask-cors flask-sqlalchemy

Run the backend server:
python app.py

Backend will run on http://localhost:5000

Frontend Setup
Open a new terminal and navigate to frontend directory:
cd frontend

Install Node.js dependencies:
npm install

Start the React development server:
npm start

Expected Output:
Compiled successfully!
You can now view frontend in the browser.
Local: http://localhost:3000

The frontend will automatically open in your browser at http://localhost:3000

✅ Verify Setup
Backend running on http://localhost:5000

Frontend running on http://localhost:3000

Both terminals should remain open while using the application

🎯 Usage
Adding Habits
Fill out the "Add New Habit" form at the top of the page

Enter habit name (e.g., "Morning Exercise")

Select frequency (Daily or Weekly)

Choose a category (Health, Work, Learning, or Productivity)

Set start date (defaults to today)

Click "Add Habit" to save

Tracking Progress
Click on any habit card to select it

Check "Completed" if you did the habit today

Add optional notes about your progress

Click "Log Progress" to save your entry

Using AI Suggestions
Click "Show AI Suggestions" button

Browse suggested habits with reasons why they're recommended

Click "Add to My Habits" to instantly add any suggestion

Click "Hide AI Suggestions" when done

Viewing Analytics
Progress Overview - See total habits and completions

Category Breakdown - View how habits are distributed

Habit Performance - Individual success rates and streaks

Progress Bars - Visual representation of your success rates

Managing Habits
Click the "×" button on any habit card to delete it

View recent activity in the logs section when a habit is selected

Track streaks in the analytics dashboard

📊 API Endpoints
Habits
GET /habits - Get all habits

POST /habits - Create new habit

DELETE /habits/<id> - Delete habit

Progress Tracking
POST /habits/<id>/log - Log habit completion

GET /habits/<id>/logs - Get habit logs

Analytics
GET /habits/<id>/analytics - Get habit analytics

GET /analytics/overview - Get overview statistics

AI Features
GET /suggestions - Get AI-powered habit suggestions

🗂️ Project Structure
habit-hero/
├── backend/
│ ├── app.py
│ ├── requirements.txt
│ └── habits.db
├── frontend/
│ ├── public/
│ ├── src/
│ │ ├── components/
│ │ │ ├── Analytics.js
│ │ │ ├── Analytics.css
│ │ │ ├── Suggestions.js
│ │ │ └── Suggestions.css
│ │ ├── App.js
│ │ ├── App.css
│ │ └── index.js
│ ├── package.json
│ └── package-lock.json
├── .gitignore
└── README.md

🔧 Troubleshooting
Common Issues
Backend not starting: Check if Python and dependencies are installed

Frontend not starting: Verify Node.js installation and run npm install

Connection issues: Ensure both servers are running on correct ports

Database issues: Delete habits.db and restart backend to recreate

Reset Application
Stop both servers (Ctrl+C)

Delete backend/habits.db

Restart both servers

Database will be recreated automatically

🚀 Deployment
Backend Deployment
Create Procfile with: web: python app.py

Deploy to Railway, Heroku, or similar platforms

Frontend Deployment
Build project: npm run build

Deploy build folder to Vercel, Netlify, or similar platforms

📝 Assessment Requirements Checklist
✅ Frontend: ReactJS with dashboard and forms

✅ Backend: Python Flask with REST API

✅ Database: SQLite with SQLAlchemy

✅ Create habits with all required fields

✅ Track progress with check-ins and notes

✅ View analytics: streaks, success rates, statistics

✅ Categorize habits by type

✅ AI Features: Smart habit suggestions

✅ GitHub repo with commit history

✅ README with setup instructions

✅ Clean UI/UX with responsive design

👨‍💻 Developer
Akshaya
Full Stack Engineer
