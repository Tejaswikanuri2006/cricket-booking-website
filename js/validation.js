/**
 * validation.js
 * Form validation utilities
 */

const ValidationConfig = {
  emailRegex: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  minPasswordLen: 6
};

const FormValidator = {
  init() {
    this.bindRealtimeValidation();
    this.bindPasswordStrength();
  },

  showError(inputId, show) {
    const errorEl = document.getElementById(`${inputId}-error`);
    if (errorEl) {
      errorEl.style.display = show ? 'block' : 'none';
    }
  },

  validateEmail(email) {
    return ValidationConfig.emailRegex.test(email);
  },

  bindRealtimeValidation() {
    // Email Validation
    const emailInputs = document.querySelectorAll('input[type="email"]');
    emailInputs.forEach(input => {
      input.addEventListener('blur', (e) => {
        const isValid = this.validateEmail(e.target.value);
        this.showError(e.target.id, !isValid && e.target.value !== '');
      });
    });

    // Password Validation
    const pwdInputs = document.querySelectorAll('input[type="password"]');
    pwdInputs.forEach(input => {
      input.addEventListener('blur', (e) => {
        const isValid = e.target.value.length >= ValidationConfig.minPasswordLen;
        this.showError(e.target.id, !isValid && e.target.value !== '');
      });
    });
  },

  bindPasswordStrength() {
    const regPassword = document.getElementById('reg-password');
    const strengthContainer = document.getElementById('pwd-strength-container');
    const strengthBar = document.getElementById('pwd-strength-bar');

    if (regPassword && strengthContainer && strengthBar) {
      regPassword.addEventListener('input', (e) => {
        const val = e.target.value;
        
        if (val.length === 0) {
          strengthContainer.style.display = 'none';
          return;
        }

        strengthContainer.style.display = 'block';
        
        let strength = 0;
        if (val.length >= 6) strength++;
        if (val.match(/[A-Z]/)) strength++;
        if (val.match(/[0-9]/)) strength++;
        if (val.match(/[^a-zA-Z0-9]/)) strength++;

        strengthBar.className = 'password-strength-bar';
        
        if (strength <= 1) {
          strengthBar.classList.add('strength-weak');
        } else if (strength === 2 || strength === 3) {
          strengthBar.classList.add('strength-medium');
        } else {
          strengthBar.classList.add('strength-strong');
        }
      });
    }
  }
};

document.addEventListener('DOMContentLoaded', () => FormValidator.init());
