/* ===== THEME.JS | Student A | light / dark mode ===== */
// Runs immediately (loaded in <head>) so the saved theme is applied BEFORE the page paints = no flash.
(function () {
  var saved = localStorage.getItem('theme');
  if (saved !== 'light' && saved !== 'dark') {
    // first visit: follow the system preference
    saved = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  document.documentElement.setAttribute('data-theme', saved);
})();

// Switches the theme and remembers it. Input: none. Output: none.
function toggleTheme() {
  var current = document.documentElement.getAttribute('data-theme');
  var next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeButton();
}

// Shows the sun in dark mode (click = go light) and the moon in light mode.
function updateThemeButton() {
  var btn = document.getElementById('themeBtn');
  if (!btn) return;
  var isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  btn.textContent = isDark ? '☀️' : '🌙';
  btn.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
}

/* ===== STORAGE.JS | SHARED | localStorage helpers, seed data, navbar, toast, confirm box ===== */

// Reads JSON from localStorage. Input: key, fallback value. Output: parsed data or fallback.
function load(key, fallback) {
  try {
    var raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) { return fallback; }
}
// Saves any value as JSON text under a key.
function save(key, value) { localStorage.setItem(key, JSON.stringify(value)); }

function getUsers() { return load('users', []); }
function saveUsers(list) { save('users', list); }
function getListings() { return load('listings', []); }
function saveListings(list) { save('listings', list); }
function getInquiries() { return load('inquiries', []); }
function saveInquiries(list) { save('inquiries', list); }
function getFavourites() { return load('favourites', []); }
function saveFavourites(list) { save('favourites', list); }

// Makes a unique id like "u_k3j2h1". Input: prefix letter(s).
function newId(prefix) {
  return prefix + '_' + Date.now().toString(36) + Math.floor(Math.random() * 1000).toString(36);
}

// ---- session ----
function getSession() { return load('session', null); }
function setSession(user) { save('session', { userId: user.id, role: user.role }); }
function clearSession() { localStorage.removeItem('session'); }
// Returns the logged-in user object (or null if nobody / blocked user).
function getCurrentUser() {
  var s = getSession();
  if (!s) return null;
  var user = getUsers().find(function (u) { return u.id === s.userId; });
  return user && user.status === 'active' ? user : null;
}
// Page guard. roles = array of allowed roles (optional). Redirects to login if not allowed.
function requireLogin(roles) {
  var user = getCurrentUser();
  if (!user || (roles && roles.indexOf(user.role) === -1)) {
    navigate('login');
    return null;
  }
  return user;
}

// ---- seed data (runs only on the very first visit) ----
function seedData() {
  if (localStorage.getItem('seeded')) return;
  var day = 86400000;
  function ago(n) { return new Date(Date.now() - n * day).toISOString(); }

  var users = [
    { id: 'u1', name: 'Admin User', email: 'admin@lpu.in', password: 'Admin@123', phone: '9000000001', regNo: '', role: 'admin' },
    { id: 'u2', name: 'Ramesh Sharma', email: 'ramesh@gmail.com', password: 'Owner@123', phone: '9876501234', regNo: '', role: 'landlord' },
    { id: 'u3', name: 'Kuldeep Singh', email: 'kuldeep@gmail.com', password: 'Owner@123', phone: '9876505678', regNo: '', role: 'landlord' },
    { id: 'u4', name: 'Simran Kaur', email: 'simran@gmail.com', password: 'Student@123', phone: '9812345678', regNo: '12345678', role: 'student' },
    { id: 'u5', name: 'Aarav Mehta', email: 'aarav@gmail.com', password: 'Student@123', phone: '9823456789', regNo: '12345679', role: 'student' },
    { id: 'u6', name: 'Priya Verma', email: 'priya@gmail.com', password: 'Student@123', phone: '9834567890', regNo: '12345680', role: 'student' }
  ];
  users.forEach(function (u, i) { u.status = 'active'; u.photo = ''; u.createdAt = ago(30 - i); });

  // [id, owner, title, type, rent, location, distanceKm, gender, amenities, status, emoji]
  var rows = [
    ['l1', 'u2', 'Sharma Boys PG', 'PG', 5500, 'Law Gate', 0.8, 'Male', ['WiFi', 'Food', 'Laundry'], 'Approved', '🏠'],
    ['l2', 'u3', 'Green View Girls PG', 'PG', 6500, 'Chaheru', 1.5, 'Female', ['WiFi', 'Food', 'AC'], 'Approved', '🌿'],
    ['l3', 'u2', '2BHK Flat near Gate 3', 'Flat', 14000, 'Law Gate', 1.0, 'Any', ['WiFi', 'Parking', 'AC'], 'Approved', '🏢'],
    ['l4', 'u3', 'Budget Single Room', 'Room', 3500, 'Phagwara', 6, 'Any', ['WiFi'], 'Approved', '🛏️'],
    ['l5', 'u2', 'Campus Edge Hostel', 'Hostel', 7500, 'Chaheru', 0.5, 'Male', ['WiFi', 'Food', 'Laundry', 'AC'], 'Approved', '🏫'],
    ['l6', 'u3', 'Sunrise Girls Hostel', 'Hostel', 8000, 'Law Gate', 0.7, 'Female', ['WiFi', 'Food', 'Laundry'], 'Booked', '🌅'],
    ['l7', 'u2', 'Highway Side Studio', 'Flat', 9500, 'Jalandhar Highway', 3, 'Any', ['WiFi', 'Parking'], 'Approved', '🛣️'],
    ['l8', 'u3', 'Singh Family Rooms', 'Room', 4200, 'Chaheru', 1.8, 'Male', ['WiFi', 'Laundry'], 'Pending', '🚪'],
    ['l9', 'u2', 'Premium AC PG', 'PG', 9000, 'Law Gate', 0.9, 'Female', ['WiFi', 'Food', 'AC', 'Laundry'], 'Pending', '❄️'],
    ['l10', 'u3', 'Old Town Room', 'Room', 3000, 'Phagwara', 7, 'Any', [], 'Rejected', '🏚️'],
    ['l11', 'u2', 'Shared 3BHK Flat (per bed)', 'Flat', 4800, 'Chaheru', 1.2, 'Any', ['WiFi', 'Parking'], 'Approved', '🛋️'],
    ['l12', 'u3', 'Scholars Den PG', 'PG', 5000, 'Jalandhar Highway', 4, 'Male', ['WiFi', 'Food'], 'Rented', '📚']
  ];
  var listings = rows.map(function (r, i) {
    var owner = users.find(function (u) { return u.id === r[1]; });
    return { id: r[0], ownerId: r[1], title: r[2], type: r[3], rent: r[4], location: r[5], distanceKm: r[6],
      gender: r[7], amenities: r[8], description: r[3] + ' in ' + r[5] + ', about ' + r[6] + ' km from LPU. Safe and student friendly.',
      image: r[10], contact: owner.phone, status: r[9], createdAt: ago(25 - i) };
  });

  // [listing, student, status, message]
  var inq = [
    ['l1', 'u4', 'Sent', 'Is a single bed available from January?'],
    ['l2', 'u5', 'Accepted', 'Can I visit this Sunday?'],
    ['l3', 'u6', 'Rejected', 'We are 3 students, is sharing allowed?'],
    ['l5', 'u4', 'Cancelled', 'Please share the food menu.'],
    ['l7', 'u5', 'Sent', 'Is parking free for a bike?'],
    ['l11', 'u6', 'Accepted', 'Interested in one bed, can I visit?']
  ];
  var inquiries = inq.map(function (q, i) {
    var l = listings.find(function (x) { return x.id === q[0]; });
    return { id: 'i' + (i + 1), listingId: q[0], studentId: q[1], ownerId: l.ownerId, message: q[3],
      visitDate: ago(-3 - i).slice(0, 10), status: q[2], createdAt: ago(10 - i), updatedAt: ago(9 - i) };
  });

  saveUsers(users); saveListings(listings); saveInquiries(inquiries); saveFavourites([]);
  localStorage.setItem('seeded', 'yes');
}
seedData();

// ---- navbar (same on every page). active = file name of the current page ----
function renderNavbar(active) {
  var box = document.getElementById('navbar');
  if (!box) return;
  var user = getCurrentUser();
  var links = [['home', 'Home'], ['listings', 'Listings']];
  if (user) {
    links.push(['dashboard', 'Dashboard']);
    if (user.role === 'landlord') links.push(['add-listing', 'Add Listing']);
    if (user.role !== 'admin') links.push(['my-inquiries', 'Inquiries']);
    if (user.role === 'admin') links.push(['admin', 'Admin']);
    links.push(['profile', 'Profile']);
  } else {
    links.push(['login', 'Login'], ['register', 'Register']);
  }
  var html = '<nav class="navbar"><a class="brand" href="#/home">🏡 UniNest <span>LPU</span></a>' +
    '<button class="hamburger" id="menuBtn" aria-label="Open menu" aria-expanded="false">☰</button>' +
    '<ul class="nav-links" id="navLinks">';
  links.forEach(function (l) {
    html += '<li><a href="#/' + l[0] + '"' + (l[0] === active ? ' class="active"' : '') + '>' + l[1] + '</a></li>';
  });
  if (user) html += '<li><button class="btn btn-sm btn-outline" id="logoutBtn">Logout</button></li>';
  html += '<li><button class="theme-btn" id="themeBtn"></button></li></ul></nav>';
  box.innerHTML = html;

  document.getElementById('menuBtn').addEventListener('click', function () {
    var open = document.getElementById('navLinks').classList.toggle('open');
    this.setAttribute('aria-expanded', open);
  });
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  updateThemeButton();
  var out = document.getElementById('logoutBtn');
  if (out) out.addEventListener('click', logout);
}

// ---- toast notification. type: 'success' | 'error' | 'info' ----
function showToast(message, type) {
  var box = document.getElementById('toastBox');
  if (!box) { box = document.createElement('div'); box.id = 'toastBox'; document.body.appendChild(box); }
  var t = document.createElement('div');
  t.className = 'toast ' + (type || 'info');
  t.setAttribute('role', 'status');
  t.textContent = message;
  box.appendChild(t);
  setTimeout(function () { t.remove(); }, 3000);
}

// ---- confirmation modal (used before delete actions). onYes runs if user confirms ----
function confirmBox(message, onYes) {
  var overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = '<div class="modal" role="dialog" aria-modal="true"><p id="cbMsg"></p><div class="modal-actions">' +
    '<button class="btn btn-outline btn-sm" id="cbNo">Cancel</button><button class="btn btn-danger btn-sm" id="cbYes">Yes, continue</button></div></div>';
  document.body.appendChild(overlay);
  document.getElementById('cbMsg').textContent = message;
  document.getElementById('cbNo').onclick = function () { overlay.remove(); };
  document.getElementById('cbYes').onclick = function () { overlay.remove(); onYes(); };
}

// ---- tiny helper to build an element. Input: tag, css class, text. Output: element ----
function makeEl(tag, cls, text) {
  var e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text !== undefined) e.textContent = text;
  return e;
}

/* ===== VALIDATION.JS | Student A | Feature 7: Validation ===== */
// Regular expressions (regex) used for the rules
var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
var NAME_RE = /^[A-Za-z][A-Za-z .]{1,49}$/;      // letters, space, dot; 2-50 chars
var PHONE_RE = /^[6-9]\d{9}$/;                   // Indian mobile: 10 digits starting 6-9
var REG_RE = /^\d{8}$/;                          // LPU registration number: 8 digits
var PASS_RE = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;   // min 8 chars, at least 1 letter + 1 digit

// Paints a field red (with message) or green. Input: input element, message ('' = valid).
// Output: true if valid, false if invalid.
function setFieldState(input, message) {
  var err = input.closest('.form-group').querySelector('.error-msg');
  if (message) {
    input.classList.add('is-invalid'); input.classList.remove('is-valid');
    input.setAttribute('aria-invalid', 'true');
    err.textContent = message;
    return false;
  }
  input.classList.remove('is-invalid'); input.classList.add('is-valid');
  input.setAttribute('aria-invalid', 'false');
  err.textContent = '';
  return true;
}

function validateRequired(input, label) {
  if (!input.value.trim()) return setFieldState(input, label + ' is required');
  return setFieldState(input, '');
}
function validateName(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Name is required');
  if (!NAME_RE.test(v)) return setFieldState(input, 'Use letters only (2 to 50 characters)');
  return setFieldState(input, '');
}
// checkDuplicate = true on registration; ignoreId = current user's id on profile edit.
function validateEmail(input, checkDuplicate, ignoreId) {
  var v = input.value.trim().toLowerCase();
  if (!v) return setFieldState(input, 'Email is required');
  if (!EMAIL_RE.test(v)) return setFieldState(input, 'Enter a valid email, like name@example.com');
  if (checkDuplicate) {
    var taken = getUsers().some(function (u) { return u.email.toLowerCase() === v && u.id !== ignoreId; });
    if (taken) return setFieldState(input, 'This email is already registered');
  }
  return setFieldState(input, '');
}
function validatePhone(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Mobile number is required');
  if (!PHONE_RE.test(v)) return setFieldState(input, 'Enter a 10-digit mobile number starting with 6, 7, 8 or 9');
  return setFieldState(input, '');
}
// required = true for students. Landlords may leave it empty.
function validateRegNo(input, required) {
  var v = input.value.trim();
  if (!v) return required ? setFieldState(input, 'LPU registration number is required') : setFieldState(input, '');
  if (!REG_RE.test(v)) return setFieldState(input, 'Registration number must be exactly 8 digits');
  return setFieldState(input, '');
}
function validatePassword(input) {
  var v = input.value;
  if (!v) return setFieldState(input, 'Password is required');
  if (!PASS_RE.test(v)) return setFieldState(input, 'Use at least 8 characters with a letter and a number');
  return setFieldState(input, '');
}
function validateConfirm(passInput, confirmInput) {
  if (!confirmInput.value) return setFieldState(confirmInput, 'Please confirm your password');
  if (confirmInput.value !== passInput.value) return setFieldState(confirmInput, 'Passwords do not match');
  return setFieldState(confirmInput, '');
}
// Used by Student B's listing form (rent must be a positive number)
function validatePositiveNumber(input, label) {
  var n = Number(input.value);
  if (!input.value.trim()) return setFieldState(input, label + ' is required');
  if (isNaN(n) || n <= 0) return setFieldState(input, label + ' must be a number greater than 0');
  return setFieldState(input, '');
}

/* ===== AUTH.JS | Student A | Feature 1: Registration, Login, Logout, session guard ===== */

// Where each role lands after login.
function redirectByRole(role) {
  if (role === 'admin') navigate('admin');
  else if (role === 'landlord') navigate('dashboard');
  else navigate('listings');
}

// Logout: removes the session and returns to login page.
function logout() {
  clearSession();
  navigate('login');
}

// ---------- REGISTER ----------
function initRegister() {
  if (getCurrentUser()) { redirectByRole(getCurrentUser().role); return; }
  var form = document.getElementById('registerForm');
  var role = document.getElementById('regRole');
  var regGroup = document.getElementById('regNoGroup');
  var f = { name: document.getElementById('regName'), email: document.getElementById('regEmail'),
    phone: document.getElementById('regPhone'), regNo: document.getElementById('regNo'),
    pass: document.getElementById('regPassword'), confirm: document.getElementById('regConfirm') };

  // Registration number is only needed for students
  role.addEventListener('change', function () {
    regGroup.classList.toggle('hidden', role.value !== 'student');
  });
  // Live validation while typing
  f.name.addEventListener('input', function () { validateName(f.name); });
  f.email.addEventListener('input', function () { validateEmail(f.email, true); });
  f.phone.addEventListener('input', function () { validatePhone(f.phone); });
  f.regNo.addEventListener('input', function () { validateRegNo(f.regNo, role.value === 'student'); });
  f.pass.addEventListener('input', function () { validatePassword(f.pass); if (f.confirm.value) validateConfirm(f.pass, f.confirm); });
  f.confirm.addEventListener('input', function () { validateConfirm(f.pass, f.confirm); });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var isStudent = role.value === 'student';
    var results = [validateName(f.name), validateEmail(f.email, true), validatePhone(f.phone),
      validateRegNo(f.regNo, isStudent), validatePassword(f.pass), validateConfirm(f.pass, f.confirm)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }

    var users = getUsers();
    users.push({ id: newId('u'), name: f.name.value.trim(), email: f.email.value.trim().toLowerCase(),
      password: f.pass.value, phone: f.phone.value.trim(), regNo: isStudent ? f.regNo.value.trim() : '',
      role: role.value, status: 'active', photo: '', createdAt: new Date().toISOString() });
    saveUsers(users);
    showToast('Account created. Please log in.', 'success');
    setTimeout(function () { navigate('login'); }, 1100);
  });
}

// ---------- LOGIN ----------
function initLogin() {
  if (getCurrentUser()) { redirectByRole(getCurrentUser().role); return; }
  var form = document.getElementById('loginForm');
  var email = document.getElementById('loginEmail');
  var pass = document.getElementById('loginPassword');
  var formError = document.getElementById('formError');

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    formError.textContent = '';
    var ok1 = validateEmail(email, false);
    var ok2 = validateRequired(pass, 'Password');
    if (!ok1 || !ok2) return;

    var user = getUsers().find(function (u) {
      return u.email.toLowerCase() === email.value.trim().toLowerCase() && u.password === pass.value;
    });
    if (!user) { formError.textContent = 'Wrong email or password. Check the details and try again.'; return; }
    if (user.status === 'blocked') { formError.textContent = 'This account is blocked. Contact the admin.'; return; }

    setSession(user);
    showToast('Welcome back, ' + user.name.split(' ')[0] + '!', 'success');
    setTimeout(function () { redirectByRole(user.role); }, 700);
  });
}

/* ===== PROFILE.JS | Student A | Feature 2: Profile management ===== */
var currentUser = null;

// Shows the avatar: uploaded photo if present, otherwise initials. Input: user object.
function renderAvatar(user) {
  var box = document.getElementById('avatarBox');
  box.innerHTML = '';
  if (user.photo) {
    var img = document.createElement('img');
    img.className = 'avatar'; img.src = user.photo; img.alt = 'Profile photo of ' + user.name;
    box.appendChild(img);
  } else {
    var div = document.createElement('div');
    div.className = 'avatar';
    div.textContent = user.name.split(' ').map(function (w) { return w[0]; }).slice(0, 2).join('').toUpperCase();
    box.appendChild(div);
  }
}

// Fills the left summary card and the edit form from the saved user.
function fillProfile() {
  renderAvatar(currentUser);
  document.getElementById('sumName').textContent = currentUser.name;
  document.getElementById('sumEmail').textContent = currentUser.email;
  document.getElementById('sumRole').textContent = currentUser.role;
  document.getElementById('pName').value = currentUser.name;
  document.getElementById('pEmail').value = currentUser.email;
  document.getElementById('pPhone').value = currentUser.phone;
  document.getElementById('pRegNo').value = currentUser.regNo || '';
  document.getElementById('regRow').classList.toggle('hidden', currentUser.role !== 'student');
}

// Saves changes of the current user into the users array in localStorage.
function saveCurrentUser() {
  var users = getUsers();
  var index = users.findIndex(function (u) { return u.id === currentUser.id; });
  users[index] = currentUser;
  saveUsers(users);
}

function initProfile() {
  currentUser = requireLogin();
  if (!currentUser) return;
  fillProfile();

  var name = document.getElementById('pName'), email = document.getElementById('pEmail'),
      phone = document.getElementById('pPhone'), regNo = document.getElementById('pRegNo');

  // ---- edit details ----
  document.getElementById('profileForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var isStudent = currentUser.role === 'student';
    var results = [validateName(name), validateEmail(email, true, currentUser.id), validatePhone(phone),
      validateRegNo(regNo, isStudent)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }
    currentUser.name = name.value.trim();
    currentUser.email = email.value.trim().toLowerCase();
    currentUser.phone = phone.value.trim();
    if (isStudent) currentUser.regNo = regNo.value.trim();
    saveCurrentUser(); fillProfile();
    showToast('Profile saved', 'success');
  });

  // ---- profile photo (stored as base64 text, max 300 KB) ----
  document.getElementById('photoInput').addEventListener('change', function () {
    var file = this.files[0];
    if (!file) return;
    if (file.type.indexOf('image/') !== 0) { showToast('Please choose an image file', 'error'); return; }
    if (file.size > 300 * 1024) { showToast('Image must be smaller than 300 KB', 'error'); return; }
    var reader = new FileReader();
    reader.onload = function () {
      currentUser.photo = reader.result;
      saveCurrentUser(); renderAvatar(currentUser);
      showToast('Photo updated', 'success');
    };
    reader.readAsDataURL(file);
  });
  document.getElementById('removePhoto').addEventListener('click', function () {
    currentUser.photo = ''; saveCurrentUser(); renderAvatar(currentUser);
    showToast('Photo removed', 'info');
  });

  // ---- change password ----
  var cur = document.getElementById('curPass'), np = document.getElementById('newPass'), cp = document.getElementById('confirmPass');
  np.addEventListener('input', function () { validatePassword(np); });
  cp.addEventListener('input', function () { validateConfirm(np, cp); });
  document.getElementById('passForm').addEventListener('submit', function (e) {
    e.preventDefault();
    var okCur = validateRequired(cur, 'Current password');
    if (okCur && cur.value !== currentUser.password) okCur = setFieldState(cur, 'Current password is wrong');
    var results = [okCur, validatePassword(np), validateConfirm(np, cp)];
    if (results.indexOf(false) !== -1) { showToast('Password not changed. Check the errors.', 'error'); return; }
    currentUser.password = np.value;
    saveCurrentUser();
    this.reset();
    [cur, np, cp].forEach(function (i) { i.classList.remove('is-valid', 'is-invalid'); });
    showToast('Password changed', 'success');
  });
}

/* ===== STATUS.JS | Student B | Feature 6: Status tracking ===== */
var LISTING_STATUSES = ['Pending', 'Approved', 'Rejected', 'Booked', 'Rented'];
var INQUIRY_STATUSES = ['Sent', 'Accepted', 'Rejected', 'Cancelled'];

// Builds a coloured badge. Input: status text. Output: <span> element.
// CSS class is made from the status, e.g. "Booked" -> .badge-booked. "Approved" is shown as "Available".
function statusBadge(status) {
  var span = document.createElement('span');
  span.className = 'badge badge-' + status.toLowerCase();
  span.textContent = status === 'Approved' ? 'Available' : status;
  return span;
}

// Changes the status of one listing and saves it. Output: true if the listing was found.
function setListingStatus(listingId, newStatus) {
  var list = getListings();
  var listing = list.find(function (l) { return l.id === listingId; });
  if (!listing || LISTING_STATUSES.indexOf(newStatus) === -1) return false;
  listing.status = newStatus;
  saveListings(list);
  return true;
}

// Only Approved, Booked and Rented listings are shown to the public (Pending/Rejected are hidden).
function isPubliclyVisible(listing) {
  return ['Approved', 'Booked', 'Rented'].indexOf(listing.status) !== -1;
}

// Counts listings per status. Output: object like {Pending:2, Approved:6, ...}
function countByStatus(listings) {
  var counts = {};
  LISTING_STATUSES.forEach(function (s) { counts[s] = 0; });
  listings.forEach(function (l) { counts[l.status] = (counts[l.status] || 0) + 1; });
  return counts;
}

// Simple timeline for "My Inquiries". Input: inquiry object. Output: <ol> element.
function buildStatusTimeline(inquiry) {
  var steps = [['Inquiry sent', inquiry.createdAt]];
  if (inquiry.status !== 'Sent') steps.push(['Inquiry ' + inquiry.status.toLowerCase(), inquiry.updatedAt]);
  var ol = document.createElement('ol');
  ol.className = 'timeline';
  steps.forEach(function (s) {
    var li = document.createElement('li');
    var strong = document.createElement('strong'); strong.textContent = s[0];
    var small = document.createElement('small'); small.textContent = new Date(s[1]).toLocaleDateString('en-IN');
    li.appendChild(strong); li.appendChild(small); ol.appendChild(li);
  });
  return ol;
}

/* ===== LISTINGS.JS | Student B | Feature 3: CRUD operations for listings ===== */
var AMENITIES = ['WiFi', 'Food', 'AC', 'Laundry', 'Parking'];
var LOCATIONS = ['Law Gate', 'Chaheru', 'Phagwara', 'Jalandhar Highway'];
var IMAGES = ['🏠', '🏢', '🛏️', '🏫', '🌿', '🛋️', '📚', '🌅'];

// ---------- READ ----------
function getListingById(id) { return getListings().find(function (l) { return l.id === id; }) || null; }
function getUserName(userId) {
  var u = getUsers().find(function (x) { return x.id === userId; });
  return u ? u.name : 'Unknown';
}
function formatRent(rent) { return '₹' + Number(rent).toLocaleString('en-IN'); }

// ---------- CREATE ----------
// Adds a new listing with status "Pending" (waits for admin approval). Output: the new listing.
function createListing(data) {
  var list = getListings();
  data.id = newId('l');
  data.status = 'Pending';
  data.createdAt = new Date().toISOString();
  list.push(data);
  saveListings(list);
  return data;
}

// ---------- UPDATE ----------
// Changes fields of one listing. An edited Approved/Rejected listing goes back to Pending for re-approval.
function updateListing(id, changes) {
  var list = getListings();
  var index = list.findIndex(function (l) { return l.id === id; });
  if (index === -1) return false;
  var oldStatus = list[index].status;
  list[index] = Object.assign({}, list[index], changes);
  if (oldStatus === 'Approved' || oldStatus === 'Rejected') list[index].status = 'Pending';
  else list[index].status = oldStatus;
  saveListings(list);
  return true;
}

// ---------- DELETE ----------
// Removes the listing AND its inquiries and favourites, so no broken data is left behind.
function deleteListing(id) {
  saveListings(getListings().filter(function (l) { return l.id !== id; }));
  saveInquiries(getInquiries().filter(function (i) { return i.listingId !== id; }));
  saveFavourites(getFavourites().filter(function (f) { return f.listingId !== id; }));
}

// ---------- favourites (students) ----------
function isFavourite(userId, listingId) {
  return getFavourites().some(function (f) { return f.userId === userId && f.listingId === listingId; });
}
// Adds or removes a favourite. Output: true (now saved), false (removed) or null (not allowed).
function toggleFavourite(listingId) {
  var user = getCurrentUser();
  if (!user || user.role !== 'student') { showToast('Log in as a student to save listings', 'info'); return null; }
  var favs = getFavourites();
  var saved = isFavourite(user.id, listingId);
  if (saved) favs = favs.filter(function (f) { return !(f.userId === user.id && f.listingId === listingId); });
  else favs.push({ userId: user.id, listingId: listingId });
  saveFavourites(favs);
  return !saved;
}

// ---------- card used on listings page ----------
// Builds one listing card with DOM methods (textContent = safe from HTML injection).
function buildListingCard(listing) {
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  }
  var card = el('article', 'listing-card');
  var banner = el('div', 'listing-banner', listing.image);
  banner.appendChild(statusBadge(listing.status));

  var user = getCurrentUser();
  if (user && user.role === 'student') {
    var fav = el('button', 'fav-btn');
    fav.type = 'button';
    var paint = function () {
      var on = isFavourite(user.id, listing.id);
      fav.textContent = on ? '♥' : '♡';
      fav.setAttribute('aria-pressed', on);
      fav.setAttribute('aria-label', (on ? 'Remove from' : 'Add to') + ' favourites: ' + listing.title);
    };
    fav.addEventListener('click', function () { toggleFavourite(listing.id); paint(); });
    paint();
    banner.appendChild(fav);
  }

  var body = el('div', 'listing-body');
  body.appendChild(el('h3', '', listing.title));
  body.appendChild(el('p', 'muted', listing.type + ' | ' + listing.location + ' | ' + listing.distanceKm + ' km from LPU'));
  var price = el('p', 'price', formatRent(listing.rent));
  price.appendChild(el('small', '', ' /month'));
  body.appendChild(price);
  var chips = el('div', 'chips');
  chips.appendChild(el('span', 'chip', listing.gender === 'Any' ? 'Any gender' : listing.gender + ' only'));
  listing.amenities.forEach(function (a) { chips.appendChild(el('span', 'chip', a)); });
  body.appendChild(chips);
  var link = el('a', 'btn btn-sm', 'View details');
  link.href = '#/listing-details?id=' + encodeURIComponent(listing.id);
  body.appendChild(link);

  card.appendChild(banner); card.appendChild(body);
  return card;
}

// ---------- listing details page ----------
function initListingDetails() {
  window.currentListing = null;
  var box = document.getElementById('detailBox');
  var id = getQuery().get('id');
  var listing = id ? getListingById(id) : null;
  var user = getCurrentUser();
  var allowed = listing && (isPubliclyVisible(listing) || (user && (user.role === 'admin' || user.id === listing.ownerId)));
  if (!allowed) {
    box.innerHTML = '<div class="empty"><h2>Listing not available</h2><p>It may have been removed or is still waiting for approval.</p><p><a href="#/listings">Back to listings</a></p></div>';
    return;
  }
  document.title = listing.title + ' | UniNest LPU';
  var hero = document.getElementById('dHero'); hero.textContent = listing.image;
  document.getElementById('dTitle').textContent = listing.title;
  var badgeBox = document.getElementById('dBadge'); badgeBox.innerHTML = ''; badgeBox.appendChild(statusBadge(listing.status));
  document.getElementById('dPrice').textContent = formatRent(listing.rent) + ' / month';
  document.getElementById('dDesc').textContent = listing.description;
  document.getElementById('dType').textContent = listing.type;
  document.getElementById('dLocation').textContent = listing.location;
  document.getElementById('dDistance').textContent = listing.distanceKm + ' km from LPU';
  document.getElementById('dGender').textContent = listing.gender === 'Any' ? 'Any gender' : listing.gender + ' only';
  document.getElementById('dOwner').textContent = getUserName(listing.ownerId);
  // Contact number is shown only to logged-in users (protects the owner from spam)
  document.getElementById('dContact').textContent = user ? listing.contact : 'Log in to see the contact number';
  var chips = document.getElementById('dAmenities'); chips.innerHTML = '';
  if (listing.amenities.length === 0) chips.textContent = 'No amenities listed';
  listing.amenities.forEach(function (a) {
    var c = document.createElement('span'); c.className = 'chip'; c.textContent = a; chips.appendChild(c);
  });
  // FEATURE 5 (Student C) adds the inquiry form inside #inquiryArea using this listing.
  window.currentListing = listing;
}

// ---------- add / edit listing page + "My listings" table ----------
function validateListingTitle(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Title is required');
  if (v.length < 5 || v.length > 60) return setFieldState(input, 'Title must be 5 to 60 characters');
  return setFieldState(input, '');
}
function validateListingDesc(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Description is required');
  if (v.length < 20) return setFieldState(input, 'Write at least 20 characters so students know what to expect');
  return setFieldState(input, '');
}

function initAddListing() {
  var user = requireLogin(['landlord']);
  if (!user) return;
  var f = { title: document.getElementById('lTitle'), type: document.getElementById('lType'), rent: document.getElementById('lRent'),
    location: document.getElementById('lLocation'), distance: document.getElementById('lDistance'), gender: document.getElementById('lGender'),
    desc: document.getElementById('lDesc'), image: document.getElementById('lImage'), contact: document.getElementById('lContact') };
  var form = document.getElementById('listingForm');
  var editId = getQuery().get('id');

  // fill dropdowns and checkboxes from the arrays above
  LOCATIONS.forEach(function (l) { f.location.add(new Option(l, l)); });
  IMAGES.forEach(function (i) { f.image.add(new Option(i, i)); });
  var amenityBox = document.getElementById('amenityBox');
  AMENITIES.forEach(function (a) {
    var label = document.createElement('label');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = a;
    label.appendChild(cb); label.appendChild(document.createTextNode(a)); amenityBox.appendChild(label);
  });
  f.contact.value = user.phone;

  // edit mode: load the listing (only the owner can edit it)
  if (editId) {
    var existing = getListingById(editId);
    if (!existing || existing.ownerId !== user.id) { showToast('You can only edit your own listings', 'error'); }
    else {
      document.getElementById('formTitle').textContent = 'Edit listing';
      document.getElementById('saveBtn').textContent = 'Save changes';
      f.title.value = existing.title; f.type.value = existing.type; f.rent.value = existing.rent;
      f.location.value = existing.location; f.distance.value = existing.distanceKm; f.gender.value = existing.gender;
      f.desc.value = existing.description; f.image.value = existing.image; f.contact.value = existing.contact;
      amenityBox.querySelectorAll('input').forEach(function (cb) { cb.checked = existing.amenities.indexOf(cb.value) !== -1; });
    }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var results = [validateListingTitle(f.title), validateRequired(f.type, 'Type'), validatePositiveNumber(f.rent, 'Rent'),
      validateRequired(f.location, 'Location'), validatePositiveNumber(f.distance, 'Distance'),
      validateListingDesc(f.desc), validatePhone(f.contact)];
    if (results.indexOf(false) !== -1) { showToast('Please fix the highlighted fields', 'error'); return; }

    var checked = [];
    amenityBox.querySelectorAll('input:checked').forEach(function (cb) { checked.push(cb.value); });
    var data = { ownerId: user.id, title: f.title.value.trim(), type: f.type.value, rent: Number(f.rent.value),
      location: f.location.value, distanceKm: Number(f.distance.value), gender: f.gender.value, amenities: checked,
      description: f.desc.value.trim(), image: f.image.value, contact: f.contact.value.trim() };

    if (editId && getListingById(editId) && getListingById(editId).ownerId === user.id) {
      updateListing(editId, data);
      showToast('Listing updated. It will be reviewed again if it was already approved.', 'success');
      setTimeout(function () { navigate('add-listing'); }, 1200);
    } else {
      createListing(data);
      showToast('Listing submitted. It is visible after the admin approves it.', 'success');
      form.reset(); f.contact.value = user.phone;
      form.querySelectorAll('.is-valid,.is-invalid').forEach(function (i) { i.classList.remove('is-valid', 'is-invalid'); });
      renderMyListings(user);
    }
  });
  renderMyListings(user);
}

// Shows the landlord's own listings in a table with Edit, status change and Delete.
function renderMyListings(user) {
  var body = document.getElementById('myListingsBody');
  var mine = getListings().filter(function (l) { return l.ownerId === user.id; });
  body.innerHTML = '';
  document.getElementById('myEmpty').classList.toggle('hidden', mine.length > 0);
  document.getElementById('myTable').classList.toggle('hidden', mine.length === 0);

  mine.forEach(function (l) {
    var tr = document.createElement('tr');
    [l.title, l.type, formatRent(l.rent)].forEach(function (text) {
      var td = document.createElement('td'); td.textContent = text; tr.appendChild(td);
    });
    var tdStatus = document.createElement('td'); tdStatus.appendChild(statusBadge(l.status)); tr.appendChild(tdStatus);

    var tdAct = document.createElement('td'); var row = document.createElement('div'); row.className = 'row-actions';
    var edit = document.createElement('a'); edit.className = 'btn btn-sm btn-outline'; edit.textContent = 'Edit';
    edit.href = '#/add-listing?id=' + encodeURIComponent(l.id); row.appendChild(edit);

    // Once approved, the landlord can mark the property Available / Booked / Rented
    if (['Approved', 'Booked', 'Rented'].indexOf(l.status) !== -1) {
      var sel = document.createElement('select'); sel.setAttribute('aria-label', 'Change status of ' + l.title);
      [['Approved', 'Available'], ['Booked', 'Booked'], ['Rented', 'Rented']].forEach(function (o) { sel.add(new Option(o[1], o[0])); });
      sel.value = l.status;
      sel.addEventListener('change', function () { setListingStatus(l.id, sel.value); showToast('Status updated', 'success'); renderMyListings(user); });
      row.appendChild(sel);
    }
    var del = document.createElement('button'); del.type = 'button'; del.className = 'btn btn-sm btn-danger'; del.textContent = 'Delete';
    del.addEventListener('click', function () {
      confirmBox('Delete "' + l.title + '"? Its inquiries will be deleted too.', function () {
        deleteListing(l.id); showToast('Listing deleted', 'success'); renderMyListings(user);
      });
    });
    row.appendChild(del); tdAct.appendChild(row); tr.appendChild(tdAct);
    body.appendChild(tr);
  });
}

/* ===== SEARCH.JS | Student B | Feature 4: Search, filter and sort ===== */
var els = {};

// Reads every filter control and returns one object. Output: {text, type, location, ...}
function getFilterValues() {
  var amenities = [];
  document.querySelectorAll('#fAmenities input:checked').forEach(function (cb) { amenities.push(cb.value); });
  return { text: els.text.value.trim().toLowerCase(), type: els.type.value, location: els.location.value,
    gender: els.gender.value, status: els.status.value, sort: els.sort.value,
    min: els.min.value === '' ? 0 : Number(els.min.value), max: els.max.value === '' ? Infinity : Number(els.max.value),
    amenities: amenities };
}

// Returns only the listings that match ALL selected filters, already sorted.
function applyFilters() {
  var f = getFilterValues();
  var visible = getListings().filter(isPubliclyVisible);

  var result = visible.filter(function (l) {
    if (f.text && (l.title + ' ' + l.location + ' ' + l.type).toLowerCase().indexOf(f.text) === -1) return false;
    if (f.type !== 'All' && l.type !== f.type) return false;
    if (f.location !== 'All' && l.location !== f.location) return false;
    if (f.gender !== 'All' && l.gender !== f.gender && l.gender !== 'Any') return false;  // "Any" suits everyone
    if (f.status !== 'All' && l.status !== f.status) return false;
    if (l.rent < f.min || l.rent > f.max) return false;
    // every selected amenity must be present
    return f.amenities.every(function (a) { return l.amenities.indexOf(a) !== -1; });
  });

  result.sort(function (a, b) {
    if (f.sort === 'low') return a.rent - b.rent;
    if (f.sort === 'high') return b.rent - a.rent;
    if (f.sort === 'near') return a.distanceKm - b.distanceKm;
    return new Date(b.createdAt) - new Date(a.createdAt);   // newest first
  });
  return { result: result, total: visible.length };
}

// Draws the cards, the live count and the "no results" message.
function renderListings() {
  var out = applyFilters();
  var grid = document.getElementById('listingGrid');
  grid.innerHTML = '';
  document.getElementById('resultCount').textContent = 'Showing ' + out.result.length + ' of ' + out.total + ' listings';
  var rangeBad = Number(els.min.value) > 0 && els.max.value !== '' && Number(els.min.value) > Number(els.max.value);
  document.getElementById('rangeError').textContent = rangeBad ? 'Minimum rent is higher than maximum rent' : '';

  if (out.result.length === 0) {
    grid.innerHTML = '<div class="empty" style="grid-column:1/-1"><h3>No listings match these filters</h3><p>Try a wider rent range or remove an amenity.</p></div>';
    return;
  }
  out.result.forEach(function (l) { grid.appendChild(buildListingCard(l)); });
}

// Puts every control back to its default and shows all listings again.
function resetFilters() {
  document.getElementById('filterForm').reset();
  renderListings();
}

function initSearch() {
  els = { text: document.getElementById('fText'), type: document.getElementById('fType'), location: document.getElementById('fLocation'),
    gender: document.getElementById('fGender'), status: document.getElementById('fStatus'), sort: document.getElementById('fSort'),
    min: document.getElementById('fMin'), max: document.getElementById('fMax') };
  LOCATIONS.forEach(function (l) { els.location.add(new Option(l, l)); });
  var q = getQuery().get('q');   // search typed on the home page
  if (q) els.text.value = q;
  var box = document.getElementById('fAmenities');
  AMENITIES.forEach(function (a) {
    var label = document.createElement('label');
    var cb = document.createElement('input'); cb.type = 'checkbox'; cb.value = a;
    label.appendChild(cb); label.appendChild(document.createTextNode(a)); box.appendChild(label);
  });
  // live results: re-run the filters whenever anything changes
  document.getElementById('filterForm').addEventListener('input', renderListings);
  document.getElementById('filterForm').addEventListener('change', renderListings);
  document.getElementById('filterForm').addEventListener('submit', function (e) { e.preventDefault(); });
  document.getElementById('resetBtn').addEventListener('click', resetFilters);
  renderListings();
}

/* ===== WORKFLOW.JS | Student C | Feature 5: Inquiry / visit request workflow =====
   Landlord posts listing -> Admin approves -> Student sends inquiry -> Landlord accepts/rejects -> Student sees result */

function getActiveInquiry(studentId, listingId) {
  return getInquiries().find(function (i) {
    return i.studentId === studentId && i.listingId === listingId && (i.status === 'Sent' || i.status === 'Accepted');
  }) || null;
}

// Saves a new inquiry with status "Sent". Output: the new inquiry object.
function createInquiry(listing, student, message, visitDate) {
  var list = getInquiries();
  var now = new Date().toISOString();
  var inquiry = { id: newId('i'), listingId: listing.id, studentId: student.id, ownerId: listing.ownerId,
    message: message, visitDate: visitDate, status: 'Sent', createdAt: now, updatedAt: now };
  list.push(inquiry);
  saveInquiries(list);
  return inquiry;
}

// Moves an inquiry from "Sent" to Accepted / Rejected / Cancelled. A reply can only be given once.
function changeInquiryStatus(id, newStatus) {
  var list = getInquiries();
  var inquiry = list.find(function (i) { return i.id === id; });
  if (!inquiry || inquiry.status !== 'Sent' || INQUIRY_STATUSES.indexOf(newStatus) === -1) return false;
  inquiry.status = newStatus;
  inquiry.updatedAt = new Date().toISOString();
  saveInquiries(list);
  return true;
}

function validateInquiryMessage(input) {
  var v = input.value.trim();
  if (!v) return setFieldState(input, 'Write a short message for the landlord');
  if (v.length < 10 || v.length > 300) return setFieldState(input, 'Message must be 10 to 300 characters');
  return setFieldState(input, '');
}
function validateVisitDate(input) {
  if (!input.value) return setFieldState(input, 'Choose a visit date');
  if (input.value < new Date().toISOString().slice(0, 10)) return setFieldState(input, 'Visit date cannot be in the past');
  return setFieldState(input, '');
}

// ---------- inquiry box on the listing details page ----------
function initInquiryBox() {
  var area = document.getElementById('inquiryArea');
  var listing = window.currentListing;
  if (!area) return;
  if (!listing) { area.classList.add('hidden'); return; }
  var user = getCurrentUser();
  area.innerHTML = '';
  area.appendChild(makeEl('h2', '', 'Interested?'));
  function note(text) { var p = makeEl('p', 'muted', text); p.style.margin = '8px 0'; area.appendChild(p); }

  if (!user) {
    note('Log in as a student to send an inquiry or request a visit.');
    var go = makeEl('a', 'btn', 'Log in'); go.href = '#/login'; area.appendChild(go); return;
  }
  if (user.role !== 'student') { note('Only students can send inquiries. You are logged in as ' + user.role + '.'); return; }
  if (listing.status !== 'Approved') { note('This property is ' + listing.status.toLowerCase() + ' and is not taking new inquiries.'); return; }

  var active = getActiveInquiry(user.id, listing.id);
  if (active) {   // one active inquiry per listing
    note('You already sent an inquiry for this listing.');
    area.appendChild(statusBadge(active.status));
    area.appendChild(buildStatusTimeline(active));
    if (active.status === 'Sent') {
      var cancel = makeEl('button', 'btn btn-sm btn-outline', 'Cancel inquiry'); cancel.type = 'button';
      cancel.addEventListener('click', function () { changeInquiryStatus(active.id, 'Cancelled'); showToast('Inquiry cancelled', 'info'); initInquiryBox(); });
      area.appendChild(cancel);
    }
    return;
  }

  var form = document.createElement('form'); form.noValidate = true;
  form.innerHTML = '<div class="form-group"><label for="iMessage">Message</label><textarea id="iMessage" rows="3"></textarea><div class="error-msg" aria-live="polite"></div></div>' +
    '<div class="form-group"><label for="iDate">Preferred visit date</label><input type="date" id="iDate"><div class="error-msg" aria-live="polite"></div></div>' +
    '<button class="btn btn-block" type="submit">Send inquiry</button>';
  area.appendChild(form);
  var msg = document.getElementById('iMessage'), date = document.getElementById('iDate');
  date.min = new Date().toISOString().slice(0, 10);
  msg.addEventListener('input', function () { validateInquiryMessage(msg); });
  date.addEventListener('change', function () { validateVisitDate(date); });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (!(validateInquiryMessage(msg) & validateVisitDate(date))) { showToast('Please fix the highlighted fields', 'error'); return; }
    createInquiry(listing, user, msg.value.trim(), date.value);
    showToast('Inquiry sent to the landlord', 'success');
    initInquiryBox();
  });
}

// ---------- my inquiries page (student = sent, landlord = received) ----------
function initMyInquiries() {
  var user = requireLogin(['student', 'landlord']);
  if (!user) return;
  var isOwner = user.role === 'landlord';
  document.getElementById('pageTitle').textContent = isOwner ? 'Inquiries received' : 'My inquiries';
  var filter = document.getElementById('iFilter');
  INQUIRY_STATUSES.forEach(function (s) { filter.add(new Option(s, s)); });
  filter.addEventListener('change', draw);

  function draw() {
    var box = document.getElementById('inquiryList');
    box.innerHTML = '';
    var list = getInquiries().filter(function (i) {
      var mine = isOwner ? i.ownerId === user.id : i.studentId === user.id;
      return mine && (filter.value === 'All' || i.status === filter.value);
    }).sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); });

    if (list.length === 0) {
      box.appendChild(makeEl('div', 'empty', isOwner ? 'No inquiries yet. They appear here when students contact you.' : 'No inquiries yet. Browse listings and send one.'));
      return;
    }
    list.forEach(function (i) {
      var listing = getListingById(i.listingId);
      var card = makeEl('article', 'card');
      var head = makeEl('div', 'row-actions'); head.style.justifyContent = 'space-between';
      var title;
      if (listing) { title = makeEl('a', '', listing.title); title.href = '#/listing-details?id=' + encodeURIComponent(listing.id); }
      else title = makeEl('span', '', 'Listing removed');
      var h = makeEl('h3'); h.appendChild(title); head.appendChild(h); head.appendChild(statusBadge(i.status));
      card.appendChild(head);
      if (isOwner) {
        var s = getUsers().find(function (u) { return u.id === i.studentId; });
        card.appendChild(makeEl('p', 'muted', 'From ' + (s ? s.name + ' | ' + s.phone : 'Unknown student')));
      } else card.appendChild(makeEl('p', 'muted', 'Landlord: ' + getUserName(i.ownerId)));
      card.appendChild(makeEl('p', '', '"' + i.message + '"'));
      card.appendChild(makeEl('p', 'muted', 'Preferred visit: ' + new Date(i.visitDate).toLocaleDateString('en-IN')));
      card.appendChild(buildStatusTimeline(i));

      if (i.status === 'Sent') {
        var row = makeEl('div', 'row-actions'); row.style.marginTop = '10px';
        function act(label, cls, status, toast) {
          var b = makeEl('button', 'btn btn-sm ' + cls, label); b.type = 'button';
          b.addEventListener('click', function () { changeInquiryStatus(i.id, status); showToast(toast, 'success'); draw(); });
          row.appendChild(b);
        }
        if (isOwner) { act('Accept', '', 'Accepted', 'Inquiry accepted'); act('Reject', 'btn-outline', 'Rejected', 'Inquiry rejected'); }
        else act('Cancel inquiry', 'btn-outline', 'Cancelled', 'Inquiry cancelled');
        card.appendChild(row);
      }
      box.appendChild(card);
    });
  }
  draw();
}

/* ===== ADMIN.JS | Student C | Feature 8: Admin controls ===== */

// Builds a table. headers = array of text, rows = array of arrays (each cell = text or element).
function buildTable(headers, rows) {
  var wrap = makeEl('div', 'table-wrap'), table = makeEl('table');
  var thead = makeEl('thead'), tr = makeEl('tr');
  headers.forEach(function (h) { tr.appendChild(makeEl('th', '', h)); });
  thead.appendChild(tr); table.appendChild(thead);
  var tbody = makeEl('tbody');
  rows.forEach(function (cells) {
    var row = makeEl('tr');
    cells.forEach(function (c) {
      var td = makeEl('td');
      if (typeof c === 'string' || typeof c === 'number') td.textContent = c; else td.appendChild(c);
      row.appendChild(td);
    });
    tbody.appendChild(row);
  });
  table.appendChild(tbody); wrap.appendChild(table);
  return wrap;
}
function actionBtn(label, cls, onClick) {
  var b = makeEl('button', 'btn btn-sm ' + cls, label); b.type = 'button'; b.addEventListener('click', onClick); return b;
}

// Deletes a user AND everything connected to them (listings, inquiries, favourites).
function deleteUser(userId) {
  getListings().filter(function (l) { return l.ownerId === userId; }).forEach(function (l) { deleteListing(l.id); });
  saveInquiries(getInquiries().filter(function (i) { return i.studentId !== userId && i.ownerId !== userId; }));
  saveFavourites(getFavourites().filter(function (f) { return f.userId !== userId; }));
  saveUsers(getUsers().filter(function (u) { return u.id !== userId; }));
}
// Blocks or unblocks a user. A blocked user cannot log in and is logged out on the next page.
function toggleBlockUser(userId) {
  var users = getUsers();
  var u = users.find(function (x) { return x.id === userId; });
  if (!u || u.role === 'admin') return;
  u.status = u.status === 'active' ? 'blocked' : 'active';
  saveUsers(users);
}

function renderAdmin() {
  // ----- listings panel -----
  var lp = document.getElementById('panel-listings'); lp.innerHTML = '';
  var lrows = getListings().map(function (l) {
    var acts = makeEl('div', 'row-actions');
    if (l.status === 'Pending' || l.status === 'Rejected')
      acts.appendChild(actionBtn('Approve', '', function () { setListingStatus(l.id, 'Approved'); showToast('Listing approved', 'success'); renderAdmin(); }));
    if (l.status === 'Pending' || l.status === 'Approved')
      acts.appendChild(actionBtn('Reject', 'btn-outline', function () { setListingStatus(l.id, 'Rejected'); showToast('Listing rejected', 'info'); renderAdmin(); }));
    acts.appendChild(actionBtn('Delete', 'btn-danger', function () {
      confirmBox('Delete "' + l.title + '" and its inquiries?', function () { deleteListing(l.id); showToast('Listing deleted', 'success'); renderAdmin(); });
    }));
    return [l.title, getUserName(l.ownerId), formatRent(l.rent), statusBadge(l.status), acts];
  });
  lp.appendChild(buildTable(['Title', 'Landlord', 'Rent', 'Status', 'Actions'], lrows));

  // ----- users panel -----
  var up = document.getElementById('panel-users'); up.innerHTML = '';
  var urows = getUsers().map(function (u) {
    var acts = makeEl('div', 'row-actions');
    if (u.role !== 'admin') {
      acts.appendChild(actionBtn(u.status === 'active' ? 'Block' : 'Unblock', 'btn-outline', function () {
        toggleBlockUser(u.id); showToast('User ' + (u.status === 'active' ? 'unblocked' : 'blocked'), 'success'); renderAdmin();
      }));
      acts.appendChild(actionBtn('Delete', 'btn-danger', function () {
        confirmBox('Delete ' + u.name + ' and all their listings and inquiries?', function () { deleteUser(u.id); showToast('User deleted', 'success'); renderAdmin(); });
      }));
    } else acts.textContent = 'Protected';
    var st = makeEl('span', 'badge ' + (u.status === 'active' ? 'badge-approved' : 'badge-rejected'), u.status);
    return [u.name, u.email, u.role, st, acts];
  });
  up.appendChild(buildTable(['Name', 'Email', 'Role', 'Account', 'Actions'], urows));

  // ----- inquiries panel (read only) -----
  var ip = document.getElementById('panel-inquiries'); ip.innerHTML = '';
  var irows = getInquiries().map(function (i) {
    var l = getListingById(i.listingId);
    return [l ? l.title : 'Removed listing', getUserName(i.studentId), getUserName(i.ownerId),
      new Date(i.visitDate).toLocaleDateString('en-IN'), statusBadge(i.status)];
  });
  ip.appendChild(irows.length ? buildTable(['Listing', 'Student', 'Landlord', 'Visit date', 'Status'], irows) : makeEl('div', 'empty', 'No inquiries yet.'));
}

function initAdmin() {
  if (!requireLogin(['admin'])) return;       // non-admins are sent to the login page
  var tabs = document.querySelectorAll('[data-tab]');
  tabs.forEach(function (btn) {
    btn.addEventListener('click', function () {
      tabs.forEach(function (b) { b.classList.toggle('btn-outline', b !== btn); b.setAttribute('aria-selected', b === btn); });
      ['listings', 'users', 'inquiries'].forEach(function (name) {
        document.getElementById('panel-' + name).classList.toggle('hidden', name !== btn.dataset.tab);
      });
    });
  });
  renderAdmin();
}

/* ===== DASHBOARD.JS | Student C | Feature 9: Dashboard and reporting (+ home page stats) ===== */
var STATUS_COLOURS = { Pending: 'var(--warning)', Approved: 'var(--success)', Rejected: 'var(--danger)', Booked: 'var(--info)', Rented: 'var(--muted)',
  Sent: 'var(--info)', Accepted: 'var(--success)', Cancelled: 'var(--muted)' };

function statCard(label, value) {
  var d = makeEl('div', 'stat');
  d.appendChild(makeEl('strong', '', String(value))); d.appendChild(makeEl('span', '', label));
  return d;
}

// Bar chart made of divs. counts = {label: number}. Bar width = value / biggest value.
function buildBarChart(title, counts) {
  var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', title));
  var max = Math.max.apply(null, Object.keys(counts).map(function (k) { return counts[k]; }).concat([1]));
  Object.keys(counts).forEach(function (label) {
    var row = makeEl('div', 'bar-row');
    row.appendChild(makeEl('span', '', label));
    var track = makeEl('div', 'bar-track'), bar = makeEl('div', 'bar');
    bar.style.width = (counts[label] / max * 100) + '%';
    bar.style.background = STATUS_COLOURS[label] || 'var(--primary)';
    track.appendChild(bar); row.appendChild(track); row.appendChild(makeEl('b', '', String(counts[label])));
    box.appendChild(row);
  });
  return box;
}

// Donut chart using CSS conic-gradient. Each slice = its share of the total, as a percentage.
function buildDonut(title, counts) {
  var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', title));
  var labels = Object.keys(counts);
  var total = labels.reduce(function (sum, k) { return sum + counts[k]; }, 0);
  var parts = [], start = 0;
  labels.forEach(function (k) {
    var end = start + (total ? counts[k] / total * 100 : 0);
    parts.push((STATUS_COLOURS[k] || 'var(--primary)') + ' ' + start + '% ' + end + '%');
    start = end;
  });
  var donut = makeEl('div', 'donut');
  donut.style.background = total ? 'conic-gradient(' + parts.join(',') + ')' : 'var(--border)';
  donut.setAttribute('role', 'img'); donut.setAttribute('aria-label', title);
  var legend = makeEl('ul', 'legend');
  labels.forEach(function (k) {
    var li = makeEl('li'); var sw = makeEl('i'); sw.style.background = STATUS_COLOURS[k] || 'var(--primary)';
    li.appendChild(sw); li.appendChild(document.createTextNode(k + ': ' + counts[k])); legend.appendChild(li);
  });
  var wrap = makeEl('div', 'donut-wrap'); wrap.appendChild(donut); wrap.appendChild(legend); box.appendChild(wrap);
  return box;
}

// Counts how many inquiries have each status. Uses reduce().
function inquiryCounts(list) {
  return INQUIRY_STATUSES.reduce(function (acc, s) {
    acc[s] = list.filter(function (i) { return i.status === s; }).length; return acc;
  }, {});
}

function initDashboard() {
  var user = requireLogin();
  if (!user) return;
  document.getElementById('dashTitle').textContent = 'Welcome, ' + user.name.split(' ')[0];
  var stats = document.getElementById('statGrid'), charts = document.getElementById('chartArea'), tools = document.getElementById('dashTools');
  var listings = getListings(), inquiries = getInquiries();

  if (user.role === 'admin') {
    var types = { PG: 0, Flat: 0, Hostel: 0, Room: 0 };
    listings.forEach(function (l) { types[l.type]++; });
    stats.appendChild(statCard('Total users', getUsers().length));
    stats.appendChild(statCard('Total listings', listings.length));
    stats.appendChild(statCard('Pending approvals', listings.filter(function (l) { return l.status === 'Pending'; }).length));
    stats.appendChild(statCard('Total inquiries', inquiries.length));
    charts.appendChild(buildBarChart('Listings by type', types));
    charts.appendChild(buildDonut('Listings by status', countByStatus(listings)));
    var dl = makeEl('button', 'btn', 'Download report (CSV)'); dl.type = 'button'; dl.addEventListener('click', downloadReport);
    tools.appendChild(dl);
  } else if (user.role === 'landlord') {
    var mine = listings.filter(function (l) { return l.ownerId === user.id; });
    var got = inquiries.filter(function (i) { return i.ownerId === user.id; });
    stats.appendChild(statCard('My listings', mine.length));
    stats.appendChild(statCard('Inquiries received', got.length));
    stats.appendChild(statCard('Waiting for my reply', got.filter(function (i) { return i.status === 'Sent'; }).length));
    stats.appendChild(statCard('Accepted', got.filter(function (i) { return i.status === 'Accepted'; }).length));
    charts.appendChild(buildDonut('My listings by status', countByStatus(mine)));
    charts.appendChild(buildBarChart('Inquiries by status', inquiryCounts(got)));
  } else {
    var sent = inquiries.filter(function (i) { return i.studentId === user.id; });
    var favs = getFavourites().filter(function (f) { return f.userId === user.id; });
    stats.appendChild(statCard('Saved listings', favs.length));
    stats.appendChild(statCard('Inquiries sent', sent.length));
    stats.appendChild(statCard('Accepted', sent.filter(function (i) { return i.status === 'Accepted'; }).length));
    stats.appendChild(statCard('Waiting for reply', sent.filter(function (i) { return i.status === 'Sent'; }).length));
    charts.appendChild(buildBarChart('My inquiries by status', inquiryCounts(sent)));
    var box = makeEl('section', 'card'); box.appendChild(makeEl('h2', '', 'Saved listings'));
    if (favs.length === 0) box.appendChild(makeEl('p', 'muted', 'Tap the heart on a listing to save it here.'));
    favs.forEach(function (f) {
      var l = getListingById(f.listingId); if (!l) return;
      var p = makeEl('p'); var a = makeEl('a', '', l.image + ' ' + l.title); a.href = '#/listing-details?id=' + encodeURIComponent(l.id);
      p.appendChild(a); box.appendChild(p);
    });
    charts.appendChild(box);
  }
}

// ---------- CSV report (admin) ----------
// Wraps a value in quotes. A leading = + - @ is neutralised so Excel cannot run it as a formula.
function csvCell(value) {
  var text = String(value);
  if (/^[=+\-@]/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}
function downloadReport() {
  var listings = getListings();
  var lines = ['UniNest LPU report', 'Generated,' + csvCell(new Date().toLocaleString('en-IN')), '',
    'Total users,' + getUsers().length, 'Total listings,' + listings.length, 'Total inquiries,' + getInquiries().length, '',
    'ID,Title,Type,Rent,Location,Status,Landlord'];
  listings.forEach(function (l) {
    lines.push([l.id, l.title, l.type, l.rent, l.location, l.status, getUserName(l.ownerId)].map(csvCell).join(','));
  });
  var blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  var a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'uninest-report.csv';
  document.body.appendChild(a); a.click(); a.remove();
  URL.revokeObjectURL(a.href);
  showToast('Report downloaded', 'success');
}

// ---------- home page: live numbers + 3 newest available listings ----------
function initHome() {
  var open = getListings().filter(function (l) { return l.status === 'Approved'; });
  var users = getUsers();
  var s = document.getElementById('homeStats');
  s.appendChild(statCard('Available listings', open.length));
  s.appendChild(statCard('Landlords', users.filter(function (u) { return u.role === 'landlord'; }).length));
  s.appendChild(statCard('Students', users.filter(function (u) { return u.role === 'student'; }).length));
  open.sort(function (a, b) { return new Date(b.createdAt) - new Date(a.createdAt); }).slice(0, 3).forEach(function (l) {
    document.getElementById('featuredGrid').appendChild(buildListingCard(l));
  });
  document.getElementById('homeSearch').addEventListener('submit', function (e) {
    e.preventDefault();
    navigate('listings?q=' + encodeURIComponent(document.getElementById('homeQ').value.trim()));
  });
}

/* ===== ROUTER | single-page navigation (replaces separate .html files) =====
   Each old page is now a <main data-page="..."> block in index.html. The URL hash picks which one is visible,
   e.g. index.html#/listings or index.html#/listing-details?id=l1 */

var PAGE_TITLES = {
  'home': 'UniNest LPU | Rooms, PGs and flats near campus', 'listings': 'Browse listings | UniNest LPU',
  'listing-details': 'Listing details | UniNest LPU', 'login': 'Login | UniNest LPU', 'register': 'Register | UniNest LPU',
  'profile': 'My profile | UniNest LPU', 'dashboard': 'Dashboard | UniNest LPU', 'add-listing': 'Add listing | UniNest LPU',
  'my-inquiries': 'Inquiries | UniNest LPU', 'admin': 'Admin | UniNest LPU'
};
// Which function sets up each page (the same calls the old pages made at the bottom of their HTML).
var PAGE_INIT = {
  'home': function () { initHome(); },
  'listings': function () { initSearch(); },
  'listing-details': function () { initListingDetails(); initInquiryBox(); },
  'login': function () { initLogin(); },
  'register': function () { initRegister(); },
  'profile': function () { initProfile(); },
  'dashboard': function () { initDashboard(); },
  'add-listing': function () { initAddListing(); },
  'my-inquiries': function () { initMyInquiries(); },
  'admin': function () { initAdmin(); }
};
var PAGE_TEMPLATES = {};   // pristine HTML of every page, saved once at start-up

// Splits "#/listing-details?id=l1" into { name: 'listing-details', query: 'id=l1' }.
function parseHash() {
  var raw = window.location.hash.replace(/^#\/?/, '');
  var q = raw.indexOf('?');
  return { name: (q === -1 ? raw : raw.slice(0, q)) || 'home', query: q === -1 ? '' : raw.slice(q + 1) };
}
// Replacement for URLSearchParams(window.location.search): reads ?id=... / ?q=... from the hash.
function getQuery() { return new URLSearchParams(parseHash().query); }
// Replacement for window.location.href = 'page.html'. Input: 'login' or 'listings?q=pg'.
function navigate(path) { window.location.hash = '#/' + path; }

// Shows the page named in the URL. Every page is rebuilt from its pristine template so no old data or
// duplicate event listeners are left behind (same as a fresh page load in the multi-file version).
function route() {
  var r = parseHash();
  if (!PAGE_INIT[r.name]) { navigate('home'); return; }
  document.querySelectorAll('main[data-page]').forEach(function (m) {
    var active = m.getAttribute('data-page') === r.name;
    m.innerHTML = PAGE_TEMPLATES[m.getAttribute('data-page')];
    m.hidden = !active;
  });
  document.title = PAGE_TITLES[r.name];
  window.currentListing = null;
  renderNavbar(r.name === 'listing-details' ? 'listings' : r.name);
  PAGE_INIT[r.name]();
  window.scrollTo(0, 0);
}

document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('main[data-page]').forEach(function (m) {
    PAGE_TEMPLATES[m.getAttribute('data-page')] = m.innerHTML;
  });
  window.addEventListener('hashchange', route);
  route();
});
