/* ==========================================================================
   PREMIUM WALLPAPERHUB - LOGIC ENGINE
   ========================================================================== */

// 1. DYNAMIC CURATED WALLPAPER DATA
const WALLPAPERS = [
  {
    id: "wp-cyberpunk",
    title: "Neo Tokyo 2099",
    category: "Cyberpunk",
    creator: "VaporFox",
    src: "assets/cyberpunk.png",
    likes: 1250,
    downloads: 852
  },
  {
    id: "wp-space",
    title: "Orion Stellar Cloud",
    category: "Space",
    creator: "AstroPanda",
    src: "assets/space.png",
    likes: 2310,
    downloads: 1420
  },
  {
    id: "wp-abstract",
    title: "Liquid Satin Wave",
    category: "Abstract",
    creator: "AestheticCore",
    src: "assets/abstract.png",
    likes: 942,
    downloads: 512
  },
  {
    id: "wp-minimal",
    title: "Solitude Peaks",
    category: "Minimalist",
    creator: "ZenDraws",
    src: "assets/minimal.png",
    likes: 1675,
    downloads: 902
  }
];

// 2. CORE APPLICATION STATE STORE
const state = {
  activeTab: "home",
  currentUser: null,
  favorites: [],
  searchQuery: "",
  selectedCategory: "all",
  authMode: "signin", // 'signin' or 'signup'
  downloadsCount: 0,
  activityLogs: []
};

// 3. DOM ELEMENT CACHING
const DOM = {
  // Navigation
  navHome: document.getElementById("nav-home"),
  navCategories: document.getElementById("nav-categories"),
  navFavorites: document.getElementById("nav-favorites"),
  logoBtn: document.getElementById("logo-btn"),
  
  // Tab panels
  panelHome: document.getElementById("panel-home"),
  panelCategories: document.getElementById("panel-categories"),
  panelFavorites: document.getElementById("panel-favorites"),
  panelProfile: document.getElementById("panel-profile"),
  
  // Header Actions & Auth Status
  headerAuthBtn: document.getElementById("header-auth-btn"),
  userAvatarBtn: document.getElementById("user-avatar-btn"),
  headerAvatarImg: document.getElementById("header-avatar-img"),
  headerUserName: document.getElementById("header-user-name"),
  
  // Hero Search Elements
  heroBanner: document.getElementById("hero-banner"),
  gallerySearch: document.getElementById("gallery-search"),
  clearSearch: document.getElementById("clear-search"),
  suggestionPills: document.querySelectorAll(".suggest-pill"),
  
  // Gallery Grids
  homeGalleryGrid: document.getElementById("home-gallery-grid"),
  categoryGalleryGrid: document.getElementById("category-gallery-grid"),
  favoritesGalleryGrid: document.getElementById("favorites-gallery-grid"),
  
  // Dynamic Locked/Empty Views
  favoritesLocked: document.getElementById("favorites-locked"),
  favoritesEmpty: document.getElementById("favorites-empty"),
  favoritesContent: document.getElementById("favorites-content"),
  favLockSigninBtn: document.getElementById("fav-lock-signin-btn"),
  favDiscoverBtn: document.getElementById("fav-discover-btn"),
  
  profileLocked: document.getElementById("profile-locked"),
  profileContent: document.getElementById("profile-content"),
  profileLockSigninBtn: document.getElementById("profile-lock-signin-btn"),
  
  // Profile Workspace Elements
  profileAvatarDisplay: document.getElementById("profile-avatar-display"),
  profileNameDisplay: document.getElementById("profile-name-display"),
  profileEmailDisplay: document.getElementById("profile-email-display"),
  profileFavCount: document.getElementById("profile-fav-count"),
  profileDlCount: document.getElementById("profile-dl-count"),
  profileSignoutBtn: document.getElementById("profile-signout-btn"),
  profileActivityList: document.getElementById("profile-activity-list"),
  avatarOpts: document.querySelectorAll(".avatar-opt"),
  
  // Auth Modal Controls
  authModal: document.getElementById("auth-modal"),
  closeAuthModal: document.getElementById("close-auth-modal"),
  authModeToggle: document.getElementById("auth-mode-toggle"),
  authTitle: document.getElementById("auth-title"),
  authSubtitle: document.getElementById("auth-subtitle"),
  authAlertMessage: document.getElementById("auth-alert-message"),
  authInputsForm: document.getElementById("auth-inputs-form"),
  signupNameGroup: document.getElementById("signup-name-group"),
  authSubmitBtnText: document.getElementById("auth-submit-btn-text"),
  authTogglePromptText: document.getElementById("auth-toggle-prompt-text"),
  
  // Form fields
  authUsername: document.getElementById("auth-username"),
  authEmail: document.getElementById("auth-email"),
  authPassword: document.getElementById("auth-password"),
  passwordToggle: document.getElementById("password-toggle"),
  
  // Form Error indicators
  errUsername: document.getElementById("err-username"),
  errEmail: document.getElementById("err-email"),
  errPassword: document.getElementById("err-password")
};

// ==========================================================================
// APPLICATION INITIALIZATION & LIFE CYCLE
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  initializeSession();
  setupEventListeners();
  renderHomeGallery();
  renderCategoryGallery();
});

// Sync user session and initial metrics
function initializeSession() {
  const session = JSON.parse(localStorage.getItem("wp_session"));
  if (session) {
    state.currentUser = session;
    loadUserData(session.email);
    updateAuthUI(true);
  } else {
    state.currentUser = null;
    updateAuthUI(false);
  }
}

// Load account statistics and logs
function loadUserData(email) {
  const users = JSON.parse(localStorage.getItem("wp_users")) || [];
  const user = users.find(u => u.email === email);
  if (user) {
    state.currentUser = user;
    
    // Load favorites
    const savedFavs = localStorage.getItem(`wp_favs_${user.email}`);
    state.favorites = savedFavs ? JSON.parse(savedFavs) : [];
    
    // Load stats
    state.downloadsCount = parseInt(localStorage.getItem(`wp_dls_${user.email}`)) || 0;
    
    // Load activity logs
    const savedLogs = localStorage.getItem(`wp_logs_${user.email}`);
    state.activityLogs = savedLogs ? JSON.parse(savedLogs) : [
      { text: "Account securely authenticated", time: new Date().toLocaleTimeString() }
    ];
  }
}

// Persist current session and variables
function saveUserData() {
  if (!state.currentUser) return;
  
  // Save favorites
  localStorage.setItem(`wp_favs_${state.currentUser.email}`, JSON.stringify(state.favorites));
  
  // Save downloads
  localStorage.setItem(`wp_dls_${state.currentUser.email}`, state.downloadsCount.toString());
  
  // Save activity logs
  localStorage.setItem(`wp_logs_${state.currentUser.email}`, JSON.stringify(state.activityLogs));
  
  // Update general user record
  const users = JSON.parse(localStorage.getItem("wp_users")) || [];
  const index = users.findIndex(u => u.email === state.currentUser.email);
  if (index !== -1) {
    users[index] = state.currentUser;
    localStorage.setItem("wp_users", JSON.stringify(users));
  }
}

// Add user activity log
function logActivity(text) {
  const newLog = {
    text: text,
    time: new Date().toLocaleTimeString()
  };
  state.activityLogs.unshift(newLog);
  if (state.activityLogs.length > 8) state.activityLogs.pop(); // Keep list short
  saveUserData();
  renderProfileWorkspace();
}

// ==========================================================================
// CORE SINGLE-PAGE APPLICATION ROUTER
// ==========================================================================
function switchTab(tabId) {
  state.activeTab = tabId;
  
  // Update header nav buttons active states
  const navBtns = [DOM.navHome, DOM.navCategories, DOM.navFavorites, DOM.userAvatarBtn];
  navBtns.forEach(btn => {
    if (btn) {
      if (btn.getAttribute("data-tab") === tabId || (btn.id === "user-avatar-btn" && tabId === "profile")) {
        btn.classList.add("active");
      } else {
        btn.classList.remove("active");
      }
    }
  });

  // Switch display panel visibility
  const panels = [DOM.panelHome, DOM.panelCategories, DOM.panelFavorites, DOM.panelProfile];
  panels.forEach(panel => {
    if (panel) {
      if (panel.id === `panel-${tabId}`) {
        panel.classList.add("active");
      } else {
        panel.classList.remove("active");
      }
    }
  });

  // Toggle Search Banner (only visible in Home and Categories views)
  if (tabId === "home" || tabId === "categories") {
    DOM.heroBanner.classList.remove("hidden");
  } else {
    DOM.heroBanner.classList.add("hidden");
  }

  // Handle Dynamic States on Tab Switch
  if (tabId === "favorites") {
    renderFavoritesTab();
  } else if (tabId === "profile") {
    renderProfileTab();
  }
}

// Favorites view loader
function renderFavoritesTab() {
  if (!state.currentUser) {
    DOM.favoritesLocked.classList.remove("hidden");
    DOM.favoritesEmpty.classList.add("hidden");
    DOM.favoritesContent.classList.add("hidden");
  } else if (state.favorites.length === 0) {
    DOM.favoritesLocked.classList.add("hidden");
    DOM.favoritesEmpty.classList.remove("hidden");
    DOM.favoritesContent.classList.add("hidden");
  } else {
    DOM.favoritesLocked.classList.add("hidden");
    DOM.favoritesEmpty.classList.add("hidden");
    DOM.favoritesContent.classList.remove("hidden");
    renderFavoritesGallery();
  }
}

// Profile view loader
function renderProfileTab() {
  if (!state.currentUser) {
    DOM.profileLocked.classList.remove("hidden");
    DOM.profileContent.classList.add("hidden");
  } else {
    DOM.profileLocked.classList.add("hidden");
    DOM.profileContent.classList.remove("hidden");
    renderProfileWorkspace();
  }
}

// Populate user profile workspace details
function renderProfileWorkspace() {
  if (!state.currentUser) return;
  DOM.profileAvatarDisplay.src = state.currentUser.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=Felix";
  DOM.profileNameDisplay.textContent = state.currentUser.name;
  DOM.profileEmailDisplay.textContent = state.currentUser.email;
  DOM.profileFavCount.textContent = state.favorites.length;
  DOM.profileDlCount.textContent = state.downloadsCount;

  // Render logs
  DOM.profileActivityList.innerHTML = state.activityLogs.map((log, index) => `
    <div class="activity-item ${index === 0 ? 'active' : ''}">
      <div class="activity-time">${log.time}</div>
      <div class="activity-text">${log.text}</div>
    </div>
  `).join("");

  // Highlight selected avatar option
  const currentSeed = state.currentUser.avatarSeed || "Felix";
  DOM.avatarOpts.forEach(opt => {
    if (opt.getAttribute("data-seed") === currentSeed) {
      opt.classList.add("selected");
    } else {
      opt.classList.remove("selected");
    }
  });
}

// ==========================================================================
// DYNAMIC GALLERY RENDERING ENGINES
// ==========================================================================

// Build custom individual wallpaper HTML structure
function createWallpaperCard(wp) {
  const isLiked = state.favorites.includes(wp.id);
  return `
    <div class="wallpaper-card" data-id="${wp.id}">
      <img src="${wp.src}" alt="${wp.title}">
      <div class="card-action-triggers">
        <button class="card-btn love-btn ${isLiked ? 'liked' : ''}" data-id="${wp.id}" aria-label="Like wallpaper">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
        </button>
        <button class="card-btn dl-btn" data-id="${wp.id}" data-src="${wp.src}" aria-label="Download wallpaper">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
        </button>
      </div>
      <div class="wallpaper-details">
        <h4 class="wallpaper-title">${wp.title}</h4>
        <div class="wallpaper-meta-row">
          <span class="wallpaper-creator">by ${wp.creator}</span>
          <div class="wallpaper-metrics">
            <span class="metric-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></svg>
              <span>${wp.likes + (isLiked ? 1 : 0)}</span>
            </span>
            <span class="metric-item">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
              <span>${wp.downloads}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  `;
}

// Search utility
function filterWallpapers(list) {
  return list.filter(wp => {
    const matchesSearch = state.searchQuery === "" || 
      wp.title.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      wp.category.toLowerCase().includes(state.searchQuery.toLowerCase()) ||
      wp.creator.toLowerCase().includes(state.searchQuery.toLowerCase());
    
    const matchesCategory = state.selectedCategory === "all" || 
      wp.category.toLowerCase() === state.selectedCategory.toLowerCase();

    return matchesSearch && matchesCategory;
  });
}

// Render Showcase grid
function renderHomeGallery() {
  const filtered = filterWallpapers(WALLPAPERS);
  if (filtered.length === 0) {
    DOM.homeGalleryGrid.innerHTML = `
      <div class="locked-state" style="grid-column: 1/-1; min-height: 250px;">
        <div class="glass-card locked-card" style="padding: 30px;">
          <h4>No Wallpapers Found</h4>
          <p style="margin-bottom: 0;">We couldn't find any assets matching your search query. Try clearing filters.</p>
        </div>
      </div>
    `;
    return;
  }
  DOM.homeGalleryGrid.innerHTML = filtered.map(createWallpaperCard).join("");
  attachGalleryCardListeners(DOM.homeGalleryGrid);
}

// Render Category grid
function renderCategoryGallery() {
  const filtered = filterWallpapers(WALLPAPERS);
  if (filtered.length === 0) {
    DOM.categoryGalleryGrid.innerHTML = `
      <div class="locked-state" style="grid-column: 1/-1; min-height: 250px;">
        <div class="glass-card locked-card" style="padding: 30px;">
          <h4>No Wallpapers Found</h4>
          <p style="margin-bottom: 0;">No wallpapers matches this category currently.</p>
        </div>
      </div>
    `;
    return;
  }
  DOM.categoryGalleryGrid.innerHTML = filtered.map(createWallpaperCard).join("");
  attachGalleryCardListeners(DOM.categoryGalleryGrid);
}

// Render Bookmarked grid
function renderFavoritesGallery() {
  const favItems = WALLPAPERS.filter(wp => state.favorites.includes(wp.id));
  const filtered = filterWallpapers(favItems);
  if (filtered.length === 0) {
    DOM.favoritesGalleryGrid.innerHTML = `
      <div class="locked-state" style="grid-column: 1/-1; min-height: 250px;">
        <div class="glass-card locked-card" style="padding: 30px;">
          <h4>No Bookmarked Items Found</h4>
          <p style="margin-bottom: 0;">Try matching with search query or add new wallpapers to list.</p>
        </div>
      </div>
    `;
    return;
  }
  DOM.favoritesGalleryGrid.innerHTML = filtered.map(createWallpaperCard).join("");
  attachGalleryCardListeners(DOM.favoritesGalleryGrid);
}

// Attach inner heart / download click handlers
function attachGalleryCardListeners(gridElement) {
  // Liking handler
  gridElement.querySelectorAll(".love-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-id");
      toggleFavorite(id, btn);
    });
  });

  // Downloading handler
  gridElement.querySelectorAll(".dl-btn").forEach(btn => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const id = btn.getAttribute("data-id");
      const src = btn.getAttribute("data-src");
      triggerDirectDownload(id, src);
    });
  });
}

// Toggle Wallpaper favorited state
function toggleFavorite(id, heartBtn) {
  if (!state.currentUser) {
    // Force show auth dialog with contextual feedback
    state.authMode = "signin";
    toggleAuthModal(true);
    showAuthAlert("Sign in required to favorite items.");
    return;
  }

  const index = state.favorites.indexOf(id);
  const wallpaperObj = WALLPAPERS.find(wp => wp.id === id);
  const wpTitle = wallpaperObj ? wallpaperObj.title : "Wallpaper";

  if (index === -1) {
    // Save new bookmark
    state.favorites.push(id);
    heartBtn.classList.add("liked");
    logActivity(`Added **${wpTitle}** to Favorites`);
  } else {
    // Delete bookmark
    state.favorites.splice(index, 1);
    heartBtn.classList.remove("liked");
    logActivity(`Removed **${wpTitle}** from Favorites`);
  }

  saveUserData();
  
  // Reactively sync arrays across other grids
  renderHomeGallery();
  renderCategoryGallery();
  if (state.activeTab === "favorites") {
    renderFavoritesTab();
  }
}

// Triggers active file download
function triggerDirectDownload(id, src) {
  const wallpaperObj = WALLPAPERS.find(wp => wp.id === id);
  const wpTitle = wallpaperObj ? wallpaperObj.title : "wallpaper";

  // Create temporary structural anchor link
  const link = document.createElement("a");
  link.href = src;
  link.download = `${wpTitle.toLowerCase().replace(/\s+/g, "_")}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  if (state.currentUser) {
    state.downloadsCount += 1;
    logActivity(`Downloaded wallpaper **${wpTitle}**`);
    saveUserData();
    renderProfileWorkspace();
  }
}

// ==========================================================================
// MOCK PERSISTENT AUTHENTICATION CONTROLLER
// ==========================================================================

// Setup clean UI state depending on session
function updateAuthUI(isLoggedIn) {
  if (isLoggedIn && state.currentUser) {
    DOM.headerAuthBtn.classList.add("hidden");
    DOM.userAvatarBtn.classList.remove("hidden");
    DOM.headerAvatarImg.src = state.currentUser.avatar || "https://api.dicebear.com/7.x/bottts/svg?seed=Felix";
    DOM.headerUserName.textContent = state.currentUser.name;
  } else {
    DOM.headerAuthBtn.classList.remove("hidden");
    DOM.userAvatarBtn.classList.add("hidden");
  }
}

// Toggle Auth modal dialog view
function toggleAuthModal(show) {
  if (show) {
    DOM.authModal.classList.remove("hidden");
    clearAuthAlert();
    clearValidationErrors();
    DOM.authUsername.value = "";
    DOM.authEmail.value = "";
    DOM.authPassword.value = "";
    renderAuthFormMode();
  } else {
    DOM.authModal.classList.add("hidden");
  }
}

// Shift structural tags for Sign-In and Sign-Up dynamically
function renderAuthFormMode() {
  clearValidationErrors();
  clearAuthAlert();
  
  if (state.authMode === "signin") {
    DOM.authTitle.textContent = "Welcome Back";
    DOM.authSubtitle.textContent = "Enter details to sync your aesthetic selections.";
    DOM.signupNameGroup.classList.add("hidden");
    DOM.authSubmitBtnText.querySelector("span").textContent = "Sign In";
    DOM.authTogglePromptText.textContent = "Don't have an account yet?";
    DOM.authModeToggle.textContent = "Sign Up";
  } else {
    DOM.authTitle.textContent = "Create Account";
    DOM.authSubtitle.textContent = "Register a local persistence space instantly.";
    DOM.signupNameGroup.classList.remove("hidden");
    DOM.authSubmitBtnText.querySelector("span").textContent = "Sign Up";
    DOM.authTogglePromptText.textContent = "Already have an account?";
    DOM.authModeToggle.textContent = "Sign In";
  }
}

// Handle Form registration/logins
function handleAuthSubmit(e) {
  e.preventDefault();
  clearValidationErrors();
  clearAuthAlert();

  const email = DOM.authEmail.value.trim();
  const password = DOM.authPassword.value.trim();
  const username = DOM.authUsername.value.trim();

  let hasErrors = false;

  // Validate inputs
  if (state.authMode === "signup" && !username) {
    showFieldError(DOM.errUsername, "Username is required.");
    hasErrors = true;
  }

  if (!email) {
    showFieldError(DOM.errEmail, "Email address is required.");
    hasErrors = true;
  } else if (!validateEmailPattern(email)) {
    showFieldError(DOM.errEmail, "Please enter a valid email format.");
    hasErrors = true;
  }

  if (!password) {
    showFieldError(DOM.errPassword, "Password is required.");
    hasErrors = true;
  } else if (password.length < 6) {
    showFieldError(DOM.errPassword, "Password must be at least 6 characters.");
    hasErrors = true;
  }

  if (hasErrors) return;

  // Retrieve accounts
  const users = JSON.parse(localStorage.getItem("wp_users")) || [];

  if (state.authMode === "signup") {
    // Sign-Up registration
    const userExists = users.some(u => u.email.toLowerCase() === email.toLowerCase());
    if (userExists) {
      showAuthAlert("An account is already linked with this email address.");
      return;
    }

    const defaultSeed = "Felix";
    const newUser = {
      name: username,
      email: email,
      password: password,
      avatarSeed: defaultSeed,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${defaultSeed}`
    };

    users.push(newUser);
    localStorage.setItem("wp_users", JSON.stringify(users));

    // Establish dynamic Session
    localStorage.setItem("wp_session", JSON.stringify(newUser));
    state.currentUser = newUser;
    loadUserData(newUser.email);
    logActivity("Personal persistence workspace initialized");

    updateAuthUI(true);
    toggleAuthModal(false);
    
    // Refresh Grid views
    renderHomeGallery();
    renderCategoryGallery();
    switchTab("home");
  } else {
    // Sign-In auth
    const matchedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
    if (!matchedUser) {
      showAuthAlert("Invalid email address or account password.");
      return;
    }

    localStorage.setItem("wp_session", JSON.stringify(matchedUser));
    state.currentUser = matchedUser;
    loadUserData(matchedUser.email);
    logActivity("Authenticated session established");

    updateAuthUI(true);
    toggleAuthModal(false);
    
    // Refresh grids and active panels
    renderHomeGallery();
    renderCategoryGallery();
    
    if (state.activeTab === "favorites") {
      switchTab("favorites");
    } else if (state.activeTab === "profile") {
      switchTab("profile");
    }
  }
}

// User sign out
function handleSignOut() {
  if (state.currentUser) {
    localStorage.removeItem("wp_session");
    state.currentUser = null;
    state.favorites = [];
    state.downloadsCount = 0;
    state.activityLogs = [];
    
    updateAuthUI(false);
    
    // Re-render grids
    renderHomeGallery();
    renderCategoryGallery();
    
    switchTab("home");
  }
}

// Change user profile avatar
function handleAvatarChange(seed) {
  if (!state.currentUser) return;
  
  state.currentUser.avatarSeed = seed;
  state.currentUser.avatar = `https://api.dicebear.com/7.x/bottts/svg?seed=${seed}`;
  
  // Write variables
  saveUserData();
  updateAuthUI(true);
  
  // Log event
  logActivity(`Updated profile avatar to **${seed}**`);
  renderProfileWorkspace();
}

// Helper validation functions
function validateEmailPattern(email) {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
}
function showFieldError(element, msg) {
  element.textContent = msg;
}
function clearValidationErrors() {
  DOM.errUsername.textContent = "";
  DOM.errEmail.textContent = "";
  DOM.errPassword.textContent = "";
}
function showAuthAlert(msg) {
  DOM.authAlertMessage.querySelector(".alert-txt").textContent = msg;
  DOM.authAlertMessage.classList.remove("hidden");
}
function clearAuthAlert() {
  DOM.authAlertMessage.classList.add("hidden");
}

// ==========================================================================
// BIND ALL SYSTEM EVENT LISTENERS
// ==========================================================================
function setupEventListeners() {
  // Navigation Tabs Action triggers
  DOM.navHome.addEventListener("click", () => switchTab("home"));
  DOM.navCategories.addEventListener("click", () => switchTab("categories"));
  DOM.navFavorites.addEventListener("click", () => switchTab("favorites"));
  DOM.logoBtn.addEventListener("click", (e) => {
    e.preventDefault();
    switchTab("home");
  });
  DOM.userAvatarBtn.addEventListener("click", () => switchTab("profile"));

  // Locked guest redirects
  DOM.favLockSigninBtn.addEventListener("click", () => {
    state.authMode = "signin";
    toggleAuthModal(true);
  });
  DOM.profileLockSigninBtn.addEventListener("click", () => {
    state.authMode = "signin";
    toggleAuthModal(true);
  });
  DOM.favDiscoverBtn.addEventListener("click", () => switchTab("categories"));

  // Header auth button click
  DOM.headerAuthBtn.addEventListener("click", () => {
    state.authMode = "signin";
    toggleAuthModal(true);
  });

  // Modal close triggers
  DOM.closeAuthModal.addEventListener("click", () => toggleAuthModal(false));
  DOM.authModal.addEventListener("click", (e) => {
    if (e.target === DOM.authModal) toggleAuthModal(false);
  });

  // Swapping auth modes (Sign In <-> Sign Up)
  DOM.authModeToggle.addEventListener("click", (e) => {
    e.preventDefault();
    state.authMode = state.authMode === "signin" ? "signup" : "signin";
    renderAuthFormMode();
  });

  // Password visibility hide / show toggle
  DOM.passwordToggle.addEventListener("click", () => {
    const isPassword = DOM.authPassword.type === "password";
    DOM.authPassword.type = isPassword ? "text" : "password";
    
    // Toggle SVGs
    DOM.passwordToggle.querySelector(".eye-open").classList.toggle("hidden", !isPassword);
    DOM.passwordToggle.querySelector(".eye-closed").classList.toggle("hidden", isPassword);
  });

  // Handle Form Submission
  DOM.authInputsForm.addEventListener("submit", handleAuthSubmit);

  // Sign out triggers
  DOM.profileSignoutBtn.addEventListener("click", handleSignOut);

  // Avatar select elements binding
  DOM.avatarOpts.forEach(opt => {
    opt.addEventListener("click", () => {
      const seed = opt.getAttribute("data-seed");
      handleAvatarChange(seed);
    });
  });

  // Live gallery searching
  DOM.gallerySearch.addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    DOM.clearSearch.classList.toggle("hidden", state.searchQuery === "");
    
    // Auto sync search matching active tabs
    if (state.activeTab === "home") renderHomeGallery();
    if (state.activeTab === "categories") renderCategoryGallery();
    if (state.activeTab === "favorites") renderFavoritesGallery();
  });

  // Clear query button
  DOM.clearSearch.addEventListener("click", () => {
    DOM.gallerySearch.value = "";
    state.searchQuery = "";
    DOM.clearSearch.classList.add("hidden");
    
    if (state.activeTab === "home") renderHomeGallery();
    if (state.activeTab === "categories") renderCategoryGallery();
    if (state.activeTab === "favorites") renderFavoritesGallery();
  });

  // Suggestions pills search binders
  DOM.suggestionPills.forEach(pill => {
    pill.addEventListener("click", () => {
      const query = pill.getAttribute("data-query");
      DOM.gallerySearch.value = query;
      state.searchQuery = query;
      DOM.clearSearch.classList.remove("hidden");
      
      // Auto route to Categories view to show filters
      switchTab("categories");
      
      // Map category tab active to selected query
      const catBtn = Array.from(document.querySelectorAll(".cat-pill"))
        .find(btn => btn.getAttribute("data-category").toLowerCase() === query.toLowerCase());
      
      if (catBtn) {
        document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
        catBtn.classList.add("active");
        state.selectedCategory = query;
      }
      
      renderCategoryGallery();
    });
  });

  // Category Selector Pill filters binding
  document.querySelectorAll(".cat-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      document.querySelectorAll(".cat-pill").forEach(b => b.classList.remove("active"));
      pill.classList.add("active");
      state.selectedCategory = pill.getAttribute("data-category");
      renderCategoryGallery();
    });
  });
}
