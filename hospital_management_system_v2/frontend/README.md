# Frontend - Hospital Management System

Vue.js 3 frontend application for the Hospital Management System.

## Features

### Authentication
- User login (Admin, Doctor, Patient)
- Patient registration
- JWT token-based authentication
- Auto-logout on token expiration

### Admin Dashboard
- **Statistics Overview**: Total doctors, patients, appointments, upcoming appointments
- **Doctors Management**: 
  - View all doctors
  - Create new doctor
  - Edit doctor details
  - Delete doctor (soft delete)
- **Patients Management**:
  - View all patients
  - Edit patient details
  - Delete patient (soft delete)
- **Appointments**:
  - View all appointments
  - Filter by status (Booked, Completed, Cancelled)
  - Filter by date
- **Search**:
  - Search doctors, patients, and departments
  - Filter by type

### Doctor Dashboard
- **Appointments**:
  - View all appointments
  - Update appointment status
  - Add treatment details (diagnosis, prescription, medicines, notes)
  - Mark appointments as completed
  - Cancel appointments
- **Availability**:
  - Set availability for next 7 days
  - Configure morning and evening slots
- **Patients**:
  - View assigned patients
  - View patient treatment history

### Patient Dashboard
- **Departments**:
  - Browse all departments
  - View department details
  - View doctors in each department
- **Appointments**:
  - View all appointments
  - Book new appointments
  - Cancel booked appointments
  - Filter by status
- **Treatment History**:
  - View all completed appointments
  - See diagnosis, prescriptions, and notes
  - Export history as CSV
- **Profile**:
  - View profile information
  - Update profile details

## File Structure

```
frontend/
├── index.html          # Main HTML file
├── js/
│   ├── api.js          # API service with all endpoints
│   ├── components.js   # Vue components (Admin, Doctor, Patient dashboards)
│   └── main.js         # Main Vue application
└── README.md
```

## Setup

1. **Start the backend server** (from backend directory):
   ```bash
   cd backend
   python3 app.py
   ```
   Backend should run on `http://localhost:5001`

2. **Start a local web server** (from frontend directory):
   ```bash
   cd frontend
   python3 -m http.server 8080
   ```
   Or use any other static file server.

3. **Open in browser**:
   ```
   http://localhost:8080
   ```

## Default Credentials

- **Admin**: 
  - Username: `admin`
  - Password: `admin123`

## API Configuration

The API base URL is configured in `js/api.js`:
```javascript
const API_BASE_URL = 'http://localhost:5001/api';
```

If your backend runs on a different port, update this constant.

## Technologies Used

- **Vue.js 3** (via CDN)
- **Bootstrap 5.3.0** (for styling)
- **Axios** (for HTTP requests)

## Features Implemented

✅ Role-based dashboards
✅ CRUD operations for all entities
✅ Appointment booking and management
✅ Treatment history tracking
✅ Search functionality
✅ Form validation
✅ Error handling
✅ Responsive design
✅ Modal dialogs for forms
✅ Real-time data updates

## Browser Compatibility

- Chrome/Edge (recommended)
- Firefox
- Safari
- Opera

## Notes

- All API calls include JWT authentication automatically
- Tokens are stored in localStorage
- Auto-logout on 401 (unauthorized) responses
- Forms include HTML5 validation
- Bootstrap modals for create/edit operations




