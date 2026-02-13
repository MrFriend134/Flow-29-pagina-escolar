// Admin Extended - Funcionalidades avanzadas del panel de administración
console.log('🔧 Admin Extended cargado');

class AdminExtended {
    constructor() {
        this.bannedUsers = [];
        this.userStats = {
            totalUsers: 0,
            totalVisits: 0,
            activeUsers: new Set()
        };
        this.init();
    }
    
    init() {
        console.log('🚀 Inicializando Admin Extended...');
        this.loadData();
        this.setupEventListeners();
        this.updateStats();
        this.trackVisit();
        this.setupAdminEventForm();
        this.setupUserManagement();
    }
    
    loadData() {
        try {
            // Cargar usuarios baneados
            const savedBanned = localStorage.getItem('schoolflow_banned_users');
            if (savedBanned) {
                this.bannedUsers = JSON.parse(savedBanned);
            }
            
            // Cargar estadísticas
            const savedStats = localStorage.getItem('schoolflow_user_stats');
            if (savedStats) {
                this.userStats = JSON.parse(savedStats);
                // Convertir activeUsers de vuelta a Set
                this.userStats.activeUsers = new Set(this.userStats.activeUsers);
            }
            
            console.log('📂 Datos cargados:', { bannedUsers: this.bannedUsers.length, stats: this.userStats });
        } catch (error) {
            console.error('❌ Error cargando datos:', error);
            this.bannedUsers = [];
            this.userStats = {
                totalUsers: 0,
                totalVisits: 0,
                activeUsers: new Set()
            };
        }
    }
    
    saveData() {
        try {
            localStorage.setItem('schoolflow_banned_users', JSON.stringify(this.bannedUsers));
            
            // Convertir activeUsers a array para guardar
            const statsToSave = {
                ...this.userStats,
                activeUsers: Array.from(this.userStats.activeUsers)
            };
            localStorage.setItem('schoolflow_user_stats', JSON.stringify(statsToSave));
            
            console.log('💾 Datos guardados');
        } catch (error) {
            console.error('❌ Error guardando datos:', error);
        }
    }
    
    setupEventListeners() {
        // Botón de banear usuario
        const banUserBtn = document.getElementById('banUserBtn');
        if (banUserBtn) {
            banUserBtn.addEventListener('click', () => this.banUser());
        }
        
        // Botón de reiniciar estadísticas
        const resetStatsBtn = document.getElementById('resetStatsBtn');
        if (resetStatsBtn) {
            resetStatsBtn.addEventListener('click', () => this.resetStats());
        }
        
        console.log('✅ Event listeners configurados');
    }
    
    setupAdminEventForm() {
        // Configurar formulario de eventos del admin panel
        const adminEventFormMain = document.getElementById('adminEventFormMain');
        if (adminEventFormMain) {
            adminEventFormMain.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createEventFromAdmin();
            });
        }
        
        console.log('✅ Formulario de eventos del admin configurado');
    }
    
    setupUserManagement() {
        this.updateBannedUsersList();
        console.log('✅ Gestión de usuarios configurada');
    }
    
    createEventFromAdmin() {
        console.log('📅 Creando evento desde admin panel...');
        
        const title = document.getElementById('adminEventTitle')?.value?.trim();
        const date = document.getElementById('adminEventDate')?.value;
        const description = document.getElementById('adminEventDescription')?.value?.trim();
        
        if (!title || !date || !description) {
            this.showNotification('Por favor completa todos los campos del evento', 'error');
            return;
        }
        
        const event = {
            id: Date.now(),
            title: title,
            date: date,
            description: description,
            createdBy: window.currentUser?.name || 'Administrador',
            createdAt: new Date().toISOString()
        };
        
        let events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
        events.push(event);
        localStorage.setItem('schoolflow_events', JSON.stringify(events));
        
        // Limpiar formulario
        document.getElementById('adminEventFormMain').reset();
        
        // Actualizar UI
        if (window.uiManager) {
            window.uiManager.renderEvents();
            window.uiManager.renderMiniCalendar();
            window.uiManager.updateAdminStats();
        }
        
        this.showNotification('¡Evento creado exitosamente desde el panel de administración!', 'success');
    }
    
    banUser() {
        console.log('🚫 Baneando usuario...');
        
        const banUserName = document.getElementById('banUserName')?.value?.trim();
        
        if (!banUserName) {
            this.showNotification('Por favor ingresa el nombre del usuario a banear', 'error');
            return;
        }
        
        // Verificar si el usuario ya está baneado
        if (this.bannedUsers.some(user => user.name.toLowerCase() === banUserName.toLowerCase())) {
            this.showNotification('Este usuario ya está baneado', 'warning');
            return;
        }
        
        // No permitir banear al admin
        if (banUserName.toLowerCase() === 'arturo' || banUserName.toLowerCase() === window.currentUser?.name?.toLowerCase()) {
            this.showNotification('No puedes banear a este usuario', 'error');
            return;
        }
        
        // Agregar usuario a la lista de baneados
        const bannedUser = {
            name: banUserName,
            bannedBy: window.currentUser?.name || 'Administrador',
            bannedAt: new Date().toISOString(),
            reason: 'Baneado por administrador'
        };
        
        this.bannedUsers.push(bannedUser);
        this.saveData();
        
        // Limpiar campo
        document.getElementById('banUserName').value = '';
        
        // Actualizar UI
        this.updateBannedUsersList();
        
        this.showNotification(`Usuario "${banUserName}" ha sido baneado exitosamente`, 'success');
    }
    
    unbanUser(userName) {
        console.log('✅ Desbaneando usuario:', userName);
        
        this.bannedUsers = this.bannedUsers.filter(user => user.name !== userName);
        this.saveData();
        this.updateBannedUsersList();
        
        this.showNotification(`Usuario "${userName}" ha sido desbaneado`, 'success');
    }
    
    updateBannedUsersList() {
        const bannedUsersList = document.getElementById('bannedUsersList');
        if (!bannedUsersList) return;
        
        if (this.bannedUsers.length === 0) {
            bannedUsersList.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay usuarios baneados</p>';
            return;
        }
        
        bannedUsersList.innerHTML = this.bannedUsers.map(user => `
            <div class="banned-user-item">
                <div>
                    <div class="banned-user-name">${user.name}</div>
                    <div class="banned-user-date">
                        Baneado el ${new Date(user.bannedAt).toLocaleDateString()} por ${user.bannedBy}
                    </div>
                </div>
                <button class="unban-btn" onclick="adminExtended.unbanUser('${user.name}')">
                    Desbanear
                </button>
            </div>
        `).join('');
    }
    
    trackVisit() {
        // Incrementar contador de visitas
        this.userStats.totalVisits++;
        
        // Registrar usuario activo si está logueado
        if (window.currentUser) {
            this.userStats.activeUsers.add(window.currentUser.name);
            
            // Incrementar contador de usuarios únicos si es nuevo
            const userVisits = JSON.parse(localStorage.getItem('schoolflow_user_visits') || '{}');
            if (!userVisits[window.currentUser.name]) {
                this.userStats.totalUsers++;
                userVisits[window.currentUser.name] = true;
                localStorage.setItem('schoolflow_user_visits', JSON.stringify(userVisits));
            }
        }
        
        this.saveData();
        this.updateStats();
    }
    
    updateStats() {
        // Actualizar contadores en el UI
        const totalUsersElement = document.getElementById('totalUsers');
        const totalVisitsElement = document.getElementById('totalVisits');
        
        if (totalUsersElement) {
            totalUsersElement.textContent = this.userStats.activeUsers.size;
        }
        
        if (totalVisitsElement) {
            totalVisitsElement.textContent = this.userStats.totalVisits;
        }
        
        console.log('📊 Estadísticas actualizadas:', this.userStats);
    }
    
    resetStats() {
        console.log('🔄 Reiniciando estadísticas...');
        
        if (confirm('¿Estás seguro de que quieres reiniciar todas las estadísticas? Esta acción no se puede deshacer.')) {
            this.userStats = {
                totalUsers: 0,
                totalVisits: 0,
                activeUsers: new Set()
            };
            
            // Limpiar visitas de usuarios
            localStorage.removeItem('schoolflow_user_visits');
            
            this.saveData();
            this.updateStats();
            
            this.showNotification('Estadísticas reiniciadas exitosamente', 'success');
        }
    }
    
    checkUserBanned(username) {
        if (!username) return false;
        
        return this.bannedUsers.some(user => 
            user.name.toLowerCase() === username.toLowerCase()
        );
    }
    
    showNotification(message, type = 'info') {
        console.log('📢 Notificación Admin:', message, type);
        
        const notification = document.createElement('div');
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            color: white;
            font-weight: 500;
            z-index: 10000;
            max-width: 350px;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            animation: slideIn 0.3s ease-out;
        `;
        
        const colors = {
            success: '#10b981',
            error: '#ef4444',
            info: '#3b82f6',
            warning: '#f59e0b'
        };
        
        notification.style.backgroundColor = colors[type] || colors.info;
        notification.textContent = message;
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 3000);
    }
}

// Función global para verificar si un usuario está baneado
function isUserBanned(username) {
    if (window.adminExtended) {
        return window.adminExtended.checkUserBanned(username);
    }
    return false;
}

// Inicializar Admin Extended
let adminExtended;
document.addEventListener('DOMContentLoaded', function() {
    // Esperar un poco a que otros sistemas estén listos
    setTimeout(() => {
        adminExtended = new AdminExtended();
        window.adminExtended = adminExtended;
        console.log('✅ Admin Extended listo');
    }, 600);
});
