/**
 * main.js
 * Handles global UI logic, component loading, and initialization
 */

const AppConfig = {
  componentsLoaded: 0,
  totalComponents: 2
};

// Function to fetch and inject HTML components
async function loadComponent(elementId, componentPath) {
  try {
    const response = await fetch(componentPath);
    if (!response.ok) throw new Error(`Failed to load ${componentPath}`);
    
    const html = await response.text();
    document.getElementById(elementId).innerHTML = html;
    
    AppConfig.componentsLoaded++;
    if (AppConfig.componentsLoaded === AppConfig.totalComponents) {
      // Dispatch event when all components are loaded so auth.js can run UI updates
      document.dispatchEvent(new Event('componentsLoaded'));
      initializeNavbar();
    }
  } catch (error) {
    console.error('Error loading component:', error);
  }
}

function initializeNavbar() {
  const menuBtn = document.getElementById('mobile-menu-btn');
  const navLinks = document.getElementById('nav-links');
  
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => {
      navLinks.classList.toggle('show');
    });
  }

  // Set active link based on current URL
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const links = document.querySelectorAll('.nav-link');
  
  links.forEach(link => {
    const href = link.getAttribute('href');
    if (href === currentPath) {
      link.classList.add('active');
    }
  });
}

// Utility: Generate unique ID
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format Date Utility
function formatDate(dateString) {
  const options = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
  // Load standard components
  if (document.getElementById('navbar-placeholder')) {
    loadComponent('navbar-placeholder', 'components/navbar.html');
  } else {
    AppConfig.componentsLoaded++;
  }
  
  if (document.getElementById('footer-placeholder')) {
    loadComponent('footer-placeholder', 'components/footer.html');
  } else {
    AppConfig.componentsLoaded++;
  }
});
