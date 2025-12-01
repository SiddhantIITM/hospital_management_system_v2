/**
 * Main Vue.js Application with Component Integration
 */
const { createApp } = Vue;

createApp({
    components: {
        AdminDashboard,
        DoctorDashboard,
        PatientDashboard
    },
    data() {
        return {
            isAuthenticated: false,
            currentUser: null,
            currentView: 'login',
            loginForm: {
                username: '',
                password: ''
            },
            registerForm: {
                username: '',
                email: '',
                password: '',
                fullname: '',
                contact_number: ''
            },
            errorMessage: '',
            successMessage: '',
            loading: false
        };
    },
    mounted() {
        // Check if user is already logged in
        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('current_user');
        
        if (token && user) {
            this.isAuthenticated = true;
            this.currentUser = JSON.parse(user);
            this.verifyToken();
        }
    },
    methods: {
        async verifyToken() {
            try {
                const response = await apiService.getCurrentUser();
                this.currentUser = response.data.user;
                localStorage.setItem('current_user', JSON.stringify(this.currentUser));
            } catch (error) {
                // Token invalid, logout
                this.logout();
            }
        },
        async handleLogin() {
            this.loading = true;
            this.errorMessage = '';
            this.successMessage = '';
            
            try {
                const response = await apiService.login(
                    this.loginForm.username,
                    this.loginForm.password
                );
                
                if (response.data.access_token) {
                    localStorage.setItem('access_token', response.data.access_token);
                    localStorage.setItem('current_user', JSON.stringify(response.data.user));
                    this.isAuthenticated = true;
                    this.currentUser = response.data.user;
                    this.successMessage = 'Login successful!';
                    this.loginForm = { username: '', password: '' };
                    
                    // Redirect based on role
                    this.redirectToDashboard();
                }
            } catch (error) {
                this.errorMessage = error.response?.data?.message || 'Login failed. Please check your credentials.';
            } finally {
                this.loading = false;
            }
        },
        
        async handleRegister() {
            this.loading = true;
            this.errorMessage = '';
            this.successMessage = '';
            
            try {
                const response = await apiService.register(this.registerForm);
                
                if (response.data.access_token) {
                    localStorage.setItem('access_token', response.data.access_token);
                    localStorage.setItem('current_user', JSON.stringify(response.data.user));
                    this.isAuthenticated = true;
                    this.currentUser = response.data.user;
                    this.successMessage = 'Registration successful!';
                    this.registerForm = {
                        username: '',
                        email: '',
                        password: '',
                        fullname: '',
                        contact_number: ''
                    };
                    
                    // Redirect to patient dashboard
                    this.redirectToDashboard();
                }
            } catch (error) {
                this.errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
            } finally {
                this.loading = false;
            }
        },
        
        logout() {
            localStorage.removeItem('access_token');
            localStorage.removeItem('current_user');
            this.isAuthenticated = false;
            this.currentUser = null;
            this.currentView = 'login';
            this.errorMessage = '';
            this.successMessage = '';
        },
        
        redirectToDashboard() {
            // Dashboard will be shown based on role in template
            this.currentView = 'dashboard';
        },
        
        getRoleComponent() {
            if (!this.currentUser) return null;
            
            switch(this.currentUser.role) {
                case 'admin':
                    return 'AdminDashboard';
                case 'doctor':
                    return 'DoctorDashboard';
                case 'patient':
                    return 'PatientDashboard';
                default:
                    return null;
            }
        }
    }
}).mount('#app');
