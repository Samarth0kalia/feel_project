// === DOM Elements ===
// Authentication
const authModal = document.getElementById('auth-modal');
const authTitle = document.getElementById('auth-title');
const authSubtitle = document.getElementById('auth-subtitle');
const passwordInput = document.getElementById('password-input');
const passwordHint = document.getElementById('password-hint');
const authBtn = document.getElementById('auth-btn');
const resetBtn = document.getElementById('reset-btn');
const changePassBtn = document.getElementById('change-pass-btn');
const newSignupBtn = document.getElementById('new-signup-btn');
const cancelAuthActionBtn = document.getElementById('cancel-auth-action-btn');
const authError = document.getElementById('auth-error');
const appContainer = document.getElementById('app-container');

// Navigation Elements
const navHome = document.getElementById('nav-home');
const navAbout = document.getElementById('nav-about');
const homeSection = document.getElementById('home-section');
const aboutSection = document.getElementById('about-section');

// App Controls
const themeToggle = document.getElementById('theme-toggle');
const exportBtn = document.getElementById('export-btn');
const clearAllBtn = document.getElementById('clear-all-btn');
const searchInput = document.getElementById('search-input');

// Form Elements
const entryForm = document.getElementById('entry-form');
const editIdInput = document.getElementById('edit-id');
const entryTitle = document.getElementById('entry-title');
const entryDate = document.getElementById('entry-date');
const entryTime = document.getElementById('entry-time');
const entryContent = document.getElementById('entry-content');
const charCount = document.getElementById('char-count');
const saveEntryBtn = document.getElementById('save-entry-btn');
const cancelEditBtn = document.getElementById('cancel-edit-btn');

// Display Area
const entriesContainer = document.getElementById('entries-container');
const noEntriesMsg = document.getElementById('no-entries-msg');

// === State Variables ===
let diaryEntries = JSON.parse(localStorage.getItem('diaryEntries')) || [];
const STORAGE_KEY_PASS = 'diaryPassword';
const STORAGE_KEY_HINT = 'diaryHint';
const STORAGE_KEY_THEME = 'diaryTheme';


// === Initialization ===
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    checkAuthStatus();
    setInitialDateTime();
});

// === Theme Management ===
function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEY_THEME) || 'light';
    document.body.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem(STORAGE_KEY_THEME, newTheme);
        updateThemeIcon(newTheme);
    });
}

function updateThemeIcon(theme) {
    themeToggle.textContent = theme === 'light' ? '🌙' : '☀️';
    themeToggle.title = theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode';
}

// === Navigation Management ===
function initNavigation() {
    navHome.addEventListener('click', () => {
        navHome.classList.add('active');
        navAbout.classList.remove('active');
        homeSection.classList.remove('hidden');
        aboutSection.classList.add('hidden');
    });

    navAbout.addEventListener('click', () => {
        navAbout.classList.add('active');
        navHome.classList.remove('active');
        aboutSection.classList.remove('hidden');
        homeSection.classList.add('hidden');
    });
}

// === Date and Time Management ===
function setInitialDateTime() {
    const now = new Date();
    // Format date to YYYY-MM-DD
    const dateStr = now.toISOString().split('T')[0];
    // Format time to HH:MM
    const timeStr = now.toTimeString().split(' ')[0].substring(0, 5);
    
    entryDate.value = dateStr;
    entryTime.value = timeStr;
}

// === Authentication (Password Protection) ===
let authMode = 'login'; // Can be 'login', 'changePass_verify', 'changePass_new'

function checkAuthStatus() {
    const savedPassword = localStorage.getItem(STORAGE_KEY_PASS);
    authMode = savedPassword ? 'login' : 'setup';
    passwordInput.value = '';
    authError.textContent = '';
    
    if (!savedPassword) {
        // First time setup
        authTitle.textContent = 'Set Your Diary Password';
        authSubtitle.textContent = 'Welcome! Set a password to secure your personal diary.';
        passwordHint.classList.remove('hidden');
        
        resetBtn.classList.add('hidden');
        if(changePassBtn) changePassBtn.classList.add('hidden');
        if(newSignupBtn) newSignupBtn.classList.add('hidden');
        if(cancelAuthActionBtn) cancelAuthActionBtn.classList.add('hidden');
        
        authBtn.textContent = 'Save Password';
        authBtn.onclick = handleSetPassword;
    } else {
        // Login required
        authTitle.textContent = 'Enter Password';
        authSubtitle.textContent = 'Welcome back! Please enter your password.';
        passwordHint.classList.add('hidden');
        
        resetBtn.classList.remove('hidden');
        if(changePassBtn) changePassBtn.classList.remove('hidden');
        if(newSignupBtn) newSignupBtn.classList.remove('hidden');
        if(cancelAuthActionBtn) cancelAuthActionBtn.classList.add('hidden');
        
        authBtn.textContent = 'Login';
        authBtn.onclick = handleLogin;
    }
}

function handleSetPassword() {
    const password = passwordInput.value.trim();
    const hint = passwordHint.value.trim();
    
    if (password.length < 4) {
        authError.textContent = 'Password must be at least 4 characters long.';
        return;
    }
    
    localStorage.setItem(STORAGE_KEY_PASS, btoa(password)); // Simple Base64 encoding for basic obscurity
    if (hint) localStorage.setItem(STORAGE_KEY_HINT, hint);
    
    unlockApp();
}

function handleLogin() {
    const enteredPassword = passwordInput.value;
    const savedPassword = localStorage.getItem(STORAGE_KEY_PASS);
    
    if (btoa(enteredPassword) === savedPassword) {
        if (authMode === 'login') {
            unlockApp();
        } else if (authMode === 'changePass_verify') {
            // Correct old password, proceed to set new password
            authMode = 'changePass_new';
            authTitle.textContent = 'Set New Password';
            authSubtitle.textContent = 'Enter your new password below.';
            passwordInput.value = '';
            passwordHint.classList.remove('hidden');
            passwordHint.value = '';
            authBtn.textContent = 'Save New Password';
            
            // Hide other buttons, just keep cancel
            resetBtn.classList.add('hidden');
            if(changePassBtn) changePassBtn.classList.add('hidden');
            if(newSignupBtn) newSignupBtn.classList.add('hidden');
            
            authBtn.onclick = handleSetPassword; // Saves new password and unlocks
        }
    } else {
        authError.textContent = 'Incorrect password. Try again.';
        passwordInput.value = '';
    }
}

function unlockApp() {
    authModal.classList.add('hidden');
    appContainer.classList.remove('hidden');
    renderEntries();
}

resetBtn.addEventListener('click', () => {
    const hint = localStorage.getItem(STORAGE_KEY_HINT);
    if (hint) {
        authError.textContent = `Hint: ${hint}`;
        authError.style.color = 'var(--text-main)';
    } else {
        authError.textContent = 'No hint was set during setup.';
    }
});

if (changePassBtn) {
    changePassBtn.addEventListener('click', () => {
        authMode = 'changePass_verify';
        authTitle.textContent = 'Change Password';
        authSubtitle.textContent = 'Please enter your current password to verify.';
        passwordInput.value = '';
        authError.textContent = '';
        authBtn.textContent = 'Verify Password';
        authBtn.onclick = handleLogin;
        
        // UI logic for change password mode
        resetBtn.classList.add('hidden');
        changePassBtn.classList.add('hidden');
        newSignupBtn.classList.add('hidden');
        cancelAuthActionBtn.classList.remove('hidden');
    });
}

if (newSignupBtn) {
    newSignupBtn.addEventListener('click', () => {
        if (confirm('⚠️ WARNING: This will permanently delete ALL your diary entries, your profile, and your password. Are you absolutely sure you want to start a new sign up?')) {
            localStorage.clear();
            diaryEntries = [];
            location.reload(); // Refresh to start completely fresh
        }
    });
}

if (cancelAuthActionBtn) {
    cancelAuthActionBtn.addEventListener('click', () => {
        checkAuthStatus(); // Reverts UI back to normal login state
    });
}

// Allow Enter key to trigger auth
passwordInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        authBtn.click();
    }
});

// === Character Counter ===
entryContent.addEventListener('input', () => {
    charCount.textContent = entryContent.value.length;
});

// === Form Handling (Create & Update) ===
entryForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const id = editIdInput.value;
    const title = entryTitle.value.trim();
    const date = entryDate.value;
    const time = entryTime.value;
    const content = entryContent.value.trim();
    const mood = document.querySelector('input[name="mood"]:checked').value;
    
    if (!title || !content) return;
    
    if (id) {
        // Update existing entry
        const index = diaryEntries.findIndex(entry => entry.id === id);
        if (index !== -1) {
            diaryEntries[index] = { ...diaryEntries[index], title, date, time, content, mood, modifiedAt: new Date().toISOString() };
        }
        cancelEdit();
    } else {
        // Create new entry
        const newEntry = {
            id: Date.now().toString(), // unique ID
            title,
            date,
            time,
            content,
            mood,
            createdAt: new Date().toISOString()
        };
        diaryEntries.unshift(newEntry); // Add to beginning of array
    }
    
    saveData();
    renderEntries();
    entryForm.reset();
    setInitialDateTime();
    charCount.textContent = '0';
});

// === Cancel Edit ===
cancelEditBtn.addEventListener('click', cancelEdit);

function cancelEdit() {
    editIdInput.value = '';
    entryForm.reset();
    setInitialDateTime();
    charCount.textContent = '0';
    saveEntryBtn.textContent = 'Save Entry';
    cancelEditBtn.classList.add('hidden');
    document.querySelector('input[name="mood"][value="😊"]').checked = true;
}

// === Edit Entry ===
function editEntry(id) {
    const entry = diaryEntries.find(e => e.id === id);
    if (!entry) return;
    
    editIdInput.value = entry.id;
    entryTitle.value = entry.title;
    entryDate.value = entry.date;
    entryTime.value = entry.time;
    entryContent.value = entry.content;
    charCount.textContent = entry.content.length;
    
    const moodRadio = document.querySelector(`input[name="mood"][value="${entry.mood}"]`);
    if (moodRadio) moodRadio.checked = true;
    
    saveEntryBtn.textContent = 'Update Entry';
    cancelEditBtn.classList.remove('hidden');
    
    // Scroll to form smoothly
    document.querySelector('.entry-form-container').scrollIntoView({ behavior: 'smooth' });
}

// === Delete Entry ===
function deleteEntry(id) {
    if (confirm('Are you sure you want to delete this diary entry?')) {
        diaryEntries = diaryEntries.filter(entry => entry.id !== id);
        saveData();
        renderEntries();
        // If we were editing the deleted entry, cancel edit
        if (editIdInput.value === id) cancelEdit();
    }
}

// === Render Entries ===
function renderEntries(entriesToRender = diaryEntries) {
    entriesContainer.innerHTML = '';
    
    if (entriesToRender.length === 0) {
        noEntriesMsg.classList.remove('hidden');
    } else {
        noEntriesMsg.classList.add('hidden');
        
        // Sort entries by date and time descending
        entriesToRender.sort((a, b) => {
            const dateA = new Date(`${a.date}T${a.time}`);
            const dateB = new Date(`${b.date}T${b.time}`);
            return dateB - dateA;
        });
        
        entriesToRender.forEach(entry => {
            const formattedDate = new Date(entry.date).toLocaleDateString('en-US', { 
                weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' 
            });
            
            const formatTime = (timeStr) => {
                let [hours, minutes] = timeStr.split(':');
                const ampm = hours >= 12 ? 'PM' : 'AM';
                hours = hours % 12;
                hours = hours ? hours : 12; // the hour '0' should be '12'
                return `${hours}:${minutes} ${ampm}`;
            };
            
            const card = document.createElement('div');
            card.className = 'diary-card glass-card';
            card.innerHTML = `
                <div class="card-header">
                    <div class="card-title-group">
                        <h3>${escapeHTML(entry.title)}</h3>
                        <div class="card-meta">📅 ${formattedDate} at 🕒 ${formatTime(entry.time)}</div>
                    </div>
                    <div class="mood-badge">${entry.mood}</div>
                </div>
                <div class="card-content">${escapeHTML(entry.content)}</div>
                <div class="card-actions">
                    <button class="secondary-btn" onclick="editEntry('${entry.id}')">✏️ Edit</button>
                    <button class="danger-btn" onclick="deleteEntry('${entry.id}')">🗑️ Delete</button>
                </div>
            `;
            entriesContainer.appendChild(card);
        });
    }
}

// === Search and Filter ===
searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    
    if (!searchTerm) {
        renderEntries();
        return;
    }
    
    const filteredEntries = diaryEntries.filter(entry => 
        entry.title.toLowerCase().includes(searchTerm) || 
        entry.content.toLowerCase().includes(searchTerm) ||
        entry.date.includes(searchTerm)
    );
    
    renderEntries(filteredEntries);
});

// === Export Data ===
exportBtn.addEventListener('click', () => {
    if (diaryEntries.length === 0) {
        alert('No entries to export.');
        return;
    }
    
    let exportText = "=== MY PERSONAL DIARY ===\n\n";
    
    diaryEntries.forEach(entry => {
        exportText += `Title: ${entry.title}\n`;
        exportText += `Date: ${entry.date} ${entry.time}\n`;
        exportText += `Mood: ${entry.mood}\n`;
        exportText += `Content:\n${entry.content}\n`;
        exportText += `----------------------------------------\n\n`;
    });
    
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Diary_Export_${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
});

// === Clear All Data ===
clearAllBtn.addEventListener('click', () => {
    if (diaryEntries.length === 0) return;
    
    if (confirm('⚠️ WARNING: Are you absolutely sure you want to delete ALL diary entries? This cannot be undone.')) {
        if (confirm('Final confirmation: Delete EVERYTHING?')) {
            diaryEntries = [];
            saveData();
            renderEntries();
            alert('All entries have been deleted.');
        }
    }
});

// === Utility Functions ===
function saveData() {
    localStorage.setItem('diaryEntries', JSON.stringify(diaryEntries));
}

// Prevent XSS injection since we are rendering user input to innerHTML directly
function escapeHTML(str) {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

// === About Me Section ===
const editProfileBtn = document.getElementById('edit-profile-btn');
const resetProfileBtn = document.getElementById('reset-profile-btn');
const saveProfileBtn = document.getElementById('save-profile-btn');
const cancelProfileBtn = document.getElementById('cancel-profile-btn');
const editModal = document.getElementById('edit-modal');

// Display Elements
const displayName = document.getElementById('display-name');
const displayBio = document.getElementById('display-bio');
const displayGoals = document.getElementById('display-goals');
const displayInterests = document.getElementById('display-interests');

// Input Elements
const inputName = document.getElementById('input-name');
const inputBio = document.getElementById('input-bio');
const inputGoals = document.getElementById('input-goals');
const inputInterests = document.getElementById('input-interests');

const defaultAboutData = {
    name: "Samarth",
    bio: "Hi! I'm Samarth. I'm a computer science student who is passionate about building things. I'm currently learning coding and improving my skills every single day. I love exploring new technologies and building fun projects!",
    goals: "My main goal is to become a proficient full-stack developer. I want to build applications that solve real-world problems and eventually contribute to open-source projects.",
    interests: "Web Development, Machine Learning, UI/UX Design, and Coffee ☕"
};

function loadAboutData() {
    const savedData = localStorage.getItem('diaryAboutMe');
    const data = savedData ? JSON.parse(savedData) : defaultAboutData;
    
    displayName.textContent = data.name;
    displayBio.textContent = data.bio;
    displayGoals.textContent = data.goals;
    displayInterests.textContent = data.interests;
}

function saveAboutData() {
    const newData = {
        name: inputName.value.trim() || defaultAboutData.name,
        bio: inputBio.value.trim() || "No bio provided.",
        goals: inputGoals.value.trim() || "No goals provided.",
        interests: inputInterests.value.trim() || "No interests provided."
    };
    
    localStorage.setItem('diaryAboutMe', JSON.stringify(newData));
    loadAboutData();
    closeEditModal();
}

function resetAboutData() {
    if(confirm("Are you sure you want to reset your profile to default?")) {
        localStorage.removeItem('diaryAboutMe');
        loadAboutData();
    }
}

function openEditModal() {
    const savedData = localStorage.getItem('diaryAboutMe');
    const data = savedData ? JSON.parse(savedData) : defaultAboutData;
    
    inputName.value = data.name;
    inputBio.value = data.bio;
    inputGoals.value = data.goals;
    inputInterests.value = data.interests;
    
    editModal.classList.remove('hidden');
}

function closeEditModal() {
    editModal.classList.add('hidden');
}

editProfileBtn.addEventListener('click', openEditModal);
cancelProfileBtn.addEventListener('click', closeEditModal);
saveProfileBtn.addEventListener('click', saveAboutData);
resetProfileBtn.addEventListener('click', resetAboutData);

// Initialize About Data
document.addEventListener('DOMContentLoaded', loadAboutData);
