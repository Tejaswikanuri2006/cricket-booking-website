/**
 * booking.js
 * Handles ground selection, time slots, pricing, and booking history
 */

const BookingConfig = {
  BOOKINGS_KEY: 'cricbook_bookings',
  hours: ['06:00 AM', '08:00 AM', '10:00 AM', '12:00 PM', '02:00 PM', '04:00 PM', '06:00 PM', '08:00 PM'],
  
  // Duplicated here for simplicity, ideally should be fetched from an API/JSON
  groundsDb: [
    { id: "g1", name: "Spartan Arena Stadium", location: "Downtown Complex, Sector 45", image: "images/ground2.jpg", price: 2500 },
    { id: "g2", name: "Greenways Local Pitch", location: "Kothrud South", image: "images/ground1.jpg", price: 1200 },
    { id: "g3", name: "Lords Turf Center", location: "Viman Nagar", image: "images/banner.jpg", price: 3500 },
    { id: "g4", name: "Sunrise Cricket Ground", location: "Hinjewadi Phase 2", image: "images/ground1.jpg", price: 1500 }
  ]
};

const BookingState = {
  groundId: null,
  groundData: null,
  selectedDate: null,
  selectedTime: null
};

const BookingService = {
  init() {
    this.extractUrlParams();
    this.checkAuthState();
    this.renderBookingInterface();
    this.bindEvents();
  },

  getAllBookings() {
    const raw = localStorage.getItem(BookingConfig.BOOKINGS_KEY);
    return raw ? JSON.parse(raw) : [];
  },

  saveBooking(booking) {
    const bookings = this.getAllBookings();
    bookings.push(booking);
    localStorage.setItem(BookingConfig.BOOKINGS_KEY, JSON.stringify(bookings));
  },

  extractUrlParams() {
    const params = new URLSearchParams(window.location.search);
    BookingState.groundId = params.get('id');
    
    if (BookingState.groundId) {
      BookingState.groundData = BookingConfig.groundsDb.find(g => g.id === BookingState.groundId);
    }
  },

  checkAuthState() {
    const authPrompt = document.getElementById('auth-prompt');
    const interface = document.getElementById('booking-interface');
    
    // Only check auth state if we are actually on the booking page
    if (!authPrompt || !interface) return;

    if (!AuthService.isLoggedIn()) {
      authPrompt.style.display = 'block';
      interface.style.display = 'none';
    } else {
      authPrompt.style.display = 'none';
      if (BookingState.groundData) {
        interface.style.display = 'grid';
      } else {
        // No ground ID, fallback
        interface.innerHTML = '<div class="glass-panel" style="padding:40px;text-align:center"><h3>Invalid Ground Selected</h3><a href="grounds.html" class="btn btn-primary mt-3">Go Back</a></div>';
        interface.style.display = 'block';
      }
    }
  },

  renderDates() {
    const container = document.getElementById('date-selector');
    if (!container) return;
    
    container.innerHTML = '';
    
    // Generate next 7 days
    for (let i = 0; i < 7; i++) {
      const date = new Date();
      date.setDate(date.getDate() + i);
      
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      const dayNum = date.getDate();
      
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const dayStr = String(date.getDate()).padStart(2, '0');
      const fullDate = `${year}-${month}-${dayStr}`;
      
      const btn = document.createElement('div');
      btn.className = `date-btn ${i === 0 ? 'active' : ''}`;
      btn.dataset.date = fullDate;
      btn.innerHTML = `
        <span class="date-day">${dayName}</span>
        <span class="date-number">${dayNum}</span>
      `;
      
      btn.addEventListener('click', (e) => this.selectDate(e.currentTarget, fullDate));
      container.appendChild(btn);
    }

    // Default select today
    const d = new Date();
    const firstDate = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
    BookingState.selectedDate = firstDate;
  },

  selectDate(btnEl, dateStr) {
    document.querySelectorAll('.date-btn').forEach(b => b.classList.remove('active'));
    btnEl.classList.add('active');
    BookingState.selectedDate = dateStr;
    BookingState.selectedTime = null; // Reset time
    
    this.renderTimeSlots();
    this.updateSummary();
  },

  renderTimeSlots() {
    const container = document.getElementById('time-slots');
    if (!container) return;
    
    container.innerHTML = '';
    
    const todayDate = new Date();
    const todayStr = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
    const isToday = BookingState.selectedDate === todayStr;
    const now = new Date();
    
    BookingConfig.hours.forEach((time, index) => {
      let isPastSlot = false;
      if (isToday) {
        const [timePart, ampm] = time.split(' ');
        const [hours, minutes] = timePart.split(':');
        let slotHours = parseInt(hours);
        if (ampm === 'PM' && slotHours !== 12) slotHours += 12;
        if (ampm === 'AM' && slotHours === 12) slotHours = 0;
        
        if (slotHours < now.getHours() || (slotHours === now.getHours() && parseInt(minutes) < now.getMinutes())) {
          isPastSlot = true;
        }
      }

      // Mock some random slots as booked, plus mark past slots as booked
      const isBooked = isPastSlot || Math.random() > 0.7; 
      
      const btn = document.createElement('div');
      btn.className = `slot-btn ${isBooked ? 'booked' : ''}`;
      btn.textContent = time;
      btn.dataset.time = time;
      
      if (!isBooked) {
        btn.addEventListener('click', (e) => this.selectTime(e.currentTarget, time));
      }
      
      container.appendChild(btn);
    });
  },

  selectTime(btnEl, timeStr) {
    document.querySelectorAll('.slot-btn').forEach(b => b.classList.remove('selected'));
    btnEl.classList.add('selected');
    BookingState.selectedTime = timeStr;
    
    this.updateSummary();
  },

  renderBookingInterface() {
    if (!BookingState.groundData) return;
    
    // Populate header info
    const gTitle = document.getElementById('ground-title');
    const gLoc = document.getElementById('ground-location');
    const gImg = document.getElementById('ground-img');
    const sGround = document.getElementById('summary-ground');
    const sPrice = document.getElementById('summary-price');
    
    if(gTitle) gTitle.textContent = BookingState.groundData.name;
    if(gLoc) gLoc.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg> ${BookingState.groundData.location}`;
    if(gImg) gImg.src = BookingState.groundData.image;
    if(sGround) sGround.textContent = BookingState.groundData.name;
    if(sPrice) sPrice.textContent = `₹${BookingState.groundData.price}`;

    this.renderDates();
    this.renderTimeSlots();
  },

  updateSummary() {
    const sDate = document.getElementById('summary-date');
    const sTime = document.getElementById('summary-time');
    const sTotal = document.getElementById('summary-total-price');
    const btn = document.getElementById('confirm-booking-btn');
    
    if (!sDate || !sTime || !sTotal || !btn) return;

    if (BookingState.selectedDate) {
      const d = new Date(BookingState.selectedDate);
      sDate.textContent = d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    }

    if (BookingState.selectedTime) {
      sTime.textContent = BookingState.selectedTime;
      sTotal.textContent = `₹${BookingState.groundData.price}`;
      btn.disabled = false;
    } else {
      sTime.textContent = 'Select a time';
      sTotal.textContent = '₹0';
      btn.disabled = true;
    }
  },

  bindEvents() {
    const btn = document.getElementById('confirm-booking-btn');
    if (btn) {
      btn.addEventListener('click', () => {
        const user = AuthService.getUser();
        if (!user) return;

        const newBooking = {
          id: 'bk_' + Date.now(),
          userId: user.id,
          groundId: BookingState.groundId,
          groundName: BookingState.groundData.name,
          date: BookingState.selectedDate,
          time: BookingState.selectedTime,
          price: BookingState.groundData.price,
          status: 'Confirmed',
          bookedAt: new Date().toISOString()
        };

        this.saveBooking(newBooking);
        
        // Redirect to success explicitly passing ID
        window.location.href = `booking-success.html?b_id=${newBooking.id}`;
      });
    }
  },

  // --- DASHBOARD METHODS ---
  renderDashboard() {
    const user = AuthService.getUser();
    if (!user) return;

    const allBookings = this.getAllBookings();
    const myBookings = allBookings.filter(b => b.userId === user.id).sort((a, b) => new Date(b.bookedAt) - new Date(a.bookedAt));

    const listContainer = document.getElementById('dashboard-booking-list');
    const emptyState = document.getElementById('empty-state');
    
    // Stats elements
    const statTotal = document.getElementById('stat-total');
    const statUp = document.getElementById('stat-upcoming');
    const statSpent = document.getElementById('stat-spent');

    if (!listContainer) return; // Not on dashboard page

    if (myBookings.length === 0) {
      emptyState.style.display = 'block';
      listContainer.style.display = 'none';
      return;
    }

    emptyState.style.display = 'none';
    listContainer.innerHTML = '';
    
    let totalSpent = 0;
    let upcomingCount = 0;

    myBookings.forEach(b => {
      totalSpent += b.price;
      
      // Check if upcoming (simplified logic)
      const isUpcoming = new Date(b.date) >= new Date(new Date().setHours(0,0,0,0));
      if(isUpcoming) upcomingCount++;

      const item = document.createElement('div');
      item.className = 'booking-item glass-panel';
      if (!isUpcoming) {
        item.style.borderLeftColor = 'var(--text-muted)';
      }

      item.innerHTML = `
        <div class="booking-item-details">
          <h4>${b.groundName}</h4>
          <div class="booking-item-meta">
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:text-bottom"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg> ${formatDate(b.date)}</span>
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:text-bottom"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg> ${b.time}</span>
            <span><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:text-bottom"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg> ₹${b.price}</span>
          </div>
        </div>
        <div class="booking-item-action">
          <span class="status-badge ${isUpcoming ? 'status-upcoming' : 'status-completed'}">
            ${isUpcoming ? 'Upcoming' : 'Completed'}
          </span>
          <div style="font-size: 0.75rem; color: var(--text-muted); margin-top: 5px;">ID: ${b.id}</div>
          ${isUpcoming ? `<button class="btn btn-secondary btn-sm mt-2" style="width: 100%; border: 1px solid var(--danger); color: var(--danger);" onclick="BookingService.cancelBooking('${b.id}')">Cancel</button>` : ''}
        </div>
      `;
      
      listContainer.appendChild(item);
    });

    // Update stats
    if(statTotal) statTotal.textContent = myBookings.length;
    if(statUp) statUp.textContent = upcomingCount;
    if(statSpent) statSpent.textContent = `₹${totalSpent.toLocaleString()}`;
  },

  cancelBooking(id) {
    if(confirm('Are you sure you want to cancel this booking?')) {
      let bookings = this.getAllBookings();
      bookings = bookings.filter(b => b.id !== id);
      localStorage.setItem(BookingConfig.BOOKINGS_KEY, JSON.stringify(bookings));
      this.renderDashboard();
    }
  }
};

// Initialize
if (window.location.pathname.includes('booking.html')) {
  document.addEventListener('DOMContentLoaded', () => BookingService.init());
}
