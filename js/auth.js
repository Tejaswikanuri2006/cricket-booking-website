/**
 * auth.js
 * Handles user authentication state via LocalStorage
 */

const AuthConfig = {
  USER_KEY: 'cricbook_user',
  USERS_ARRAY: 'cricbook_users',
  IS_LOGGED_IN: 'cricbook_auth_status'
};

const AuthService = {
  // Initialize auth state
  init() {
    this.initDemoUsers();
    this.updateUI();
    this.bindEvents();
    
    // Listen for components loaded to re-run UI update
    document.addEventListener('componentsLoaded', () => this.updateUI());
  },

  // Initialize demo predefined credentials automatically when the application first loads.
  // This will seed the localStorage.USERS_ARRAY array if it is empty to allow for demo testing.
  initDemoUsers() {
    const usersStr = localStorage.getItem(AuthConfig.USERS_ARRAY);
    if (!usersStr || JSON.parse(usersStr).length === 0) {
      const demoUsers = [
        { id: "usr_" + Date.now() + "_1", name: "Admin", email: "admin@cricket.com", password: "Admin@123", createdAt: new Date().toISOString() },
        { id: "usr_" + Date.now() + "_2", name: "Tejaswi", email: "tejaswi@gmail.com", password: "Tejaswi@123", createdAt: new Date().toISOString() },
        { id: "usr_" + Date.now() + "_3", name: "Player 1", email: "player1@gmail.com", password: "Player@123", createdAt: new Date().toISOString() },
        { id: "usr_" + Date.now() + "_4", name: "Test User", email: "testuser@gmail.com", password: "Test@123", createdAt: new Date().toISOString() }
      ];
      localStorage.setItem(AuthConfig.USERS_ARRAY, JSON.stringify(demoUsers));
    }
  },
  
  // Check if user is logged in
  isLoggedIn() {
    return localStorage.getItem(AuthConfig.IS_LOGGED_IN) === 'true';
  },
  
  // Helper to get all users
  getAllUsers() {
    const usersStr = localStorage.getItem(AuthConfig.USERS_ARRAY);
    return usersStr ? JSON.parse(usersStr) : [];
  },

  // Get current user data
  getUser() {
    const userStr = localStorage.getItem(AuthConfig.USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  },
  
  // Register a new user
  register(name, email, password) {
    const allUsers = this.getAllUsers();
    
    // Check for duplicate email
    if (allUsers.some(u => u.email === email)) {
      return { success: false, message: 'Email is already registered' };
    }

    const newUser = {
      id: "usr_" + Date.now(),
      name,
      email,
      // In a real app, NEVER store plain text passwords
      password,
      createdAt: new Date().toISOString()
    };
    
    allUsers.push(newUser);
    localStorage.setItem(AuthConfig.USERS_ARRAY, JSON.stringify(allUsers));
    
    // Auto login
    localStorage.setItem(AuthConfig.USER_KEY, JSON.stringify(newUser));
    localStorage.setItem(AuthConfig.IS_LOGGED_IN, 'true');
    this.updateUI();
    return { success: true };
  },
  
  // Login user
  login(email, password) {
    const allUsers = this.getAllUsers();
    const user = allUsers.find(u => u.email === email && u.password === password);
    
    if (user) {
      localStorage.setItem(AuthConfig.USER_KEY, JSON.stringify(user));
      localStorage.setItem(AuthConfig.IS_LOGGED_IN, 'true');
      this.updateUI();
      return { success: true };
    }
    
    return { success: false, message: 'Invalid credentials' };
  },
  
  // Logout user
  logout() {
    localStorage.setItem(AuthConfig.IS_LOGGED_IN, 'false');
    this.updateUI();
    // Redirect to home if on a protected page
    if (window.location.pathname.includes('dashboard.html') || 
        window.location.pathname.includes('booking.html')) {
        window.location.href = 'index.html';
    } else {
        window.location.reload();
    }
  },
  
  // Update Navbar UI based on login state
  updateUI() {
    const isLogged = this.isLoggedIn();
    
    // Select all auth-specific elements
    const guestElements = document.querySelectorAll('.auth-guest');
    const userElements = document.querySelectorAll('.auth-user');
    
    guestElements.forEach(el => {
      el.style.display = isLogged ? 'none' : el.tagName === 'LI' ? 'block' : 'block';
    });
    
    userElements.forEach(el => {
      el.style.display = isLogged ? 'block' : 'none';
      if(el.tagName === 'LI') el.style.display = isLogged ? 'block' : 'none';
    });
  },
  
  // Bind form submission events
  bindEvents() {
    // Login Form
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const result = this.login(email, password);
        
        if (result.success) {
          window.location.href = 'dashboard.html';
        } else {
          document.getElementById('password-error').textContent = result.message;
          document.getElementById('password-error').style.display = 'block';
        }
      });
    }
    
    // Register Form
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
      registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const email = document.getElementById('reg-email').value;
        const password = document.getElementById('reg-password').value;
        
        // Basic validation passes if we reach here due to HTML5 'required' / validation.js
        const result = this.register(name, email, password);
        
        if (result.success) {
          window.location.href = 'dashboard.html';
        } else {
          document.getElementById('reg-email-error').textContent = result.message;
          document.getElementById('reg-email-error').style.display = 'block';
        }
      });
    }
    
    // Logout Button (Using Event Delegation incase Navbar loads late)
    document.addEventListener('click', (e) => {
      if (e.target && e.target.id === 'logout-btn') {
        e.preventDefault();
        this.logout();
      }
    });
  }
};

// Initialize on load
document.addEventListener('DOMContentLoaded', () => AuthService.init());
