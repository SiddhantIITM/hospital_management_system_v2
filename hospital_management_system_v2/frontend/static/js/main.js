/**
 * Main Vue.js Application
 */
const { createApp } = Vue;

createApp({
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
                fullname: ''
            },
            errorMessage: '',
            successMessage: ''
        };
    },
    mounted() {
        // Check if user is already logged in
        const token = localStorage.getItem('access_token');
        const user = localStorage.getItem('current_user');
        
        if (token && user) {
            this.isAuthenticated = true;
            this.currentUser = JSON.parse(user);
        }
    },
    methods: {
        async handleLogin() {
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
                    this.errorMessage = '';
                    
                    // Redirect based on role
                    this.redirectToDashboard();
                }
            } catch (error) {
                this.errorMessage = error.response?.data?.message || 'Login failed. Please try again.';
                this.successMessage = '';
            }
        },
        
        async handleRegister() {
            try {
                const response = await apiService.register(this.registerForm);
                
                if (response.data.access_token) {
                    localStorage.setItem('access_token', response.data.access_token);
                    localStorage.setItem('current_user', JSON.stringify(response.data.user));
                    this.isAuthenticated = true;
                    this.currentUser = response.data.user;
                    this.successMessage = 'Registration successful!';
                    this.errorMessage = '';
                    
                    // Redirect to dashboard
                    this.redirectToDashboard();
                }
            } catch (error) {
                this.errorMessage = error.response?.data?.message || 'Registration failed. Please try again.';
                this.successMessage = '';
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
            // This will be implemented based on user role
            // For now, just show the dashboard message
            console.log('Redirecting to dashboard for role:', this.currentUser.role);
        }
    }
}).mount('#app');




