// Script de autenticación mejorado
console.log('🔐 Auth script cargado');

// Sistema de autenticación robusto
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.isAdmin = false;
        this.init();
    }
    
    init() {
        console.log('🚀 Inicializando AuthSystem...');
        this.setupLoginForm();
        this.checkExistingSession();
    }
    
    setupLoginForm() {
        const loginForm = document.getElementById('loginForm');
        if (!loginForm) {
            console.error('❌ Formulario de login no encontrado');
            return;
        }
        
        // Remover listeners existentes
        const newForm = loginForm.cloneNode(true);
        loginForm.parentNode.replaceChild(newForm, loginForm);
        
        // Agregar nuevo listener
        newForm.addEventListener('submit', (e) => {
            e.preventDefault();
            console.log('📝 Formulario enviado');
            this.handleLogin(newForm);
        });
        
        console.log('✅ Formulario configurado');
    }
    
    handleLogin(form) {
        console.log('🔑 Procesando login...');
        
        const formData = new FormData(form);
        const username = formData.get('username')?.trim();
        const password = formData.get('password')?.trim();
        const adminCode = formData.get('adminCode')?.trim();
        
        console.log('👤 Datos:', { username, hasPassword: !!password, hasAdminCode: !!adminCode });
        
        if (!username || !password) {
            this.showNotification('Por favor completa todos los campos requeridos', 'error');
            return;
        }
        
        // Verificar si el usuario está baneado
        if (window.adminExtended && window.adminExtended.checkUserBanned(username)) {
            this.showNotification('Este usuario ha sido baneado y no puede acceder al sistema', 'error');
            return;
        }
        
        // Determinar rol
        this.isAdmin = adminCode === 'arturodeveloperelmejorxd';
        
        this.currentUser = {
            name: username,
            role: this.isAdmin ? 'admin' : 'student',
            loginTime: new Date().toISOString()
        };
        
        console.log('✅ Login exitoso:', this.currentUser);
        
        // Guardar en sessionStorage
        sessionStorage.setItem('currentUser', JSON.stringify(this.currentUser));
        
        // Hacer disponible globalmente
        window.currentUser = this.currentUser;
        
        // Mostrar dashboard
        this.showDashboard();
    }
    
    showDashboard() {
        console.log('🎯 Mostrando dashboard...');
        
        // Ocultar login
        const loginScreen = document.getElementById('loginScreen');
        if (loginScreen) {
            loginScreen.style.display = 'none';
            loginScreen.classList.remove('active');
            console.log('📱 Login oculto');
        }
        
        // Mostrar dashboard
        const dashboardScreen = document.getElementById('dashboardScreen');
        if (dashboardScreen) {
            dashboardScreen.style.display = 'block';
            dashboardScreen.classList.add('active');
            console.log('📊 Dashboard mostrado');
        }
        
        // Actualizar UI
        this.updateUserInterface();
        
        // Mostrar notificación
        this.showNotification(`¡Bienvenido${this.isAdmin ? ' Administrador' : ''}, ${this.currentUser.name}!`, 'success');
        
        // Inicializar funcionalidades
        this.initializeDashboard();
    }
    
    updateUserInterface() {
        console.log('👤 Actualizando interfaz...');
        
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        const adminPanelItem = document.getElementById('adminPanelItem');
        const adminSection = document.getElementById('adminSection');
        const adminEventForm = document.getElementById('adminEventForm');
        
        if (userName) userName.textContent = this.currentUser.name;
        if (userRole) {
            userRole.textContent = this.isAdmin ? 'Admin' : 'Alumno';
            userRole.className = this.isAdmin ? 'role-badge admin' : 'role-badge';
        }
        
        // Mostrar/ocultar elementos de admin
        const adminElements = [adminPanelItem, adminSection, adminEventForm];
        adminElements.forEach(el => {
            if (el) {
                el.style.display = this.isAdmin ? 'block' : 'none';
            }
        });
        
        console.log('✅ Interfaz actualizada');
    }
    
    initializeDashboard() {
        console.log('🔧 Inicializando dashboard...');
        
        // Cargar scripts adicionales si es necesario
        setTimeout(() => {
            if (typeof renderPosts === 'function') {
                renderPosts();
            }
            if (typeof renderEvents === 'function') {
                renderEvents();
            }
            if (typeof renderMiniCalendar === 'function') {
                renderMiniCalendar();
            }
        }, 200);
        
        console.log('✅ Dashboard inicializado');
    }
    
    checkExistingSession() {
        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            try {
                this.currentUser = JSON.parse(savedUser);
                this.isAdmin = this.currentUser.role === 'admin';
                window.currentUser = this.currentUser;
                console.log('🔄 Sesión restaurada:', this.currentUser);
                this.showDashboard();
            } catch (error) {
                console.error('❌ Error restaurando sesión:', error);
                sessionStorage.removeItem('currentUser');
            }
        }
    }
    
    showNotification(message, type = 'info') {
        console.log('📢 Notificación:', message, type);
        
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
            max-width: 300px;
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
    
    logout() {
        console.log('🚪 Cerrando sesión...');
        sessionStorage.removeItem('currentUser');
        this.currentUser = null;
        this.isAdmin = false;
        window.currentUser = null;
        
        location.reload();
    }
}

// Inicializar sistema de autenticación
let authSystem;
document.addEventListener('DOMContentLoaded', function() {
    authSystem = new AuthSystem();
    window.authSystem = authSystem;
    
    console.log('✅ AuthSystem listo');
});
