# 🎯 InterviewAI - AI-Powered Interview Preparation Platform

A comprehensive interview preparation platform powered by Google's Gemini AI, featuring personalized coaching, mock interviews, and study plans.

## ✨ Features

### 🤖 AI-Powered Analysis
- **Profile Evaluation**: Get personalized readiness scores and improvement suggestions
- **Resume Generation**: Create ATS-friendly resumes tailored to your target role
- **Study Plans**: Personalized roadmaps with real resource links and timelines

### 🎭 Mock Interview System
- **AI Personas**: 5 different interviewer personalities (Friendly, Technical, HR, Challenger, System Design)
- **Voice Mode**: Speech-to-text answers and AI voice questions
- **Real-time Evaluation**: Instant feedback with scoring and improvement areas
- **Performance Analytics**: Track progress and readiness over time

### 📚 Practice & Learning
- **Q&A Practice**: Generate questions based on your profile and weaknesses
- **Reverse Interview**: Ask AI how to answer specific interview questions
- **Interactive Learning**: Ideal answers, evaluation criteria, and key points

### 🎨 Modern UI/UX
- **Responsive Design**: Works on desktop, tablet, and mobile
- **Dark Theme**: Easy on the eyes for long study sessions
- **Real-time Updates**: Live progress tracking and instant feedback
- **Loading Animations**: Engaging rotating messages during AI processing

## 🛠️ Tech Stack

### Frontend
- **React 18** with Vite for fast development
- **Tailwind CSS** for responsive styling
- **Zustand** for state management
- **Axios** for API communication
- **Lucide React** for icons

### Backend
- **FastAPI** for high-performance API
- **PostgreSQL** with AsyncPG for database
- **SQLAlchemy** for ORM
- **Google Gemini AI** for intelligent responses
- **JWT Authentication** for secure sessions

### AI Integration
- **Dual API Key System** for load distribution
- **Gemini 2.5 Flash Lite** for optimal performance
- **Structured JSON Responses** for consistent data
- **Retry Logic** with exponential backoff

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ and npm
- Python 3.9+
- PostgreSQL 12+
- Google Gemini API keys

### 1. Clone Repository
```bash
git clone <your-repo-url>
cd InterviewAI
```

### 2. Backend Setup
```bash
cd backend
pip install -r requirements.txt

# Copy and configure environment
cp .env.example .env
# Edit .env with your API keys and database credentials

# Start backend
python -m uvicorn main:app --host 127.0.0.1 --port 8001 --reload
```

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

### 4. Database Setup
Create PostgreSQL database:
```sql
CREATE DATABASE interviewai_db;
```

The application will automatically create tables on first run.

## 🔑 API Keys Setup

1. **Get Gemini API Keys**:
   - Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Create 2 API keys for load distribution
   - Add to `.env` file

2. **Configure Database**:
   - Install PostgreSQL
   - Create database and user
   - Update `DATABASE_URL` in `.env`

## 📱 Usage

### Profile Setup
1. Complete your profile with skills, experience, and target role
2. Get AI evaluation with readiness score and suggestions
3. View personalized strengths and improvement areas

### Mock Interviews
1. Choose from 5 AI interviewer personas
2. Select question count (2-3 recommended)
3. Enable voice mode for realistic experience
4. Get detailed performance analysis

### Study Planning
1. Select preparation timeline (2 weeks to 3 months)
2. Get personalized study roadmap
3. Access curated resources with direct links
4. Track progress through milestones

### Practice Sessions
1. Generate questions based on your weaknesses
2. Practice with ideal answers and evaluation criteria
3. Use reverse interview mode for specific questions
4. Build confidence through repetition

## 🎯 Key Optimizations

### Performance
- **Reduced Question Count**: Default 2 questions for faster generation
- **Optimized Prompts**: Shorter, focused AI responses
- **Model Selection**: Gemini 2.5 Flash Lite for speed
- **Timeout Management**: 60s timeout with retry logic

### User Experience
- **Rotating Loading Messages**: Engaging feedback during processing
- **Full-width Layout**: Maximized screen real estate
- **Responsive Grid**: Adapts to all screen sizes
- **Error Handling**: Graceful fallbacks and user-friendly messages

### Security
- **Environment Variables**: All secrets in .env files
- **JWT Authentication**: Secure session management
- **Input Validation**: Comprehensive request validation
- **API Rate Limiting**: Built-in retry mechanisms

## 🏗️ Architecture

```
Frontend (React + Vite)
    ↓ HTTP/JSON
Backend (FastAPI)
    ↓ SQL
Database (PostgreSQL)
    ↓ API Calls
Gemini AI (Google)
```

### Key Components
- **Profile System**: User data and evaluation storage
- **Mock Interview Engine**: Question generation and evaluation
- **Study Plan Generator**: Personalized learning paths
- **Authentication**: JWT-based user sessions
- **State Management**: Persistent user progress

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **Google Gemini AI** for powerful language models
- **FastAPI** for excellent Python web framework
- **React Team** for the amazing frontend library
- **Tailwind CSS** for beautiful, responsive design

---

**Built with ❤️ for interview success** 🚀