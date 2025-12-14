// Gestion de l'authentification StudyMate+

// Fonction pour vérifier si un utilisateur est connecté
function isLoggedIn() {
    return localStorage.getItem('currentUser') !== null;
}

// Fonction pour obtenir l'utilisateur actuel
function getCurrentUser() {
    const currentUserStr = localStorage.getItem('currentUser');
    return currentUserStr ? JSON.parse(currentUserStr) : null;
}

// Fonction pour rediriger si non connecté
function requireAuth() {
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// Fonction de déconnexion
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}

// Fonction pour mettre à jour la navigation selon l'état de connexion
function updateNavigation() {
    const isLoggedIn = localStorage.getItem('currentUser') !== null;
    
    // Navigation desktop
    const navTasks = document.getElementById('navTasks');
    const navProfile = document.getElementById('navProfile');
    const navLogout = document.getElementById('navLogout');
    const navRegister = document.getElementById('navRegister');
    const navLogin = document.getElementById('navLogin');
    
    if (isLoggedIn) {
        if (navTasks) navTasks.style.display = 'inline-block';
        if (navProfile) navProfile.style.display = 'inline-block';
        if (navLogout) navLogout.style.display = 'inline-block';
        if (navRegister) navRegister.style.display = 'none';
        if (navLogin) navLogin.style.display = 'none';
    } else {
        if (navTasks) navTasks.style.display = 'none';
        if (navProfile) navProfile.style.display = 'none';
        if (navLogout) navLogout.style.display = 'none';
        if (navRegister) navRegister.style.display = 'inline-block';
        if (navLogin) navLogin.style.display = 'inline-block';
    }
    
    // Navigation mobile
    const mobileNavTasks = document.getElementById('mobileNavTasks');
    const mobileNavProfile = document.getElementById('mobileNavProfile');
    const mobileNavLogout = document.getElementById('mobileNavLogout');
    const mobileNavRegister = document.getElementById('mobileNavRegister');
    const mobileNavLogin = document.getElementById('mobileNavLogin');
    
    if (isLoggedIn) {
        if (mobileNavTasks) mobileNavTasks.style.display = 'block';
        if (mobileNavProfile) mobileNavProfile.style.display = 'block';
        if (mobileNavLogout) mobileNavLogout.style.display = 'block';
        if (mobileNavRegister) mobileNavRegister.style.display = 'none';
        if (mobileNavLogin) mobileNavLogin.style.display = 'none';
    } else {
        if (mobileNavTasks) mobileNavTasks.style.display = 'none';
        if (mobileNavProfile) mobileNavProfile.style.display = 'none';
        if (mobileNavLogout) mobileNavLogout.style.display = 'none';
        if (mobileNavRegister) mobileNavRegister.style.display = 'block';
        if (mobileNavLogin) mobileNavLogin.style.display = 'block';
    }
}

// Initialiser la navigation au chargement de la page
document.addEventListener('DOMContentLoaded', function() {
    updateNavigation();
});

