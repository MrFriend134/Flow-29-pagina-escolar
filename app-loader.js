// App Loader - Orquestador principal
console.log('🚀 App Loader cargado');

class AppLoader {
    constructor() {
        this.scriptsLoaded = 0;
        this.totalScripts = 4;
        this.init();
    }
    
    init() {
        console.log('🎯 Inicializando aplicación...');
        this.checkEnvironment();
        this.setupGlobalStyles();
        this.createLoadingScreen();
        this.waitForScripts();
    }
    
    checkEnvironment() {
        console.log('🔍 Verificando entorno...');
        
        // Verificar elementos críticos
        const criticalElements = [
            'loginScreen',
            'dashboardScreen',
            'loginForm',
            'userName',
            'userRole'
        ];
        
        criticalElements.forEach(id => {
            const element = document.getElementById(id);
            if (!element) {
                console.error(`❌ Elemento crítico no encontrado: ${id}`);
            } else {
                console.log(`✅ Elemento encontrado: ${id}`);
            }
        });
    }
    
    setupGlobalStyles() {
        console.log('🎨 Configurando estilos globales...');
        
        const style = document.createElement('style');
        style.textContent = `
            @keyframes slideIn {
                from {
                    transform: translateX(100%);
                    opacity: 0;
                }
                to {
                    transform: translateX(0);
                    opacity: 1;
                }
            }
            
            @keyframes slideOut {
                from {
                    transform: translateX(0);
                    opacity: 1;
                }
                to {
                    transform: translateX(100%);
                    opacity: 0;
                }
            }
            
            @keyframes fadeIn {
                from {
                    opacity: 0;
                    transform: translateY(20px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
            
            .screen {
                transition: opacity 0.3s ease-in-out;
            }
            
            .content-section {
                animation: fadeIn 0.5s ease-out;
            }
            
            .post, .event-card, .mini-event {
                animation: fadeIn 0.5s ease-out;
            }
            
            .loading-overlay {
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(255, 255, 255, 0.95);
                display: flex;
                align-items: center;
                justify-content: center;
                z-index: 99999;
                flex-direction: column;
            }
            
            .loading-spinner {
                width: 50px;
                height: 50px;
                border: 4px solid #f3f3f3;
                border-top: 4px solid #1e3a8a;
                border-radius: 50%;
                animation: spin 1s linear infinite;
                margin-bottom: 20px;
            }
            
            @keyframes spin {
                0% { transform: rotate(0deg); }
                100% { transform: rotate(360deg); }
            }
        `;
        
        document.head.appendChild(style);
        console.log('✅ Estilos globales configurados');
    }
    
    createLoadingScreen() {
        const loadingOverlay = document.createElement('div');
        loadingOverlay.id = 'loadingOverlay';
        loadingOverlay.className = 'loading-overlay';
        loadingOverlay.innerHTML = `
            <div class="loading-spinner"></div>
            <h2 style="color: #1e3a8a; margin-bottom: 10px;">SchoolFlow 29</h2>
            <p style="color: #6b7280;">Cargando sistema...</p>
        `;
        
        document.body.appendChild(loadingOverlay);
        console.log('✅ Pantalla de carga creada');
    }
    
    waitForScripts() {
        console.log('⏳ Esperando carga de scripts...');
        
        const checkInterval = setInterval(() => {
            this.checkScriptsLoaded(checkInterval);
        }, 100);
        
        // Timeout después de 5 segundos
        setTimeout(() => {
            clearInterval(checkInterval);
            console.warn('⚠️ Timeout esperando scripts, forzando inicio...');
            this.forceStart();
        }, 5000);
    }
    
    checkScriptsLoaded(interval) {
        const scripts = {
            debug: typeof window.debugLoaded !== 'undefined',
            auth: typeof window.authSystem !== 'undefined',
            ui: typeof window.uiManager !== 'undefined',
            main: typeof window.currentUser !== 'undefined' || document.getElementById('loadingOverlay')
        };
        
        const loadedCount = Object.values(scripts).filter(Boolean).length;
        
        if (loadedCount >= 3) { // Al menos 3 scripts cargados
            clearInterval(interval);
            console.log('✅ Scripts cargados, iniciando aplicación...');
            this.startApp();
        }
    }
    
    forceStart() {
        console.log('🚀 Forzando inicio de aplicación...');
        
        // Forzar estado inicial
        const loginScreen = document.getElementById('loginScreen');
        const dashboardScreen = document.getElementById('dashboardScreen');
        
        if (loginScreen) {
            loginScreen.style.display = 'flex';
            loginScreen.classList.add('active');
        }
        
        if (dashboardScreen) {
            dashboardScreen.style.display = 'none';
            dashboardScreen.classList.remove('active');
        }
        
        this.startApp();
    }
    
    startApp() {
        console.log('🎉 Iniciando aplicación...');
        
        // Ocultar pantalla de carga
        const loadingOverlay = document.getElementById('loadingOverlay');
        if (loadingOverlay) {
            loadingOverlay.style.opacity = '0';
            setTimeout(() => {
                loadingOverlay.remove();
            }, 300);
        }
        
        // Verificar estado de autenticación
        this.checkAuthState();
        
        // Configurar manejadores de errores globales
        this.setupErrorHandling();
        
        // Inicializar componentes
        this.initializeComponents();
        
        console.log('✅ Aplicación iniciada correctamente');
    }
    
    checkAuthState() {
        const savedUser = sessionStorage.getItem('currentUser');
        if (savedUser) {
            try {
                const user = JSON.parse(savedUser);
                console.log('🔄 Usuario encontrado en sesión:', user);
                
                // Restaurar estado global
                window.currentUser = user;
                
                // Mostrar dashboard después de un pequeño retraso
                setTimeout(() => {
                    if (window.authSystem) {
                        window.authSystem.showDashboard();
                    } else {
                        this.forceShowDashboard(user);
                    }
                }, 100);
                
            } catch (error) {
                console.error('❌ Error restaurando sesión:', error);
                sessionStorage.removeItem('currentUser');
            }
        } else {
            console.log('👤 No hay sesión activa, mostrando login');
            this.showLoginScreen();
        }
    }
    
    showLoginScreen() {
        const loginScreen = document.getElementById('loginScreen');
        const dashboardScreen = document.getElementById('dashboardScreen');
        
        if (loginScreen) {
            loginScreen.style.display = 'flex';
            loginScreen.classList.add('active');
        }
        
        if (dashboardScreen) {
            dashboardScreen.style.display = 'none';
            dashboardScreen.classList.remove('active');
        }
    }
    
    forceShowDashboard(user) {
        console.log('🎯 Forzando dashboard para:', user);
        
        const loginScreen = document.getElementById('loginScreen');
        const dashboardScreen = document.getElementById('dashboardScreen');
        
        if (loginScreen) {
            loginScreen.style.display = 'none';
            loginScreen.classList.remove('active');
        }
        
        if (dashboardScreen) {
            dashboardScreen.style.display = 'block';
            dashboardScreen.classList.add('active');
        }
        
        // Actualizar información de usuario
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        
        if (userName && user) {
            userName.textContent = user.name;
        }
        
        if (userRole && user) {
            userRole.textContent = user.role === 'admin' ? 'Admin' : 'Alumno';
            userRole.className = user.role === 'admin' ? 'role-badge admin' : 'role-badge';
        }
        
        // Mostrar elementos de admin si corresponde
        if (user && user.role === 'admin') {
            const adminElements = [
                'adminPanelItem',
                'adminSection',
                'adminEventForm'
            ];
            
            adminElements.forEach(id => {
                const element = document.getElementById(id);
                if (element) {
                    element.style.display = 'block';
                }
            });
        }
    }
    
    setupErrorHandling() {
        window.addEventListener('error', (event) => {
            console.error('🚨 Error global:', event.error);
        });
        
        window.addEventListener('unhandledrejection', (event) => {
            console.error('🚨 Promesa rechazada:', event.reason);
        });
    }
    
    initializeComponents() {
        console.log('🔧 Inicializando componentes...');
        
        // Forzar inicialización de componentes si no están listos
        setTimeout(() => {
            if (!window.uiManager) {
                console.log('🔄 UI Manager no encontrado, creando instancia básica...');
                this.createBasicUI();
            }
            
            if (!window.authSystem) {
                console.log('🔄 Auth System no encontrado, creando instancia básica...');
                this.createBasicAuth();
            }
        }, 200);
    }
    
    createBasicUI() {
        // Funcionalidad básica de UI si el UI Manager no carga
        window.renderPosts = function() {
            const container = document.getElementById('postsContainer');
            if (!container) return;
            
            const posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
            
            if (posts.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay posts aún. ¡Sé el primero en publicar!</p>';
                return;
            }
            
            container.innerHTML = posts.map(post => `
                <div class="post">
                    <div class="post-header">
                        <span class="post-author">${post.author}</span>
                        <span class="post-date">${new Date(post.date).toLocaleString()}</span>
                    </div>
                    ${post.content ? `<div class="post-content">${post.content}</div>` : ''}
                </div>
            `).join('');
        };
        
        window.renderEvents = function() {
            const container = document.getElementById('calendarEvents');
            if (!container) return;
            
            const events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
            
            if (events.length === 0) {
                container.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay eventos programados aún.</p>';
                return;
            }
            
            container.innerHTML = events.map(event => `
                <div class="event-card">
                    <div class="event-date">${new Date(event.date).toLocaleDateString()}</div>
                    <div class="event-title">${event.title}</div>
                    <div class="event-description">${event.description}</div>
                </div>
            `).join('');
        };
        
        // Ejecutar renderizado inicial
        setTimeout(() => {
            window.renderPosts();
            window.renderEvents();
        }, 100);
    }
    
    createBasicAuth() {
        // Funcionalidad básica de autenticación si el Auth System no carga
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => {
                e.preventDefault();
                
                const formData = new FormData(loginForm);
                const username = formData.get('username')?.trim();
                const password = formData.get('password')?.trim();
                const adminCode = formData.get('adminCode')?.trim();
                
                if (!username || !password) {
                    alert('Por favor completa todos los campos requeridos');
                    return;
                }
                
                const isAdmin = adminCode === 'arturodeveloperelmejorxd';
                
                const user = {
                    name: username,
                    role: isAdmin ? 'admin' : 'student'
                };
                
                window.currentUser = user;
                sessionStorage.setItem('currentUser', JSON.stringify(user));
                
                // Mostrar dashboard
                this.forceShowDashboard(user);
                
                alert(`¡Bienvenido${isAdmin ? ' Administrador' : ''}, ${username}!`);
            });
        }
    }
}

// Marcar scripts como cargados
window.debugLoaded = true;
window.authLoaded = true;
window.uiLoaded = true;
window.mainLoaded = true;

// Iniciar App Loader
document.addEventListener('DOMContentLoaded', function() {
    console.log('🎯 DOM listo, iniciando App Loader...');
    window.appLoader = new AppLoader();
});
