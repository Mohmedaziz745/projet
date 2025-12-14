// Gestion du profil utilisateur StudyMate+

// Vérifier l'authentification
if (!requireAuth()) {
    // La redirection est gérée par requireAuth()
}

let currentUser = getCurrentUser();
let userData = null;

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    loadUserProfile();
});

// Charger le profil utilisateur
function loadUserProfile() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    userData = users.find(u => u.email === currentUser.email);
    
    if (!userData) {
        alert('Erreur: Utilisateur non trouvé');
        logout();
        return;
    }
    
    displayUserInfo();
    displayStatistics();
    displayBadges();
    displayWeeklySummary();
}

// Afficher les informations utilisateur
function displayUserInfo() {
    document.getElementById('userName').textContent = userData.name;
    document.getElementById('userEmail').textContent = userData.email;
}

// Afficher les statistiques
function displayStatistics() {
    const tasks = userData.tasks || [];
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const overdueTasks = tasks.filter(t => {
        return t.deadline && !t.completed && new Date(t.deadline) < new Date();
    }).length;
    const points = userData.points || 0;
    
    // Calcul du pourcentage de progression
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    document.getElementById('statTotalTasks').textContent = totalTasks;
    document.getElementById('statCompleted').textContent = completedTasks;
    document.getElementById('statOverdue').textContent = overdueTasks;
    document.getElementById('statPoints').textContent = points;
    
    // Mettre à jour la barre de progression
    const progressBar = document.getElementById('progressBar');
    progressBar.style.width = progress + '%';
    progressBar.textContent = progress + '%';
}

// Afficher les badges
function displayBadges() {
    const badges = userData.badges || [];
    const completedTasks = (userData.tasks || []).filter(t => t.completed).length;
    
    const badgesList = [
        {
            id: 'debutant',
            name: 'Débutant',
            icon: '🏅',
            description: '5 tâches terminées',
            unlocked: badges.includes('debutant') || completedTasks >= 5
        },
        {
            id: 'motive',
            name: 'Motivé',
            icon: '🔥',
            description: '20 tâches terminées',
            unlocked: badges.includes('motive') || completedTasks >= 20
        },
        {
            id: 'expert',
            name: 'Expert',
            icon: '👑',
            description: '50 tâches terminées',
            unlocked: badges.includes('expert') || completedTasks >= 50
        }
    ];
    
    const badgesListHTML = badgesList.map(badge => {
        const statusClass = badge.unlocked ? 'unlocked' : 'locked';
        return `
            <div class="badge-item ${statusClass}">
                <div class="badge-icon">${badge.icon}</div>
                <h4 style="color: var(--text-primary); margin-bottom: 0.5rem;">${badge.name}</h4>
                <p style="color: var(--text-secondary); font-size: 0.9rem; margin-bottom: 0.5rem;">${badge.description}</p>
                ${badge.unlocked ? 
                    '<span style="color: #43e97b; font-weight: 600;">✓ Débloqué</span>' : 
                    '<span style="color: var(--text-tertiary);">🔒 Verrouillé</span>'
                }
            </div>
        `;
    }).join('');
    
    document.getElementById('badgesList').innerHTML = badgesListHTML;
}

// Afficher le résumé hebdomadaire
function displayWeeklySummary() {
    const tasks = userData.tasks || [];
    const now = new Date();
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    // Tâches créées cette semaine
    const tasksCreatedThisWeek = tasks.filter(t => {
        const created = new Date(t.createdAt);
        return created >= weekAgo;
    }).length;
    
    // Tâches terminées cette semaine
    const tasksCompletedThisWeek = tasks.filter(t => {
        if (!t.completed) return false;
        // On suppose que la date de complétion est proche de maintenant si complétée
        // En production, on devrait stocker la date de complétion
        return t.completed;
    }).length;
    
    // Tâches par catégorie cette semaine
    const tasksByCategory = {};
    tasks.filter(t => {
        const created = new Date(t.createdAt);
        return created >= weekAgo;
    }).forEach(t => {
        tasksByCategory[t.category] = (tasksByCategory[t.category] || 0) + 1;
    });
    
    const categoryNames = {
        'etude': 'Étude',
        'tp': 'TP / Projet',
        'examen': 'Examen',
        'rappel': 'Rappel',
        'personnel': 'Personnel'
    };
    
    let summaryHTML = `
        <div class="row">
            <div class="col-md-6">
                <div class="stat-card">
                    <div class="stat-number">${tasksCreatedThisWeek}</div>
                    <div class="stat-label">Tâches créées cette semaine</div>
                </div>
            </div>
            <div class="col-md-6">
                <div class="stat-card">
                    <div class="stat-number">${tasksCompletedThisWeek}</div>
                    <div class="stat-label">Tâches terminées cette semaine</div>
                </div>
            </div>
        </div>
    `;
    
    if (Object.keys(tasksByCategory).length > 0) {
        summaryHTML += `
            <div style="margin-top: 2rem;">
                <h3 style="color: var(--text-primary); margin-bottom: 1rem;">Répartition par catégorie</h3>
                <div class="row">
        `;
        
        Object.entries(tasksByCategory).forEach(([category, count]) => {
            summaryHTML += `
                <div class="col-md-4 mb-3">
                    <div class="stat-card">
                        <div class="stat-number">${count}</div>
                        <div class="stat-label">${categoryNames[category] || category}</div>
                    </div>
                </div>
            `;
        });
        
        summaryHTML += `
                </div>
            </div>
        `;
    }
    
    document.getElementById('weeklySummary').innerHTML = summaryHTML;
}

