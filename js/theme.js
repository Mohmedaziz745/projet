// Gestion du thème (mode sombre/clair) StudyMate+

// Initialiser le thème au chargement
document.addEventListener('DOMContentLoaded', function() {
    const savedTheme = localStorage.getItem('theme') || 'dark';
    setTheme(savedTheme);
    
    // Ajouter le bouton de basculement du thème si nécessaire
    addThemeToggle();
});

// Définir le thème
function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
    
    // Mettre à jour le bouton de thème si présent
    const themeToggle = document.getElementById('themeToggle');
    if (themeToggle) {
        themeToggle.textContent = theme === 'dark' ? '☀️' : '🌙';
        themeToggle.title = theme === 'dark' ? 'Passer au mode clair' : 'Passer au mode sombre';
    }
}

// Basculer entre les thèmes
function toggleTheme() {
    const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    setTheme(newTheme);
}

// Ajouter le bouton de basculement du thème dans la navigation
function addThemeToggle() {
    const navLinks = document.getElementById('navLinks');
    if (!navLinks) return;
    
    // Vérifier si le bouton existe déjà
    if (document.getElementById('themeToggle')) return;
    
    const themeToggle = document.createElement('li');
    themeToggle.innerHTML = `<a href="#" id="themeToggle" onclick="toggleTheme(); return false;" style="cursor: pointer;">🌙</a>`;
    navLinks.appendChild(themeToggle);
    
    // Mettre à jour l'icône selon le thème actuel
    const currentTheme = localStorage.getItem('theme') || 'dark';
    setTheme(currentTheme);
}

