// Main Application JavaScript
const API_BASE_URL = 'http://localhost:5000/api';

// State
let currentUser = null;
let currentRole = null;
let socket = null;
let cart = JSON.parse(localStorage.getItem('cart')) || [];

// DOM Elements
const userRole = localStorage.getItem('userRole');

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initializeAuth();
  initializeSocket();
  loadUserData();
  
  // Initialize based on current page
  const currentPage = window.location.pathname.split('/').pop();
  console.log('Current page:', currentPage);
  
  // Global event listeners
  setupGlobalListeners();
});

// Authentication Functions
function initializeAuth() {
  currentUser = JSON.parse(localStorage.getItem('user'));
  currentRole = localStorage.getItem('userRole');
  
  // Update UI based on auth state
  updateAuthUI();
}

function updateAuthUI() {
  const authLinks = document.querySelectorAll('.auth-link');
  const userLinks = document.querySelectorAll('.user-link');
  const userInfo = document.getElementById('user-info');
  
  if (currentUser) {
    // Show user links, hide auth links
    authLinks.forEach(link => link.style.display = 'none');
    userLinks.forEach(link => link.style.display = 'block');
    
    if (userInfo) {
      userInfo.innerHTML = `
        <span>${currentUser.username}</span>
        <img src="${currentUser.profileImage || '/assets/images/default-avatar.png'}" alt="Profile">
      `;
    }
    
    // Load role-specific UI
    loadRoleSpecificUI();
  } else {
    // Show auth links, hide user links
    authLinks.forEach(link => link.style.display = 'block');
    userLinks.forEach(link => link.style.display = 'none');
    
    if (userInfo) {
      userInfo.innerHTML = '';
    }
  }
}

function loadRoleSpecificUI() {
  // Hide all role-specific sections
  document.querySelectorAll('.role-section').forEach(section => {
    section.style.display = 'none';
  });
  
  // Show current role section
  const roleSection = document.querySelector(`.role-section.${currentRole}`);
  if (roleSection) {
    roleSection.style.display = 'block';
  }
  
  // Update sidebar based on role
  updateSidebarForRole();
}

function updateSidebarForRole() {
  const sidebarLinks = document.querySelectorAll('.sidebar-menu a');
  
  sidebarLinks.forEach(link => {
    const requiredRole = link.dataset.role;
    if (requiredRole && requiredRole !== currentRole) {
      link.style.display = 'none';
    } else {
      link.style.display = 'block';
    }
  });
}

// Socket.io Functions
function initializeSocket() {
  if (!currentUser) return;
  
  socket = io(API_BASE_URL);
  
  socket.on('connect', () => {
    console.log('Connected to socket.io server');
    socket.emit('joinRoom', {
      userId: currentUser._id,
      role: currentRole
    });
  });
  
  // Listen for order updates
  socket.on('orderStatusUpdated', (data) => {
    console.log('Order status updated:', data);
    showNotification(`Order ${data.orderNumber} status changed to ${data.status}`, 'info');
    
    // Refresh orders if on orders page
    if (window.location.pathname.includes('orders')) {
      loadOrders();
    }
  });
  
  // Listen for new orders (restaurant)
  socket.on('newOrder', (data) => {
    if (currentRole === 'restaurant') {
      showNotification(`New order received: ${data.orderNumber}`, 'success');
      playNotificationSound();
    }
  });
  
  // Listen for delivery availability
  socket.on('deliveryAvailable', (data) => {
    if (currentRole === 'restaurant') {
      showNotification(`Delivery person available: ${data.username}`, 'info');
    }
  });
}

function playNotificationSound() {
  const audio = new Audio('/assets/sounds/notification.mp3');
  audio.play().catch(e => console.log('Audio play failed:', e));
}

// API Functions
async function makeRequest(url, method = 'GET', data = null, headers = {}) {
  const token = localStorage.getItem('token');
  
  const config = {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...headers
    }
  };
  
  if (data) {
    config.body = JSON.stringify(data);
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, config);
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Request failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('API request error:', error);
    showNotification(error.message, 'error');
    throw error;
  }
}

async function uploadFile(url, file, additionalData = {}) {
  const token = localStorage.getItem('token');
  
  const formData = new FormData();
  formData.append('file', file);
  
  Object.keys(additionalData).forEach(key => {
    formData.append(key, additionalData[key]);
  });
  
  try {
    const response = await fetch(`${API_BASE_URL}${url}`, {
      method: 'POST',
      headers: {
        'Authorization': token ? `Bearer ${token}` : ''
      },
      body: formData
    });
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Upload failed');
    }
    
    return await response.json();
  } catch (error) {
    console.error('Upload error:', error);
    showNotification(error.message, 'error');
    throw error;
  }
}

// User Data Functions
async function loadUserData() {
  try {
    if (currentUser) {
      const response = await makeRequest('/auth/me');
      currentUser = response;
      localStorage.setItem('user', JSON.stringify(currentUser));
      updateAuthUI();
    }
  } catch (error) {
    console.error('Failed to load user data:', error);
  }
}

// Authentication Functions
async function registerUser(userData) {
  try {
    const response = await makeRequest('/auth/register', 'POST', userData);
    showNotification('Registration successful! Please login.', 'success');
    
    // Redirect to login
    setTimeout(() => {
      window.location.href = '/login.html';
    }, 2000);
    
    return response;
  } catch (error) {
    throw error;
  }
}

async function loginUser(credentials) {
  try {
    const response = await makeRequest('/auth/login', 'POST', credentials);
    
    // Store user data
    localStorage.setItem('token', response.token);
    localStorage.setItem('user', JSON.stringify(response));
    localStorage.setItem('userRole', response.role);
    
    currentUser = response;
    currentRole = response.role;
    
    updateAuthUI();
    initializeSocket();
    
    // Redirect based on role
    redirectToDashboard();
    
    return response;
  } catch (error) {
    throw error;
  }
}

function redirectToDashboard() {
  switch (currentRole) {
    case 'user':
      window.location.href = '/user/index.html';
      break;
    case 'restaurant':
      window.location.href = '/restaurant/index.html';
      break;
    case 'delivery':
      window.location.href = '/delivery/index.html';
      break;
    case 'admin':
      window.location.href = '/admin/index.html';
      break;
    default:
      window.location.href = '/index.html';
  }
}

async function logout() {
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  localStorage.removeItem('userRole');
  localStorage.removeItem('cart');
  
  currentUser = null;
  currentRole = null;
  
  if (socket) {
    socket.disconnect();
    socket = null;
  }
  
  updateAuthUI();
  
  window.location.href = '/index.html';
}

// Cart Functions
function addToCart(product, quantity = 1) {
  const existingItem = cart.find(item => item.product._id === product._id);
  
  if (existingItem) {
    existingItem.quantity += quantity;
  } else {
    cart.push({
      product,
      quantity,
      price: product.price
    });
  }
  
  saveCart();
  showNotification(`${product.name} added to cart`, 'success');
  updateCartUI();
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.product._id !== productId);
  saveCart();
  updateCartUI();
}

function updateCartItemQuantity(productId, quantity) {
  const item = cart.find(item => item.product._id === productId);
  if (item) {
    item.quantity = quantity;
    saveCart();
    updateCartUI();
  }
}

function saveCart() {
  localStorage.setItem('cart', JSON.stringify(cart));
}

function clearCart() {
  cart = [];
  saveCart();
  updateCartUI();
}

function getCartTotal() {
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function getCartCount() {
  return cart.reduce((count, item) => count + item.quantity, 0);
}

function updateCartUI() {
  const cartCountElements = document.querySelectorAll('.cart-count');
  const cartTotalElements = document.querySelectorAll('.cart-total');
  
  cartCountElements.forEach(el => {
    el.textContent = getCartCount();
  });
  
  cartTotalElements.forEach(el => {
    el.textContent = `${getCartTotal().toFixed(2)} EGP`;
  });
  
  // Update cart dropdown
  updateCartDropdown();
}

function updateCartDropdown() {
  const cartDropdown = document.getElementById('cart-dropdown');
  if (!cartDropdown) return;
  
  if (cart.length === 0) {
    cartDropdown.innerHTML = '<div class="empty-state"><i class="fas fa-shopping-cart"></i><p>Your cart is empty</p></div>';
    return;
  }
  
  cartDropdown.innerHTML = `
    <div class="cart-items">
      ${cart.map(item => `
        <div class="cart-item" data-product-id="${item.product._id}">
          <img src="${item.product.images[0] || '/assets/images/default-food.png'}" alt="${item.product.name}" class="cart-item-image">
          <div class="cart-item-info">
            <h4>${item.product.name}</h4>
            <p>${item.quantity} x ${item.price} EGP</p>
          </div>
          <button class="btn btn-sm btn-danger remove-from-cart" data-product-id="${item.product._id}">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      `).join('')}
    </div>
    <div class="cart-footer">
      <p>Total: ${getCartTotal().toFixed(2)} EGP</p>
      <button class="btn btn-primary btn-block checkout-btn">Checkout</button>
    </div>
  `;
  
  // Add event listeners
  document.querySelectorAll('.remove-from-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const productId = e.target.closest('.remove-from-cart').dataset.productId;
      removeFromCart(productId);
    });
  });
  
  document.querySelector('.checkout-btn').addEventListener('click', () => {
    window.location.href = '/user/checkout.html';
  });
}

// Order Functions
async function createOrder(orderData) {
  try {
    const response = await makeRequest('/user/orders', 'POST', orderData);
    
    // Clear cart
    clearCart();
    
    showNotification('Order placed successfully!', 'success');
    
    // Redirect to orders page
    setTimeout(() => {
      window.location.href = '/user/orders.html';
    }, 2000);
    
    return response;
  } catch (error) {
    throw error;
  }
}

async function loadOrders(status = null) {
  try {
    let url = '/user/orders';
    if (status) {
      url += `?status=${status}`;
    }
    
    const response = await makeRequest(url);
    
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function cancelOrder(orderId) {
  try {
    const response = await makeRequest(`/user/orders/${orderId}/cancel`, 'PUT');
    showNotification('Order cancelled successfully', 'success');
    
    // Refresh orders
    loadOrders();
    
    return response;
  } catch (error) {
    throw error;
  }
}

// Restaurant Functions
async function loadRestaurants(params = {}) {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `/user/restaurants${queryString ? '?' + queryString : ''}`;
    
    const response = await makeRequest(url);
    
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function loadRestaurantMenu(restaurantId) {
  try {
    const response = await makeRequest(`/user/restaurants/${restaurantId}/menu`);
    return response.data;
  } catch (error) {
    throw error;
  }
}

// Delivery Functions
async function registerAsDelivery(deliveryData) {
  try {
    const response = await makeRequest('/delivery/register', 'POST', deliveryData);
    showNotification('Delivery registration submitted! Waiting for approval.', 'success');
    return response;
  } catch (error) {
    throw error;
  }
}

async function updateDeliveryAvailability(isAvailable) {
  try {
    const response = await makeRequest('/delivery/availability', 'PUT', { isAvailable });
    showNotification(`Delivery availability updated to ${isAvailable ? 'Available' : 'Unavailable'}`, 'success');
    return response;
  } catch (error) {
    throw error;
  }
}

async function acceptOrder(orderId) {
  try {
    const response = await makeRequest(`/delivery/orders/${orderId}/accept`, 'PUT');
    showNotification('Order accepted successfully!', 'success');
    
    // Refresh available orders
    loadAvailableOrders();
    
    return response;
  } catch (error) {
    throw error;
  }
}

async function completeOrder(orderId) {
  try {
    const response = await makeRequest(`/delivery/orders/${orderId}/complete`, 'PUT');
    showNotification('Order delivered successfully!', 'success');
    
    // Refresh orders
    loadCurrentOrder();
    loadDeliveryHistory();
    
    return response;
  } catch (error) {
    throw error;
  }
}

async function loadAvailableOrders() {
  try {
    const response = await makeRequest('/delivery/orders/available');
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function loadCurrentOrder() {
  try {
    const response = await makeRequest('/delivery/orders/current');
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function loadDeliveryHistory() {
  try {
    const response = await makeRequest('/delivery/orders/history');
    return response.data;
  } catch (error) {
    throw error;
  }
}

// Admin Functions
async function loadAdminStats() {
  try {
    const response = await makeRequest('/admin/stats');
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function loadAllUsers(params = {}) {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `/admin/users${queryString ? '?' + queryString : ''}`;
    
    const response = await makeRequest(url);
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function loadAllRestaurants(params = {}) {
  try {
    const queryString = new URLSearchParams(params).toString();
    const url = `/admin/restaurants${queryString ? '?' + queryString : ''}`;
    
    const response = await makeRequest(url);
    return response.data;
  } catch (error) {
    throw error;
  }
}

async function approveRestaurant(restaurantId) {
  try {
    const response = await makeRequest(`/admin/restaurants/${restaurantId}/approve`, 'PUT');
    showNotification('Restaurant approved successfully', 'success');
    return response;
  } catch (error) {
    throw error;
  }
}

async function rejectRestaurant(restaurantId) {
  try {
    const response = await makeRequest(`/admin/restaurants/${restaurantId}/reject`, 'PUT');
    showNotification('Restaurant rejected successfully', 'success');
    return response;
  } catch (error) {
    throw error;
  }
}

async function verifyDelivery(deliveryId) {
  try {
    const response = await makeRequest(`/admin/deliveries/${deliveryId}/verify`, 'PUT');
    showNotification('Delivery person verified successfully', 'success');
    return response;
  } catch (error) {
    throw error;
  }
}

// UI Functions
function showNotification(message, type = 'info') {
  // Remove existing notifications
  document.querySelectorAll('.toast').forEach(toast => {
    toast.remove();
  });
  
  // Create new notification
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `
    <span>${message}</span>
    <span class="close-btn" onclick="this.parentElement.remove()">&times;</span>
  `;
  
  document.body.appendChild(toast);
  
  // Auto remove after 5 seconds
  setTimeout(() => {
    toast.remove();
  }, 5000);
}

function showModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.add('active');
  }
}

function hideModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) {
    modal.classList.remove('active');
  }
}

function toggleSidebar() {
  const sidebar = document.querySelector('.sidebar');
  if (sidebar) {
    sidebar.classList.toggle('active');
  }
}

function setupGlobalListeners() {
  // Cart dropdown toggle
  const cartToggle = document.getElementById('cart-toggle');
  const cartDropdown = document.getElementById('cart-dropdown');
  
  if (cartToggle && cartDropdown) {
    cartToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      cartDropdown.classList.toggle('active');
    });
    
    document.addEventListener('click', () => {
      cartDropdown.classList.remove('active');
    });
    
    cartDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
  
  // Notification dropdown toggle
  const notificationToggle = document.getElementById('notification-toggle');
  const notificationDropdown = document.getElementById('notification-dropdown');
  
  if (notificationToggle && notificationDropdown) {
    notificationToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      notificationDropdown.classList.toggle('active');
    });
    
    document.addEventListener('click', () => {
      notificationDropdown.classList.remove('active');
    });
    
    notificationDropdown.addEventListener('click', (e) => {
      e.stopPropagation();
    });
  }
  
  // Logout button
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
      e.preventDefault();
      logout();
    });
  }
  
  // Sidebar toggle for mobile
  const sidebarToggle = document.querySelector('.toggle-sidebar');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', toggleSidebar);
  }
  
  // Close modals when clicking outside
  document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        hideModal(modal.id);
      }
    });
  });
  
  // Close modal buttons
  document.querySelectorAll('.modal-close').forEach(btn => {
    btn.addEventListener('click', () => {
      const modal = btn.closest('.modal');
      if (modal) {
        hideModal(modal.id);
      }
    });
  });
  
  // Tab navigation
  document.querySelectorAll('.tabs').forEach(tabs => {
    const tabButtons = tabs.querySelectorAll('.tab');
    const tabContents = tabs.nextElementSibling.querySelectorAll('.tab-content');
    
    tabButtons.forEach((btn, index) => {
      btn.addEventListener('click', () => {
        // Remove active class from all buttons and contents
        tabButtons.forEach(b => b.classList.remove('active'));
        tabContents.forEach(c => c.classList.remove('active'));
        
        // Add active class to clicked button and corresponding content
        btn.classList.add('active');
        if (tabContents[index]) {
          tabContents[index].classList.add('active');
        }
      });
    });
  });
}

// Utility Functions
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
}

function formatCurrency(amount) {
  return `${amount.toFixed(2)} EGP`;
}

function generateOrderNumber() {
  return `ORD-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon/2) * Math.sin(dLon/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c;
}

// Export functions for use in other scripts
window.app = {
  makeRequest,
  uploadFile,
  showNotification,
  showModal,
  hideModal,
  formatDate,
  formatCurrency,
  // Auth
  registerUser,
  loginUser,
  logout,
  // Cart
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  getCartTotal,
  getCartCount,
  updateCartUI,
  // Orders
  createOrder,
  loadOrders,
  cancelOrder,
  // Restaurants
  loadRestaurants,
  loadRestaurantMenu,
  // Delivery
  registerAsDelivery,
  updateDeliveryAvailability,
  acceptOrder,
  completeOrder,
  loadAvailableOrders,
  loadCurrentOrder,
  loadDeliveryHistory,
  // Admin
  loadAdminStats,
  loadAllUsers,
  loadAllRestaurants,
  approveRestaurant,
  rejectRestaurant,
  verifyDelivery,
  // State
  getCurrentUser: () => currentUser,
  getCurrentRole: () => currentRole
};
