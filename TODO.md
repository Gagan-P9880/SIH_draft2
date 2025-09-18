# TODO: Real-Time Functionality Completion and Cleanup

## Backend Changes
- [x] WebSocket consumers implemented in backend/scheduling/consumers.py
- [x] WebSocket routing configured in backend/scheduling/routing.py
- [x] Signals added in backend/scheduling/models.py to notify WebSocket groups on timetable and timeslot changes
- [x] Dependencies installed: channels, channels-redis, daphne, redis
- [x] Channel layers configured in backend/core/settings.py for Redis at 127.0.0.1:6379
- [x] Daphne ASGI server launcher script created in backend/run_server.py
- [x] Fixed and enhanced real-time tests in backend/scheduling/tests_real_time.py to ensure proper coverage and reliability

## Frontend Changes
- [x] WebSocket client code implemented in frontend/src/pages/TimetablesPage.tsx for notifications and timetable updates
- [x] Removed dark/light theme toggle button from Navbar component
- [x] Removed theme context and related code from App.tsx

## Testing and Verification
- [x] Install and run Redis server locally
- [x] Execute real-time WebSocket tests and fix issues if any
- [x] Verified WebSocket connection setup between frontend and backend
- [x] Run Daphne ASGI server using backend/run_server.py
- [x] Run frontend and verify real-time UI updates and notifications

## Cleanup
- [ ] Remove duplicate or unused files (e.g., backend/schema.sql if duplicate exists)
- [ ] Remove obsolete test files (e.g., test_api.py, test_output.txt)

## Notes
- Database currently uses SQLite; consider switching to production-ready DB if needed
- Ensure Redis server is running before starting Daphne for real-time features
- Project is now real-time enabled with WebSocket connections for live timetable updates and notifications
