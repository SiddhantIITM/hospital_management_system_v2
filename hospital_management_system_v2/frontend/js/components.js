/**
 * Vue Components for Hospital Management System
 */

// Admin Dashboard Component
const AdminDashboard = {
    template: `
        <div class="dashboard-container">
            <div class="d-flex align-items-center mb-4">
                <i class="bi bi-speedometer2 me-3" style="font-size: 2rem; color: #3498db;"></i>
                <h2 class="mb-0">Admin Dashboard</h2>
            </div>
            
            <!-- Statistics Cards -->
            <div class="row mb-4">
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card" style="background: #3498db;">
                        <div class="icon-wrapper">
                            <i class="bi bi-person-badge"></i>
                        </div>
                        <h5>Total Doctors</h5>
                        <h2>{{ stats.total_doctors || 0 }}</h2>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card" style="background: #2ecc71;">
                        <div class="icon-wrapper">
                            <i class="bi bi-people"></i>
                        </div>
                        <h5>Total Patients</h5>
                        <h2>{{ stats.total_patients || 0 }}</h2>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card" style="background: #9b59b6;">
                        <div class="icon-wrapper">
                            <i class="bi bi-calendar-check"></i>
                        </div>
                        <h5>Total Appointments</h5>
                        <h2>{{ stats.total_appointments || 0 }}</h2>
                    </div>
                </div>
                <div class="col-md-3 col-sm-6 mb-3">
                    <div class="stat-card" style="background: #e67e22;">
                        <div class="icon-wrapper">
                            <i class="bi bi-calendar-event"></i>
                        </div>
                        <h5>Upcoming</h5>
                        <h2>{{ stats.upcoming_appointments || 0 }}</h2>
                    </div>
                </div>
            </div>

            <!-- Navigation Tabs -->
            <ul class="nav nav-tabs mb-4">
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'doctors'}" @click="activeTab = 'doctors'">
                        <i class="bi bi-person-badge me-2"></i>Doctors
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'patients'}" @click="activeTab = 'patients'">
                        <i class="bi bi-people me-2"></i>Patients
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'appointments'}" @click="activeTab = 'appointments'">
                        <i class="bi bi-calendar-check me-2"></i>Appointments
                    </a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'search'}" @click="activeTab = 'search'">
                        <i class="bi bi-search me-2"></i>Search
                    </a>
                </li>
            </ul>

            <!-- Doctors Tab -->
            <div v-if="activeTab === 'doctors'">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h4 class="mb-0">
                        <i class="bi bi-person-badge me-2"></i>Doctors Management
                    </h4>
                    <button class="btn btn-primary" @click="showCreateDoctor = true">
                        <i class="bi bi-plus-circle me-2"></i>Add Doctor
                    </button>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Specialization</th>
                                <th>Department</th>
                                <th>Experience</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="doctor in doctors" :key="doctor.id">
                                <td><strong>#{{ doctor.id }}</strong></td>
                                <td>
                                    <i class="bi bi-person-circle me-2 text-primary"></i>
                                    <strong>{{ doctor.fullname }}</strong>
                                </td>
                                <td>{{ doctor.specialization || 'N/A' }}</td>
                                <td>
                                    <span class="badge bg-secondary">{{ doctor.department_name || 'N/A' }}</span>
                                </td>
                                <td>{{ doctor.experience_years }} years</td>
                                <td>
                                    <button class="btn btn-sm btn-info me-2" @click="editDoctor(doctor)">
                                        <i class="bi bi-pencil"></i> Edit
                                    </button>
                                    <button class="btn btn-sm btn-danger" @click="deleteDoctor(doctor.id)">
                                        <i class="bi bi-trash"></i> Delete
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="doctors.length === 0">
                                <td colspan="6" class="text-center py-5">
                                    <div class="empty-state">
                                        <i class="bi bi-person-x"></i>
                                        <p>No doctors found</p>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Patients Tab -->
            <div v-if="activeTab === 'patients'">
                <h4 class="mb-4">
                    <i class="bi bi-people me-2"></i>Patients Management
                </h4>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Contact</th>
                                <th>Gender</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="patient in patients" :key="patient.id">
                                <td><strong>#{{ patient.id }}</strong></td>
                                <td>
                                    <i class="bi bi-person-circle me-2 text-success"></i>
                                    <strong>{{ patient.fullname }}</strong>
                                </td>
                                <td>
                                    <i class="bi bi-telephone me-1"></i>
                                    {{ patient.contact_number || 'N/A' }}
                                </td>
                                <td>{{ patient.gender || 'N/A' }}</td>
                                <td>
                                    <button class="btn btn-sm btn-info me-2" @click="editPatient(patient)">
                                        <i class="bi bi-pencil"></i> Edit
                                    </button>
                                    <button class="btn btn-sm btn-danger" @click="deletePatient(patient.id)">
                                        <i class="bi bi-trash"></i> Delete
                                    </button>
                                </td>
                            </tr>
                            <tr v-if="patients.length === 0">
                                <td colspan="5" class="text-center py-5">
                                    <div class="empty-state">
                                        <i class="bi bi-people"></i>
                                        <p>No patients found</p>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Appointments Tab -->
            <div v-if="activeTab === 'appointments'">
                <div class="d-flex justify-content-between align-items-center mb-4">
                    <h4 class="mb-0">
                        <i class="bi bi-calendar-check me-2"></i>All Appointments
                    </h4>
                    <select v-model="appointmentFilter" @change="loadAppointments" class="form-select" style="width: auto; max-width: 200px;">
                        <option value="all">All Status</option>
                        <option value="Booked">Booked</option>
                        <option value="Completed">Completed</option>
                        <option value="Cancelled">Cancelled</option>
                    </select>
                </div>
                <div class="table-responsive">
                    <table class="table table-hover">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient</th>
                                <th>Doctor</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="apt in appointments" :key="apt.id">
                                <td><strong>#{{ apt.id }}</strong></td>
                                <td>
                                    <i class="bi bi-person me-2 text-success"></i>
                                    {{ apt.patient_name }}
                                </td>
                                <td>
                                    <i class="bi bi-person-badge me-2 text-primary"></i>
                                    {{ apt.doctor_name }}
                                </td>
                                <td>
                                    <i class="bi bi-calendar me-1"></i>
                                    {{ apt.appointment_date }}
                                </td>
                                <td>
                                    <i class="bi bi-clock me-1"></i>
                                    {{ apt.appointment_time }}
                                </td>
                                <td><span class="badge" :class="getStatusBadgeClass(apt.status)">{{ apt.status }}</span></td>
                            </tr>
                            <tr v-if="appointments.length === 0">
                                <td colspan="6" class="text-center py-5">
                                    <div class="empty-state">
                                        <i class="bi bi-calendar-x"></i>
                                        <p>No appointments found</p>
                                    </div>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Search Tab -->
            <div v-if="activeTab === 'search'">
                <h4 class="mb-4">
                    <i class="bi bi-search me-2"></i>Search
                </h4>
                <div class="card mb-4">
                    <div class="card-body">
                        <div class="row">
                            <div class="col-md-8 mb-3">
                                <div class="input-group">
                                    <span class="input-group-text">
                                        <i class="bi bi-search"></i>
                                    </span>
                                    <input type="text" v-model="searchQuery" @input="performSearch" class="form-control" placeholder="Search doctors, patients, or departments...">
                                </div>
                            </div>
                            <div class="col-md-4">
                                <select v-model="searchType" @change="performSearch" class="form-select">
                                    <option value="all">All Types</option>
                                    <option value="doctor">Doctors Only</option>
                                    <option value="patient">Patients Only</option>
                                    <option value="department">Departments Only</option>
                                </select>
                            </div>
                        </div>
                    </div>
                </div>
                <div v-if="searchResults && searchQuery.length > 2">
                    <div v-if="searchResults.doctors && searchResults.doctors.length > 0" class="mb-4">
                        <h5 class="mb-3">
                            <i class="bi bi-person-badge me-2 text-primary"></i>Doctors ({{ searchResults.doctors.length }})
                        </h5>
                        <div class="row">
                            <div v-for="doc in searchResults.doctors" :key="doc.id" class="col-md-6 mb-3">
                                <div class="card">
                                    <div class="card-body">
                                        <h6 class="card-title">
                                            <i class="bi bi-person-circle me-2"></i>{{ doc.fullname }}
                                        </h6>
                                        <p class="card-text mb-1">
                                            <strong>Specialization:</strong> {{ doc.specialization || 'N/A' }}
                                        </p>
                                        <p class="card-text mb-0">
                                            <strong>Department:</strong> {{ doc.department_name || 'N/A' }}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-else-if="searchType === 'all' || searchType === 'doctor'" class="mb-4">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle me-2"></i>No doctors found
                        </div>
                    </div>
                    
                    <div v-if="searchResults.patients && searchResults.patients.length > 0" class="mb-4">
                        <h5 class="mb-3">
                            <i class="bi bi-people me-2 text-success"></i>Patients ({{ searchResults.patients.length }})
                        </h5>
                        <div class="row">
                            <div v-for="pat in searchResults.patients" :key="pat.id" class="col-md-6 mb-3">
                                <div class="card">
                                    <div class="card-body">
                                        <h6 class="card-title">
                                            <i class="bi bi-person-circle me-2"></i>{{ pat.fullname }}
                                        </h6>
                                        <p class="card-text mb-1">
                                            <strong>Contact:</strong> {{ pat.contact_number || 'N/A' }}
                                        </p>
                                        <p class="card-text mb-0">
                                            <strong>Gender:</strong> {{ pat.gender || 'N/A' }}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-else-if="searchType === 'all' || searchType === 'patient'" class="mb-4">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle me-2"></i>No patients found
                        </div>
                    </div>

                    <div v-if="searchResults.departments && searchResults.departments.length > 0">
                        <h5 class="mb-3">
                            <i class="bi bi-building me-2 text-info"></i>Departments ({{ searchResults.departments.length }})
                        </h5>
                        <div class="row">
                            <div v-for="dept in searchResults.departments" :key="dept.id" class="col-md-6 mb-3">
                                <div class="card">
                                    <div class="card-body">
                                        <h6 class="card-title">
                                            <i class="bi bi-building me-2"></i>{{ dept.name }}
                                        </h6>
                                        <p class="card-text">{{ dept.description || 'No description' }}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div v-else-if="searchType === 'all' || searchType === 'department'">
                        <div class="alert alert-info">
                            <i class="bi bi-info-circle me-2"></i>No departments found
                        </div>
                    </div>
                </div>
                <div v-else-if="searchQuery.length <= 2 && searchQuery.length > 0" class="text-center py-5">
                    <i class="bi bi-search" style="font-size: 3rem; opacity: 0.3;"></i>
                    <p class="text-muted mt-3">Type at least 3 characters to search</p>
                </div>
                <div v-else class="text-center py-5">
                    <i class="bi bi-search" style="font-size: 3rem; opacity: 0.3;"></i>
                    <p class="text-muted mt-3">Enter a search query to find doctors, patients, or departments</p>
                </div>
            </div>

            <!-- Create/Edit Doctor Modal -->
            <div v-if="showCreateDoctor || editingDoctor" class="modal show d-block" style="background-color: rgba(0,0,0,0.5);" @click.self="closeDoctorModal">
                <div class="modal-dialog modal-dialog-scrollable">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">
                                <i class="bi bi-person-badge me-2"></i>
                                {{ editingDoctor ? 'Edit' : 'Create' }} Doctor
                            </h5>
                            <button type="button" class="btn-close" @click="closeDoctorModal"></button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="saveDoctor">
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">
                                            <i class="bi bi-person me-2"></i>Username
                                        </label>
                                        <input type="text" v-model="doctorForm.username" class="form-control" required :disabled="editingDoctor">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">
                                            <i class="bi bi-envelope me-2"></i>Email
                                        </label>
                                        <input type="email" v-model="doctorForm.email" class="form-control" required>
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="bi bi-lock me-2"></i>Password
                                        <small v-if="editingDoctor" class="text-muted">(Leave blank to keep current)</small>
                                    </label>
                                    <input type="password" v-model="doctorForm.password" class="form-control" :required="!editingDoctor">
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="bi bi-person-badge me-2"></i>Full Name
                                    </label>
                                    <input type="text" v-model="doctorForm.fullname" class="form-control" required>
                                </div>
                                <div class="row">
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">
                                            <i class="bi bi-briefcase me-2"></i>Specialization
                                        </label>
                                        <input type="text" v-model="doctorForm.specialization" class="form-control" placeholder="e.g., Cardiology">
                                    </div>
                                    <div class="col-md-6 mb-3">
                                        <label class="form-label">
                                            <i class="bi bi-calendar-range me-2"></i>Experience (years)
                                        </label>
                                        <input type="number" v-model="doctorForm.experience_years" class="form-control" min="0">
                                    </div>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">
                                        <i class="bi bi-telephone me-2"></i>Contact Number
                                    </label>
                                    <input type="text" v-model="doctorForm.contact_number" class="form-control" placeholder="Phone number">
                                </div>
                                <div class="d-flex justify-content-end gap-2">
                                    <button type="button" class="btn btn-secondary" @click="closeDoctorModal">
                                        <i class="bi bi-x-circle me-2"></i>Cancel
                                    </button>
                                    <button type="submit" class="btn btn-primary">
                                        <i class="bi bi-check-circle me-2"></i>Save
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            stats: {},
            doctors: [],
            patients: [],
            appointments: [],
            activeTab: 'doctors',
            showCreateDoctor: false,
            editingDoctor: null,
            doctorForm: {
                username: '',
                email: '',
                password: '',
                fullname: '',
                specialization: '',
                experience_years: 0,
                contact_number: ''
            },
            appointmentFilter: 'all',
            searchQuery: '',
            searchType: 'all',
            searchResults: null
        };
    },
    mounted() {
        this.loadDashboard();
        this.loadDoctors();
        this.loadPatients();
        this.loadAppointments();
    },
    methods: {
        async loadDashboard() {
            try {
                const response = await apiService.getAdminDashboard();
                this.stats = response.data.stats;
                this.doctors = response.data.doctors || [];
                this.patients = response.data.patients || [];
            } catch (error) {
                console.error('Error loading dashboard:', error);
            }
        },
        async loadDoctors() {
            try {
                const response = await apiService.getDoctors();
                this.doctors = response.data.doctors;
            } catch (error) {
                console.error('Error loading doctors:', error);
            }
        },
        async loadPatients() {
            try {
                const response = await apiService.getPatients();
                this.patients = response.data.patients;
            } catch (error) {
                console.error('Error loading patients:', error);
            }
        },
        async loadAppointments() {
            try {
                const response = await apiService.getAppointments({ status: this.appointmentFilter });
                this.appointments = response.data.appointments;
            } catch (error) {
                console.error('Error loading appointments:', error);
            }
        },
        async saveDoctor() {
            try {
                if (this.editingDoctor) {
                    await apiService.updateDoctor(this.editingDoctor.id, this.doctorForm);
                } else {
                    await apiService.createDoctor(this.doctorForm);
                }
                this.closeDoctorModal();
                this.loadDoctors();
                this.loadDashboard();
            } catch (error) {
                alert(error.response?.data?.message || 'Error saving doctor');
            }
        },
        editDoctor(doctor) {
            this.editingDoctor = doctor;
            this.doctorForm = { ...doctor, password: '' };
            this.showCreateDoctor = true;
        },
        async deleteDoctor(id) {
            if (confirm('Are you sure you want to delete this doctor?')) {
                try {
                    await apiService.deleteDoctor(id);
                    this.loadDoctors();
                    this.loadDashboard();
                } catch (error) {
                    alert(error.response?.data?.message || 'Error deleting doctor');
                }
            }
        },
        async deletePatient(id) {
            if (confirm('Are you sure you want to delete this patient?')) {
                try {
                    await apiService.deletePatient(id);
                    this.loadPatients();
                } catch (error) {
                    alert(error.response?.data?.message || 'Error deleting patient');
                }
            }
        },
        closeDoctorModal() {
            this.showCreateDoctor = false;
            this.editingDoctor = null;
            this.doctorForm = {
                username: '',
                email: '',
                password: '',
                fullname: '',
                specialization: '',
                experience_years: 0,
                contact_number: ''
            };
        },
        async performSearch() {
            if (this.searchQuery.length > 2) {
                try {
                    const response = await apiService.search(this.searchQuery, this.searchType);
                    this.searchResults = response.data.results;
                } catch (error) {
                    console.error('Error searching:', error);
                }
            }
        },
        getStatusBadgeClass(status) {
            return {
                'bg-primary': status === 'Booked',
                'bg-success': status === 'Completed',
                'bg-danger': status === 'Cancelled'
            };
        }
    }
};

// Doctor Dashboard Component
const DoctorDashboard = {
    template: `
        <div>
            <h2 class="mb-4">Doctor Dashboard</h2>
            
            <ul class="nav nav-tabs mb-3">
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'appointments'}" @click="activeTab = 'appointments'">Appointments</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'availability'}" @click="activeTab = 'availability'">Availability</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'patients'}" @click="activeTab = 'patients'">Patients</a>
                </li>
            </ul>

            <!-- Appointments Tab -->
            <div v-if="activeTab === 'appointments'">
                <h4 class="mb-3">My Appointments</h4>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Patient</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="apt in appointments" :key="apt.id">
                                <td>{{ apt.id }}</td>
                                <td>{{ apt.patient_name }}</td>
                                <td>{{ apt.appointment_date }}</td>
                                <td>{{ apt.appointment_time }}</td>
                                <td><span class="badge" :class="getStatusBadgeClass(apt.status)">{{ apt.status }}</span></td>
                                <td>
                                    <button v-if="apt.status === 'Booked'" class="btn btn-sm btn-success" @click="updateAppointment(apt)">Update</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Availability Tab -->
            <div v-if="activeTab === 'availability'">
                <h4 class="mb-3">Set Availability (Next 7 Days)</h4>
                <form @submit.prevent="saveAvailability">
                    <div v-for="(day, index) in weekDays" :key="index" class="card mb-3">
                        <div class="card-body">
                            <h5>{{ day.date }}</h5>
                            <div class="row">
                                <div class="col-md-3">
                                    <label class="form-label">Morning Start</label>
                                    <input type="time" v-model="day.morning_start" class="form-control">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Morning End</label>
                                    <input type="time" v-model="day.morning_end" class="form-control">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Evening Start</label>
                                    <input type="time" v-model="day.evening_start" class="form-control">
                                </div>
                                <div class="col-md-3">
                                    <label class="form-label">Evening End</label>
                                    <input type="time" v-model="day.evening_end" class="form-control">
                                </div>
                            </div>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">Save Availability</button>
                </form>
            </div>

            <!-- Patients Tab -->
            <div v-if="activeTab === 'patients'">
                <h4 class="mb-3">My Patients</h4>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Name</th>
                                <th>Contact</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="patient in assignedPatients" :key="patient.id">
                                <td>{{ patient.id }}</td>
                                <td>{{ patient.fullname }}</td>
                                <td>{{ patient.contact_number || 'N/A' }}</td>
                                <td>
                                    <button class="btn btn-sm btn-info" @click="viewPatientHistory(patient.id)">View History</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- Update Appointment Modal -->
            <div v-if="showUpdateModal" class="modal show d-block" style="background-color: rgba(0,0,0,0.5);" @click.self="closeUpdateModal">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Update Appointment</h5>
                            <button type="button" class="btn-close" @click="closeUpdateModal"></button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="saveAppointmentUpdate">
                                <div class="mb-3">
                                    <label class="form-label">Status</label>
                                    <select v-model="appointmentForm.status" class="form-select">
                                        <option value="Booked">Booked</option>
                                        <option value="Completed">Completed</option>
                                        <option value="Cancelled">Cancelled</option>
                                    </select>
                                </div>
                                <div v-if="appointmentForm.status === 'Completed'" class="mb-3">
                                    <label class="form-label">Diagnosis *</label>
                                    <textarea v-model="appointmentForm.diagnosis" class="form-control" rows="3" required></textarea>
                                </div>
                                <div v-if="appointmentForm.status === 'Completed'" class="mb-3">
                                    <label class="form-label">Prescription</label>
                                    <textarea v-model="appointmentForm.prescription" class="form-control" rows="3"></textarea>
                                </div>
                                <div v-if="appointmentForm.status === 'Completed'" class="mb-3">
                                    <label class="form-label">Medicines</label>
                                    <input type="text" v-model="appointmentForm.medicines" class="form-control">
                                </div>
                                <div v-if="appointmentForm.status === 'Completed'" class="mb-3">
                                    <label class="form-label">Notes</label>
                                    <textarea v-model="appointmentForm.notes" class="form-control" rows="3"></textarea>
                                </div>
                                <button type="submit" class="btn btn-primary">Save</button>
                                <button type="button" class="btn btn-secondary" @click="closeUpdateModal">Cancel</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            activeTab: 'appointments',
            appointments: [],
            assignedPatients: [],
            weekDays: [],
            showUpdateModal: false,
            currentAppointment: null,
            appointmentForm: {
                status: 'Booked',
                diagnosis: '',
                prescription: '',
                medicines: '',
                notes: ''
            }
        };
    },
    mounted() {
        this.loadDashboard();
        this.loadAppointments();
        this.initializeWeekDays();
        this.loadAvailability();
    },
    methods: {
        async loadDashboard() {
            try {
                const response = await apiService.getDoctorDashboard();
                this.appointments = response.data.upcoming_appointments || [];
                this.assignedPatients = response.data.assigned_patients || [];
            } catch (error) {
                console.error('Error loading dashboard:', error);
            }
        },
        async loadAppointments() {
            try {
                const response = await apiService.getDoctorAppointments();
                this.appointments = response.data.appointments;
            } catch (error) {
                console.error('Error loading appointments:', error);
            }
        },
        initializeWeekDays() {
            const today = new Date();
            for (let i = 0; i < 7; i++) {
                const date = new Date(today);
                date.setDate(today.getDate() + i);
                this.weekDays.push({
                    date: date.toISOString().split('T')[0],
                    morning_start: '',
                    morning_end: '',
                    evening_start: '',
                    evening_end: ''
                });
            }
        },
        async loadAvailability() {
            try {
                const response = await apiService.getAvailability();
                const availabilities = response.data.availabilities;
                this.weekDays.forEach(day => {
                    const avail = availabilities[day.date];
                    if (avail) {
                        day.morning_start = avail.morning_start || '';
                        day.morning_end = avail.morning_end || '';
                        day.evening_start = avail.evening_start || '';
                        day.evening_end = avail.evening_end || '';
                    }
                });
            } catch (error) {
                console.error('Error loading availability:', error);
            }
        },
        async saveAvailability() {
            try {
                const availabilityData = {};
                this.weekDays.forEach(day => {
                    availabilityData[day.date] = {
                        morning_start: day.morning_start,
                        morning_end: day.morning_end,
                        evening_start: day.evening_start,
                        evening_end: day.evening_end
                    };
                });
                await apiService.updateAvailability(availabilityData);
                alert('Availability updated successfully!');
            } catch (error) {
                alert(error.response?.data?.message || 'Error updating availability');
            }
        },
        updateAppointment(apt) {
            this.currentAppointment = apt;
            this.appointmentForm = {
                status: apt.status,
                diagnosis: apt.treatment?.diagnosis || '',
                prescription: apt.treatment?.prescription || '',
                medicines: apt.treatment?.medicines || '',
                notes: apt.treatment?.notes || ''
            };
            this.showUpdateModal = true;
        },
        async saveAppointmentUpdate() {
            try {
                await apiService.updateAppointment(this.currentAppointment.id, this.appointmentForm);
                this.closeUpdateModal();
                this.loadAppointments();
                this.loadDashboard();
                alert('Appointment updated successfully!');
            } catch (error) {
                alert(error.response?.data?.message || 'Error updating appointment');
            }
        },
        closeUpdateModal() {
            this.showUpdateModal = false;
            this.currentAppointment = null;
        },
        async viewPatientHistory(patientId) {
            try {
                const response = await apiService.getPatientHistory(patientId);
                const history = response.data;
                let message = `Patient: ${history.patient.fullname}\n\n`;
                if (history.appointments && history.appointments.length > 0) {
                    history.appointments.forEach(apt => {
                        message += `Date: ${apt.appointment_date}\n`;
                        if (apt.treatment) {
                            message += `Diagnosis: ${apt.treatment.diagnosis}\n`;
                            message += `Prescription: ${apt.treatment.prescription || 'N/A'}\n\n`;
                        }
                    });
                } else {
                    message += 'No treatment history available.';
                }
                alert(message);
            } catch (error) {
                alert(error.response?.data?.message || 'Error loading patient history');
            }
        },
        getStatusBadgeClass(status) {
            return {
                'bg-primary': status === 'Booked',
                'bg-success': status === 'Completed',
                'bg-danger': status === 'Cancelled'
            };
        }
    }
};

// Patient Dashboard Component
const PatientDashboard = {
    template: `
        <div>
            <h2 class="mb-4">Patient Dashboard</h2>
            
            <ul class="nav nav-tabs mb-3">
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'departments'}" @click="activeTab = 'departments'">Departments</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'appointments'}" @click="activeTab = 'appointments'">My Appointments</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'history'}" @click="activeTab = 'history'">Treatment History</a>
                </li>
                <li class="nav-item">
                    <a class="nav-link" :class="{active: activeTab === 'profile'}" @click="activeTab = 'profile'">Profile</a>
                </li>
            </ul>

            <!-- Departments Tab -->
            <div v-if="activeTab === 'departments'">
                <h4 class="mb-3">Departments</h4>
                <div class="row">
                    <div v-for="dept in departments" :key="dept.id" class="col-md-4 mb-3">
                        <div class="card">
                            <div class="card-body">
                                <h5 class="card-title">{{ dept.name }}</h5>
                                <p class="card-text">{{ dept.description }}</p>
                                <button class="btn btn-primary" @click="viewDepartment(dept.id)">View Doctors</button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Appointments Tab -->
            <div v-if="activeTab === 'appointments'">
                <h4 class="mb-3">My Appointments</h4>
                <div class="table-responsive">
                    <table class="table table-striped">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>Doctor</th>
                                <th>Date</th>
                                <th>Time</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="apt in appointments" :key="apt.id">
                                <td>{{ apt.id }}</td>
                                <td>{{ apt.doctor_name }}</td>
                                <td>{{ apt.appointment_date }}</td>
                                <td>{{ apt.appointment_time }}</td>
                                <td><span class="badge" :class="getStatusBadgeClass(apt.status)">{{ apt.status }}</span></td>
                                <td>
                                    <button v-if="apt.status === 'Booked'" class="btn btn-sm btn-danger" @click="cancelAppointment(apt.id)">Cancel</button>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                </div>
            </div>

            <!-- History Tab -->
            <div v-if="activeTab === 'history'">
                <h4 class="mb-3">Treatment History</h4>
                <div v-for="apt in historyAppointments" :key="apt.id" class="card mb-3">
                    <div class="card-body">
                        <h5>Appointment on {{ apt.appointment_date }} at {{ apt.appointment_time }}</h5>
                        <p><strong>Doctor:</strong> {{ apt.doctor_name }}</p>
                        <div v-if="apt.treatment">
                            <p><strong>Diagnosis:</strong> {{ apt.treatment.diagnosis }}</p>
                            <p><strong>Prescription:</strong> {{ apt.treatment.prescription || 'N/A' }}</p>
                            <p><strong>Medicines:</strong> {{ apt.treatment.medicines || 'N/A' }}</p>
                            <p><strong>Notes:</strong> {{ apt.treatment.notes || 'N/A' }}</p>
                        </div>
                    </div>
                </div>
                <button class="btn btn-primary" @click="exportCSV" :disabled="loading">
                    <span v-if="loading" class="spinner-border spinner-border-sm me-2"></span>
                    {{ loading ? 'Exporting...' : 'Export History as CSV' }}
                </button>
            </div>

            <!-- Profile Tab -->
            <div v-if="activeTab === 'profile'">
                <h4 class="mb-3">My Profile</h4>
                <form @submit.prevent="saveProfile">
                    <div class="row">
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">Full Name</label>
                                <input type="text" v-model="profileForm.fullname" class="form-control" required>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Email</label>
                                <input type="email" v-model="profileForm.email" class="form-control">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Contact Number</label>
                                <input type="text" v-model="profileForm.contact_number" class="form-control">
                            </div>
                        </div>
                        <div class="col-md-6">
                            <div class="mb-3">
                                <label class="form-label">Date of Birth</label>
                                <input type="date" v-model="profileForm.date_of_birth" class="form-control">
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Gender</label>
                                <select v-model="profileForm.gender" class="form-select">
                                    <option value="">Select</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>
                            <div class="mb-3">
                                <label class="form-label">Address</label>
                                <textarea v-model="profileForm.address" class="form-control" rows="3"></textarea>
                            </div>
                        </div>
                    </div>
                    <button type="submit" class="btn btn-primary">Update Profile</button>
                </form>
            </div>

            <!-- Department Doctors Modal -->
            <div v-if="showDoctorsModal" class="modal show d-block" style="background-color: rgba(0,0,0,0.5);" @click.self="closeDoctorsModal">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Doctors in {{ selectedDepartment?.name }}</h5>
                            <button type="button" class="btn-close" @click="closeDoctorsModal"></button>
                        </div>
                        <div class="modal-body">
                            <div v-for="doctor in departmentDoctors" :key="doctor.id" class="card mb-3">
                                <div class="card-body">
                                    <h5>{{ doctor.fullname }}</h5>
                                    <p><strong>Specialization:</strong> {{ doctor.specialization }}</p>
                                    <p><strong>Experience:</strong> {{ doctor.experience_years }} years</p>
                                    <p>{{ doctor.bio }}</p>
                                    <button class="btn btn-primary" @click="bookAppointment(doctor.id)">Book Appointment</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Book Appointment Modal -->
            <div v-if="showBookingModal" class="modal show d-block" style="background-color: rgba(0,0,0,0.5);" @click.self="closeBookingModal">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Book Appointment</h5>
                            <button type="button" class="btn-close" @click="closeBookingModal"></button>
                        </div>
                        <div class="modal-body">
                            <form @submit.prevent="saveBooking">
                                <div class="mb-3">
                                    <label class="form-label">Date</label>
                                    <input type="date" v-model="bookingForm.appointment_date" class="form-control" :min="minDate" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Time</label>
                                    <input type="time" v-model="bookingForm.appointment_time" class="form-control" required>
                                </div>
                                <div class="mb-3">
                                    <label class="form-label">Visit Type</label>
                                    <select v-model="bookingForm.visit_type" class="form-select">
                                        <option value="In-person">In-person</option>
                                        <option value="Online">Online</option>
                                    </select>
                                </div>
                                <button type="submit" class="btn btn-primary">Book Appointment</button>
                                <button type="button" class="btn btn-secondary" @click="closeBookingModal">Cancel</button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    `,
    data() {
        return {
            activeTab: 'departments',
            departments: [],
            appointments: [],
            historyAppointments: [],
            profileForm: {},
            showDoctorsModal: false,
            selectedDepartment: null,
            departmentDoctors: [],
            showBookingModal: false,
            selectedDoctorId: null,
            bookingForm: {
                appointment_date: '',
                appointment_time: '',
                visit_type: 'In-person'
            },
            loading: false
        };
    },
    computed: {
        minDate() {
            const tomorrow = new Date();
            tomorrow.setDate(tomorrow.getDate() + 1);
            return tomorrow.toISOString().split('T')[0];
        }
    },
    mounted() {
        this.loadDashboard();
        this.loadDepartments();
        this.loadAppointments();
        this.loadHistory();
        this.loadProfile();
    },
    methods: {
        async loadDashboard() {
            try {
                const response = await apiService.getPatientDashboard();
                this.departments = response.data.departments || [];
                this.appointments = response.data.upcoming_appointments || [];
            } catch (error) {
                console.error('Error loading dashboard:', error);
            }
        },
        async loadDepartments() {
            try {
                const response = await apiService.getDepartments();
                this.departments = response.data.departments;
            } catch (error) {
                console.error('Error loading departments:', error);
            }
        },
        async loadAppointments() {
            try {
                const response = await apiService.getPatientAppointments();
                this.appointments = response.data.appointments;
            } catch (error) {
                console.error('Error loading appointments:', error);
            }
        },
        async loadHistory() {
            try {
                const response = await apiService.getPatientHistory();
                this.historyAppointments = response.data.appointments;
            } catch (error) {
                console.error('Error loading history:', error);
            }
        },
        async loadProfile() {
            try {
                const response = await apiService.getPatientProfile();
                this.profileForm = {
                    fullname: response.data.patient.fullname,
                    email: response.data.user.email,
                    contact_number: response.data.patient.contact_number || '',
                    date_of_birth: response.data.patient.date_of_birth || '',
                    gender: response.data.patient.gender || '',
                    address: response.data.patient.address || ''
                };
            } catch (error) {
                console.error('Error loading profile:', error);
            }
        },
        async viewDepartment(deptId) {
            try {
                const response = await apiService.getDepartmentDetails(deptId);
                this.selectedDepartment = response.data.department;
                this.departmentDoctors = response.data.doctors;
                this.showDoctorsModal = true;
            } catch (error) {
                alert(error.response?.data?.message || 'Error loading department');
            }
        },
        closeDoctorsModal() {
            this.showDoctorsModal = false;
            this.selectedDepartment = null;
        },
        bookAppointment(doctorId) {
            this.selectedDoctorId = doctorId;
            this.bookingForm = {
                appointment_date: '',
                appointment_time: '',
                visit_type: 'In-person'
            };
            this.showBookingModal = true;
        },
        async saveBooking() {
            try {
                await apiService.bookAppointment({
                    doctor_id: this.selectedDoctorId,
                    ...this.bookingForm
                });
                this.closeBookingModal();
                this.loadAppointments();
                this.loadDashboard();
                alert('Appointment booked successfully!');
            } catch (error) {
                alert(error.response?.data?.message || 'Error booking appointment');
            }
        },
        closeBookingModal() {
            this.showBookingModal = false;
            this.selectedDoctorId = null;
        },
        async cancelAppointment(id) {
            if (confirm('Are you sure you want to cancel this appointment?')) {
                try {
                    await apiService.cancelAppointment(id);
                    this.loadAppointments();
                    alert('Appointment cancelled successfully!');
                } catch (error) {
                    alert(error.response?.data?.message || 'Error cancelling appointment');
                }
            }
        },
        async saveProfile() {
            try {
                await apiService.updatePatientProfile(this.profileForm);
                alert('Profile updated successfully!');
            } catch (error) {
                alert(error.response?.data?.message || 'Error updating profile');
            }
        },
        async exportCSV() {
            try {
                this.loading = true;
                
                // Get token for direct axios call
                const token = localStorage.getItem('access_token');
                if (!token) {
                    alert('Please login to export CSV');
                    return;
                }
                
                // Make direct axios call with blob response
                const response = await axios.post(
                    'http://localhost:5001/api/patient/export-csv',
                    {},
                    {
                        headers: {
                            'Authorization': `Bearer ${token}`,
                            'Content-Type': 'application/json'
                        },
                        responseType: 'blob'
                    }
                );
                
                // Check if response is actually a blob
                if (!(response.data instanceof Blob)) {
                    throw new Error('Invalid response format');
                }
                
                // Create download link
                const blob = response.data;
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                
                // Get filename from response headers
                const contentDisposition = response.headers['content-disposition'] || response.headers['Content-Disposition'];
                let filename = 'treatment_history.csv';
                if (contentDisposition) {
                    // Try different patterns to extract filename
                    const patterns = [
                        /filename[^;=\n]*=((['"]).*?\2|[^;\n]*)/,
                        /filename="?([^"]+)"?/,
                        /filename=([^;]+)/
                    ];
                    
                    for (const pattern of patterns) {
                        const match = contentDisposition.match(pattern);
                        if (match && match[1]) {
                            filename = match[1].replace(/['"]/g, '').trim();
                            break;
                        }
                    }
                }
                
                link.setAttribute('download', filename);
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                window.URL.revokeObjectURL(url);
                
                // Show success message
                alert('CSV exported successfully! File downloaded.');
            } catch (error) {
                console.error('CSV export error:', error);
                let errorMsg = 'Error exporting CSV';
                
                if (error.response) {
                    if (error.response.data instanceof Blob) {
                        // Error response is a blob, try to read it
                        try {
                            const text = await error.response.data.text();
                            const json = JSON.parse(text);
                            errorMsg = json.message || errorMsg;
                        } catch {
                            errorMsg = 'Failed to export CSV. Please try again.';
                        }
                    } else if (error.response.data && typeof error.response.data === 'object') {
                        errorMsg = error.response.data.message || errorMsg;
                    } else if (error.response.status === 401) {
                        errorMsg = 'Session expired. Please login again.';
                    } else if (error.response.status === 403) {
                        errorMsg = 'Access denied. Patient privileges required.';
                    }
                } else if (error.message) {
                    errorMsg = error.message;
                }
                
                alert(errorMsg);
            } finally {
                this.loading = false;
            }
        },
        getStatusBadgeClass(status) {
            return {
                'bg-primary': status === 'Booked',
                'bg-success': status === 'Completed',
                'bg-danger': status === 'Cancelled'
            };
        }
    }
};

