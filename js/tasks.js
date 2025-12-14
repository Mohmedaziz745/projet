// Gestion des tâches StudyMate+

// Vérifier l'authentification
if (!requireAuth()) {
    // La redirection est gérée par requireAuth()
}

let currentUser = getCurrentUser();
let tasks = [];
let filteredTasks = [];

// Initialisation
document.addEventListener('DOMContentLoaded', function() {
    loadTasks();
    setupEventListeners();
    displayStats();
});

// Variables pour les graphiques
let categoryChart = null;
let evolutionChart = null;
let priorityChart = null;

// Afficher les statistiques améliorées avec graphiques
function displayStats() {
    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.completed).length;
    const pendingTasks = totalTasks - completedTasks;
    const overdueTasks = tasks.filter(t => {
        return t.deadline && !t.completed && new Date(t.deadline) < new Date();
    }).length;
    
    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;
    
    // Vue d'ensemble
    const overviewStats = document.getElementById('overviewStats');
    if (overviewStats) {
        overviewStats.innerHTML = `
            <div class="stat-mini-card">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">📋</div>
                <div class="stat-mini-value">${totalTasks}</div>
                <div class="stat-mini-label">Total</div>
            </div>
            <div class="stat-mini-card">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">✅</div>
                <div class="stat-mini-value" style="color: #43e97b;">${completedTasks}</div>
                <div class="stat-mini-label">Terminées</div>
            </div>
            <div class="stat-mini-card">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⏳</div>
                <div class="stat-mini-value" style="color: #ffce54;">${pendingTasks}</div>
                <div class="stat-mini-label">En cours</div>
            </div>
            <div class="stat-mini-card">
                <div style="font-size: 1.5rem; margin-bottom: 0.5rem;">⚠️</div>
                <div class="stat-mini-value" style="color: ${overdueTasks > 0 ? '#ff6b6b' : 'var(--accent-blue)'};">${overdueTasks}</div>
                <div class="stat-mini-label">En retard</div>
            </div>
        `;
    }
    
    // Mettre à jour le progress ring
    updateProgressRing(completionRate, completedTasks, totalTasks);
    
    // Graphique de répartition par catégorie (Donut)
    updateCategoryChart();
    
    // Graphique d'évolution sur 7 jours (Line)
    updateEvolutionChart();
    
    // Graphique de répartition par priorité
    updatePriorityChart();
}

// Mettre à jour le progress ring
function updateProgressRing(percentage, completed, total) {
    const progressRing = document.getElementById('progressRing');
    const percentageEl = document.getElementById('completionPercentage');
    const completedEl = document.getElementById('completedCount');
    const totalEl = document.getElementById('totalCount');
    
    if (progressRing) {
        const radius = 65;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (percentage / 100) * circumference;
        
        progressRing.style.strokeDasharray = `${circumference} ${circumference}`;
        progressRing.style.strokeDashoffset = offset;
    }
    
    if (percentageEl) percentageEl.textContent = percentage + '%';
    if (completedEl) completedEl.textContent = completed;
    if (totalEl) totalEl.textContent = total;
}

// Graphique de répartition par catégorie (Donut)
function updateCategoryChart() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js n\'est pas chargé');
        return;
    }
    const ctx = document.getElementById('categoryChart');
    if (!ctx) return;
    
    const categoryCounts = {
        'etude': 0,
        'tp': 0,
        'examen': 0,
        'rappel': 0,
        'personnel': 0
    };
    
    tasks.forEach(task => {
        if (categoryCounts.hasOwnProperty(task.category)) {
            categoryCounts[task.category]++;
        }
    });
    
    const categoryNames = {
        'etude': 'Étude',
        'tp': 'TP / Projet',
        'examen': 'Examen',
        'rappel': 'Rappel',
        'personnel': 'Personnel'
    };
    
    const colors = {
        'etude': '#667eea',
        'tp': '#f5576c',
        'examen': '#4facfe',
        'rappel': '#43e97b',
        'personnel': '#fa709a'
    };
    
    const labels = [];
    const data = [];
    const backgroundColors = [];
    
    Object.keys(categoryCounts).forEach(cat => {
        if (categoryCounts[cat] > 0) {
            labels.push(categoryNames[cat]);
            data.push(categoryCounts[cat]);
            backgroundColors.push(colors[cat]);
        }
    });
    
    if (categoryChart) {
        categoryChart.destroy();
    }
    
    categoryChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: labels,
            datasets: [{
                data: data,
                backgroundColor: backgroundColors,
                borderWidth: 0,
                hoverOffset: 10
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 },
                    callbacks: {
                        label: function(context) {
                            const total = context.dataset.data.reduce((a, b) => a + b, 0);
                            const percentage = ((context.parsed / total) * 100).toFixed(1);
                            return `${context.label}: ${context.parsed} (${percentage}%)`;
                        }
                    }
                }
            }
        }
    });
    
    // Légende personnalisée
    const legend = document.getElementById('categoryLegend');
    if (legend) {
        legend.innerHTML = labels.map((label, index) => {
            return `
                <div class="legend-item">
                    <div class="legend-color" style="background: ${backgroundColors[index]};"></div>
                    <span>${label} (${data[index]})</span>
                </div>
            `;
        }).join('');
    }
}

// Graphique d'évolution sur 7 jours (Line)
function updateEvolutionChart() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js n\'est pas chargé');
        return;
    }
    const ctx = document.getElementById('evolutionChart');
    if (!ctx) return;
    
    const days = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const today = new Date();
    const last7Days = [];
    
    // Générer les 7 derniers jours
    for (let i = 6; i >= 0; i--) {
        const date = new Date(today);
        date.setDate(date.getDate() - i);
        last7Days.push(date);
    }
    
    const createdData = [];
    const completedData = [];
    
    last7Days.forEach(date => {
        const dateStr = date.toISOString().split('T')[0];
        
        // Tâches créées ce jour
        const created = tasks.filter(t => {
            if (!t.createdAt) return false;
            const createdDate = new Date(t.createdAt).toISOString().split('T')[0];
            return createdDate === dateStr;
        }).length;
        
        // Tâches complétées ce jour (approximation basée sur la date de création)
        // En production, on devrait stocker la date de complétion
        const completed = tasks.filter(t => {
            if (!t.completed || !t.createdAt) return false;
            const createdDate = new Date(t.createdAt);
            // Considérer comme complétée si créée avant ou le jour même
            return createdDate <= date;
        }).length;
        
        createdData.push(created);
        completedData.push(completed);
    });
    
    if (evolutionChart) {
        evolutionChart.destroy();
    }
    
    evolutionChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: [
                {
                    label: 'Tâches créées',
                    data: createdData,
                    borderColor: '#76a9fa',
                    backgroundColor: 'rgba(118, 169, 250, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#76a9fa',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                },
                {
                    label: 'Tâches terminées',
                    data: completedData,
                    borderColor: '#43e97b',
                    backgroundColor: 'rgba(67, 233, 123, 0.1)',
                    tension: 0.4,
                    fill: true,
                    pointRadius: 5,
                    pointHoverRadius: 7,
                    pointBackgroundColor: '#43e97b',
                    pointBorderColor: '#fff',
                    pointBorderWidth: 2
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: true,
                    position: 'top',
                    labels: {
                        color: 'rgba(255, 255, 255, 0.8)',
                        padding: 15,
                        font: { size: 12 }
                    }
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)',
                        stepSize: 1
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                }
            }
        }
    });
}

// Graphique de répartition par priorité
function updatePriorityChart() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js n\'est pas chargé');
        return;
    }
    const ctx = document.getElementById('priorityChart');
    if (!ctx) return;
    
    const priorityCounts = {
        'haute': 0,
        'moyenne': 0,
        'basse': 0
    };
    
    tasks.forEach(task => {
        if (priorityCounts.hasOwnProperty(task.priority)) {
            priorityCounts[task.priority]++;
        }
    });
    
    const priorityNames = {
        'haute': 'Haute',
        'moyenne': 'Moyenne',
        'basse': 'Basse'
    };
    
    const priorityColors = {
        'haute': '#ff6b6b',
        'moyenne': '#ffce54',
        'basse': '#81ecec'
    };
    
    const labels = Object.keys(priorityCounts).map(p => priorityNames[p]);
    const data = Object.values(priorityCounts);
    const colors = Object.keys(priorityCounts).map(p => priorityColors[p]);
    
    if (priorityChart) {
        priorityChart.destroy();
    }
    
    priorityChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: labels,
            datasets: [{
                label: 'Nombre de tâches',
                data: data,
                backgroundColor: colors,
                borderRadius: 8,
                borderSkipped: false
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    padding: 12,
                    titleFont: { size: 14 },
                    bodyFont: { size: 13 }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)',
                        stepSize: 1
                    },
                    grid: {
                        color: 'rgba(255, 255, 255, 0.1)'
                    }
                },
                x: {
                    ticks: {
                        color: 'rgba(255, 255, 255, 0.6)'
                    },
                    grid: {
                        display: false
                    }
                }
            }
        }
    });
}


// Charger les tâches de l'utilisateur
function loadTasks() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === currentUser.email);
    
    if (user && user.tasks) {
        tasks = user.tasks;
    } else {
        tasks = [];
    }
    
    filteredTasks = [...tasks];
    renderTasks();
    displayStats();
}

// Sauvegarder les tâches
function saveTasks() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    
    if (userIndex !== -1) {
        users[userIndex].tasks = tasks;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Configurer les écouteurs d'événements
function setupEventListeners() {
    // Formulaire de tâche
    document.getElementById('taskForm').addEventListener('submit', function(e) {
        e.preventDefault();
        saveTask();
    });
    
    // Recherche
    document.getElementById('searchInput').addEventListener('input', filterTasks);
    
    // Filtres
    document.getElementById('filterCategory').addEventListener('change', filterTasks);
    document.getElementById('filterStatus').addEventListener('change', filterTasks);
}

// Sauvegarder une tâche (création ou modification)
function saveTask() {
    const taskId = document.getElementById('taskId').value;
    const title = document.getElementById('taskTitle').value.trim();
    const category = document.getElementById('taskCategory').value;
    const priority = document.getElementById('taskPriority').value;
    const deadline = document.getElementById('taskDeadline').value;
    const description = document.getElementById('taskDescription').value.trim();
    
    if (!title || !category || !priority) {
        if (typeof showError === 'function') {
            showError('Veuillez remplir tous les champs obligatoires');
        } else {
            alert('Veuillez remplir tous les champs obligatoires');
        }
        return;
    }
    
    if (taskId) {
        // Modification
        const taskIndex = tasks.findIndex(t => t.id === taskId);
        if (taskIndex !== -1) {
            tasks[taskIndex] = {
                ...tasks[taskIndex],
                title,
                category,
                priority,
                deadline: deadline || null,
                description
            };
        }
    } else {
        // Création
        const newTask = {
            id: Date.now().toString(),
            title,
            category,
            priority,
            deadline: deadline || null,
            description,
            completed: false,
            createdAt: new Date().toISOString()
        };
        tasks.push(newTask);
    }
    
    saveTasks();
    loadTasks();
    resetForm();
    
    // Notification de succès
    if (typeof showSuccess === 'function') {
        if (taskId) {
            showSuccess('Tâche modifiée avec succès !');
        } else {
            showSuccess('Tâche créée avec succès !');
        }
    }
    
    // Basculer vers l'onglet de visualisation après création
    if (!taskId && typeof switchTab === 'function') {
        setTimeout(() => {
            switchTab('view');
        }, 500);
    }
}

// Réinitialiser le formulaire
function resetForm() {
    document.getElementById('taskForm').reset();
    document.getElementById('taskId').value = '';
    document.getElementById('formTitle').textContent = 'Ajouter une nouvelle tâche';
    document.getElementById('cancelBtn').style.display = 'none';
}

// Annuler l'édition
function cancelEdit() {
    resetForm();
}

// Modifier une tâche
function editTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    document.getElementById('taskId').value = task.id;
    document.getElementById('taskTitle').value = task.title;
    document.getElementById('taskCategory').value = task.category;
    document.getElementById('taskPriority').value = task.priority;
    document.getElementById('taskDeadline').value = task.deadline || '';
    document.getElementById('taskDescription').value = task.description || '';
    document.getElementById('formTitle').textContent = 'Modifier la tâche';
    document.getElementById('cancelBtn').style.display = 'inline-block';
    
    // Basculer vers l'onglet de création
    if (typeof switchTab === 'function') {
        switchTab('create');
    }
    
    // Scroll vers le formulaire
    setTimeout(() => {
        document.getElementById('taskForm').scrollIntoView({ behavior: 'smooth' });
    }, 100);
    
    if (typeof showInfo === 'function') {
        showInfo('Tâche chargée pour modification');
    }
}

// Supprimer une tâche (ouvre le modal)
function deleteTask(taskId) {
    if (typeof openDeleteModal === 'function') {
        openDeleteModal(taskId);
    } else {
        // Fallback si le modal n'est pas encore chargé
        if (confirm('Êtes-vous sûr de vouloir supprimer cette tâche ?')) {
            const task = tasks.find(t => t.id === taskId);
            tasks = tasks.filter(t => t.id !== taskId);
            saveTasks();
            loadTasks();
            if (typeof showSuccess === 'function') {
                showSuccess(`Tâche "${task.title}" supprimée avec succès !`);
            }
        }
    }
}

// Basculer l'état d'une tâche (complétée/non complétée)
function toggleTask(taskId) {
    const task = tasks.find(t => t.id === taskId);
    if (!task) return;
    
    task.completed = !task.completed;
    
    // Ajouter des points si la tâche est complétée
    if (task.completed) {
        addPoints(10);
        if (typeof showSuccess === 'function') {
            showSuccess(`Tâche terminée ! +10 points 🎉`);
        }
    } else {
        // Retirer les points si on annule
        addPoints(-10);
        if (typeof showInfo === 'function') {
            showInfo('Tâche marquée comme non terminée. -10 points');
        }
    }
    
    saveTasks();
    loadTasks();
    updateBadges();
}

// Ajouter des points
function addPoints(points) {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    
    if (userIndex !== -1) {
        users[userIndex].points = (users[userIndex].points || 0) + points;
        if (users[userIndex].points < 0) users[userIndex].points = 0;
        localStorage.setItem('users', JSON.stringify(users));
    }
}

// Mettre à jour les badges
function updateBadges() {
    const users = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = users.findIndex(u => u.email === currentUser.email);
    
    if (userIndex === -1) return;
    
    const user = users[userIndex];
    const completedTasks = user.tasks.filter(t => t.completed).length;
    const badges = user.badges || [];
    
    // Badge Débutant (5 tâches)
    if (completedTasks >= 5 && !badges.includes('debutant')) {
        badges.push('debutant');
        if (typeof showSuccess === 'function') {
            showSuccess('🏅 Badge Débutant débloqué !', 5000);
        } else {
            alert('🏅 Badge Débutant débloqué !');
        }
    }
    
    // Badge Motivé (20 tâches)
    if (completedTasks >= 20 && !badges.includes('motive')) {
        badges.push('motive');
        if (typeof showSuccess === 'function') {
            showSuccess('🔥 Badge Motivé débloqué !', 5000);
        } else {
            alert('🔥 Badge Motivé débloqué !');
        }
    }
    
    // Badge Expert (50 tâches)
    if (completedTasks >= 50 && !badges.includes('expert')) {
        badges.push('expert');
        if (typeof showSuccess === 'function') {
            showSuccess('👑 Badge Expert débloqué !', 5000);
        } else {
            alert('👑 Badge Expert débloqué !');
        }
    }
    
    user.badges = badges;
    localStorage.setItem('users', JSON.stringify(users));
}

// Filtrer les tâches
function filterTasks() {
    const searchTerm = document.getElementById('searchInput').value.toLowerCase();
    const categoryFilter = document.getElementById('filterCategory').value;
    const statusFilter = document.getElementById('filterStatus').value;
    
    filteredTasks = tasks.filter(task => {
        // Recherche
        const matchesSearch = !searchTerm || 
            task.title.toLowerCase().includes(searchTerm) ||
            (task.description && task.description.toLowerCase().includes(searchTerm));
        
        // Filtre catégorie
        const matchesCategory = !categoryFilter || task.category === categoryFilter;
        
        // Filtre statut
        let matchesStatus = true;
        if (statusFilter === 'terminee') {
            matchesStatus = task.completed === true;
        } else if (statusFilter === 'en-cours') {
            matchesStatus = task.completed === false;
        }
        
        return matchesSearch && matchesCategory && matchesStatus;
    });
    
    renderTasks();
}

// Afficher les tâches
function renderTasks() {
    const tasksList = document.getElementById('tasksList');
    
    if (filteredTasks.length === 0) {
        tasksList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📝</div>
                <h3 style="color: var(--text-primary); margin-bottom: 1rem;">Aucune tâche trouvée</h3>
                <p style="color: var(--text-secondary);">Commencez par ajouter une nouvelle tâche ci-dessus</p>
            </div>
        `;
        return;
    }
    
    // Trier : tâches non complétées en premier, puis par date limite
    const sortedTasks = [...filteredTasks].sort((a, b) => {
        if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
        }
        if (a.deadline && b.deadline) {
            return new Date(a.deadline) - new Date(b.deadline);
        }
        if (a.deadline) return -1;
        if (b.deadline) return 1;
        return 0;
    });
    
    tasksList.innerHTML = sortedTasks.map(task => {
        const categoryNames = {
            'etude': 'Étude',
            'tp': 'TP / Projet',
            'examen': 'Examen',
            'rappel': 'Rappel',
            'personnel': 'Personnel'
        };
        
        const priorityNames = {
            'haute': 'Haute',
            'moyenne': 'Moyenne',
            'basse': 'Basse'
        };
        
        const isOverdue = task.deadline && !task.completed && new Date(task.deadline) < new Date();
        const deadlineClass = isOverdue ? 'style="color: #ff6b6b; font-weight: 600;"' : '';
        
        return `
            <div class="task-card ${task.completed ? 'completed' : ''}">
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 1rem;">
                    <div style="flex: 1;">
                        <h3 class="task-title" style="color: var(--text-primary); margin-bottom: 0.5rem;">${task.title}</h3>
                        <div style="margin-bottom: 0.5rem;">
                            <span class="task-category category-${task.category}">${categoryNames[task.category]}</span>
                            <span class="priority-badge priority-${task.priority}">${priorityNames[task.priority]}</span>
                        </div>
                    </div>
                    <div style="text-align: right;">
                        ${task.completed ? '<span style="color: #43e97b; font-weight: 600;">✓ Terminée</span>' : ''}
                        ${isOverdue ? '<span style="color: #ff6b6b; font-weight: 600;">⚠ En retard</span>' : ''}
                    </div>
                </div>
                ${task.description ? `<p style="color: var(--text-secondary); margin-bottom: 0.5rem;">${task.description}</p>` : ''}
                ${task.deadline ? `<p ${deadlineClass}><strong>Date limite:</strong> ${formatDate(task.deadline)}</p>` : ''}
                <div class="task-actions">
                    <button class="btn-task btn-complete" onclick="toggleTask('${task.id}')">
                        ${task.completed ? '↩️ Annuler' : '✅ Terminer'}
                    </button>
                    <button class="btn-task btn-edit" onclick="editTask('${task.id}')">✏️ Modifier</button>
                    <button class="btn-task btn-delete" onclick="deleteTask('${task.id}')">🗑️ Supprimer</button>
                </div>
            </div>
        `;
    }).join('');
}

// Formater la date
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('fr-FR', { 
        day: 'numeric', 
        month: 'long', 
        year: 'numeric' 
    });
}

