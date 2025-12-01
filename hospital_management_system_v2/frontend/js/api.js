/**
 * API Service for Hospital Management System
 */
const API_BASE_URL = 'http://localhost:5001/api';

// Create axios instance with default config
const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Request interceptor to add JWT token
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor to handle errors
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Token expired or invalid
            localStorage.removeItem('access_token');
            localStorage.removeItem('current_user');
            window.location.reload();
        }
        return Promise.reject(error);
    }
);

// API Methods
const apiService = {
    // Auth endpoints
    login: (username, password) => {
        return api.post('/auth/login', { username, password });
    },
    
    register: (userData) => {
        return api.post('/auth/register', userData);
    },
    
    getCurrentUser: () => {
        return api.get('/auth/me');
    },
    
    // Admin endpoints
    getAdminDashboard: () => {
        return api.get('/admin/dashboard');
    },
    
    getDoctors: () => {
        return api.get('/admin/doctors');
    },
    
    createDoctor: (doctorData) => {
        return api.post('/admin/doctors', doctorData);
    },
    
    updateDoctor: (doctorId, doctorData) => {
        return api.put(`/admin/doctors/${doctorId}`, doctorData);
    },
    
    deleteDoctor: (doctorId) => {
        return api.delete(`/admin/doctors/${doctorId}`);
    },
    
    getPatients: () => {
        return api.get('/admin/patients');
    },
    
    getPatient: (patientId) => {
        return api.get(`/admin/patients/${patientId}`);
    },
    
    updatePatient: (patientId, patientData) => {
        return api.put(`/admin/patients/${patientId}`, patientData);
    },
    
    deletePatient: (patientId) => {
        return api.delete(`/admin/patients/${patientId}`);
    },
    
    getAppointments: (filters = {}) => {
        return api.get('/admin/appointments', { params: filters });
    },
    
    search: (query, type = 'all') => {
        return api.get('/admin/search', { params: { q: query, type } });
    },
    
    getDepartments: () => {
        return api.get('/admin/departments');
    },
    
    // Doctor endpoints
    getDoctorDashboard: () => {
        return api.get('/doctor/dashboard');
    },
    
    getDoctorAppointments: (filters = {}) => {
        return api.get('/doctor/appointments', { params: filters });
    },
    
    getDoctorAppointment: (appointmentId) => {
        return api.get(`/doctor/appointments/${appointmentId}`);
    },
    
    updateAppointment: (appointmentId, data) => {
        return api.put(`/doctor/appointments/${appointmentId}`, data);
    },
    
    completeAppointment: (appointmentId) => {
        return api.post(`/doctor/appointments/${appointmentId}/complete`);
    },
    
    cancelDoctorAppointment: (appointmentId) => {
        return api.post(`/doctor/appointments/${appointmentId}/cancel`);
    },
    
    getAvailability: () => {
        return api.get('/doctor/availability');
    },
    
    updateAvailability: (availabilityData) => {
        return api.post('/doctor/availability', availabilityData);
    },
    
    getPatientHistory: (patientId) => {
        return api.get(`/doctor/patients/${patientId}/history`);
    },
    
    // Patient endpoints
    getPatientDashboard: () => {
        return api.get('/patient/dashboard');
    },
    
    getDepartments: () => {
        return api.get('/patient/departments');
    },
    
    getDepartmentDetails: (departmentId) => {
        return api.get(`/patient/departments/${departmentId}`);
    },
    
    getDoctorDetails: (doctorId) => {
        return api.get(`/patient/doctors/${doctorId}`);
    },
    
    getDoctorAvailability: (doctorId) => {
        return api.get(`/patient/doctors/${doctorId}/availability`);
    },
    
    bookAppointment: (appointmentData) => {
        return api.post('/patient/appointments', appointmentData);
    },
    
    getPatientAppointments: (filters = {}) => {
        return api.get('/patient/appointments', { params: filters });
    },
    
    cancelAppointment: (appointmentId) => {
        return api.post(`/patient/appointments/${appointmentId}/cancel`);
    },
    
    getPatientHistory: () => {
        return api.get('/patient/history');
    },
    
    getPatientProfile: () => {
        return api.get('/patient/profile');
    },
    
    updatePatientProfile: (profileData) => {
        return api.put('/patient/profile', profileData);
    },
    
    searchDoctors: (query, type = 'all') => {
        return api.get('/patient/search', { params: { q: query, type } });
    },
    
    exportCSV: async () => {
        const token = localStorage.getItem('access_token');
        const response = await axios.post(
            `${API_BASE_URL}/patient/export-csv`,
            {},
            {
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                },
                responseType: 'blob'
            }
        );
        return response;
    },
    
    getExportStatus: (taskId) => {
        return api.get(`/patient/export-csv/status/${taskId}`);
    }
};

