# Smart Timetable Scheduler

## Project Overview
A comprehensive web-based timetable optimization platform for colleges and universities. The system provides real-time timetable generation, management, and optimization using advanced constraint programming algorithms.

## 🚀 Features

### ✅ **Core Functionality**
- **Login System**: Secure authentication for authorized personnel
- **Multiple Timetable Options**: Generate and compare multiple optimized timetables
- **Review & Approval Workflow**: Competent authorities can review and approve timetables
- **Smart Suggestions**: AI-powered recommendations for rearrangements
- **Multi-Department Support**: Handle multiple departments and shifts
- **Real-Time Updates**: Live updates via WebSocket connections

### ✅ **Advanced Features**
- **Constraint-Based Optimization**: Uses OR-Tools CP-SAT solver
- **Real-Time Collaboration**: Multiple users can work simultaneously
- **Export Capabilities**: PDF and Excel export options
- **Responsive Design**: Modern, mobile-friendly interface
- **Live Notifications**: Real-time status updates

## 🛠️ Technologies Used

### **Backend:**
- Django 5.2.6 with Django REST Framework
- MySQL Database (production-ready)
- Django Channels for WebSocket support
- Redis for real-time messaging
- OR-Tools for optimization algorithms
- JWT Authentication

### **Frontend:**
- React 18 with TypeScript
- Vite for fast development
- Tailwind CSS for styling
- Framer Motion for animations
- Real-time WebSocket connections

## 📋 Prerequisites
- Python 3.8+
- Node.js 16+
- MySQL 8.0+
- Redis server
- Git

## 🚀 Quick Start

### **Option 1: Automated Setup (Recommended)**
```bash
# 1. Install MySQL and Redis
# 2. Update MySQL password in setup_database.py if needed
# 3. Run the setup script
python setup_database.py
```

### **Option 2: Manual Setup**

#### **1. Database Setup**
```bash
# Start MySQL server
# Create database
mysql -u root -p
CREATE DATABASE sih_timetable_db;
```

#### **2. Backend Setup**
```bash
cd backend

# Create virtual environment
python -m venv .venv
# Windows:
.venv\Scripts\activate
# macOS/Linux:
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Start Redis (in another terminal)
redis-server

# Start backend server
python run_server.py
```

#### **3. Frontend Setup**
```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm run dev
```

## 🔑 Default Login Credentials
- **Username**: admin
- **Password**: admin123

## 🌐 Access URLs
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:8000/api
- **Admin Panel**: http://localhost:8000/admin

## Real-Time Features Setup

### WebSocket Configuration
- Django Channels is configured for real-time updates
- Redis acts as the channel layer
- Frontend connects via Socket.io

### Background Tasks
- Timetable generation runs asynchronously via Celery
- Redis serves as the message broker
- Tasks can be monitored and results retrieved

## API Endpoints

### Faculty Management
- `GET/POST /api/faculty/` - List/Create faculty
- `GET/PUT/DELETE /api/faculty/{id}/` - Retrieve/Update/Delete faculty

### Classroom Management
- `GET/POST /api/classrooms/` - List/Create classrooms
- `GET/PUT/DELETE /api/classrooms/{id}/` - Retrieve/Update/Delete classrooms

### Subject Management
- `GET/POST /api/subjects/` - List/Create subjects
- `GET/PUT/DELETE /api/subjects/{id}/` - Retrieve/Update/Delete subjects

### Batch Management
- `GET/POST /api/batches/` - List/Create batches
- `GET/PUT/DELETE /api/batches/{id}/` - Retrieve/Update/Delete batches

### Timetable Management
- `GET/POST /api/timetables/` - List/Create timetables
- `POST /api/timetables/generate/` - Generate optimized timetables
- `POST /api/timetables/{id}/approve/` - Approve timetable
- `POST /api/timetables/{id}/reject/` - Reject timetable

## Development

### Running Tests
```bash
# Backend tests
cd backend
python manage.py test

# Frontend tests
cd frontend
npm test
```

### Code Formatting
```bash
# Backend (if black is installed)
black .

# Frontend
cd frontend
npm run lint
```

## Deployment

### Backend Deployment
1. Set `DEBUG = False` in settings.py
2. Configure production database
3. Set up Redis in production
4. Use gunicorn or similar WSGI server
5. Configure Celery with production broker

### Frontend Deployment
1. Build production bundle: `npm run build`
2. Serve static files from `dist/` directory
3. Configure API base URL for production

## Contributing
1. Fork the repository
2. Create a feature branch
3. Make changes and test thoroughly
4. Submit a pull request

## License
This project is licensed under the MIT License.
