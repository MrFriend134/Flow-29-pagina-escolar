// Script de depuración y mejora
console.log('🔧 Debug script cargado');

// Verificar elementos del DOM
function checkElements() {
    const elements = {
        loginScreen: document.getElementById('loginScreen'),
        dashboardScreen: document.getElementById('dashboardScreen'),
        loginForm: document.getElementById('loginForm')
    };
    
    console.log('🔍 Verificando elementos:');
    Object.keys(elements).forEach(key => {
        console.log(`${key}: ${elements[key] ? '✅' : '❌'}`);
    });
    
    return elements;
}

// Forzar transición al dashboard
function forceShowDashboard() {
    console.log('🚀 Forzando dashboard...');
    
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
    
    console.log('✅ Dashboard forzado');
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log('📱 DOM cargado');
    checkElements();
    
    // Sobreescribir la función showDashboard original
    window.showDashboard = function() {
        console.log('🎯 showDashboard llamado');
        forceShowDashboard();
        
        // Actualizar información del usuario
        const userName = document.getElementById('userName');
        const userRole = document.getElementById('userRole');
        
        if (window.currentUser && userName) {
            userName.textContent = window.currentUser.name;
        }
        
        if (window.currentUser && userRole) {
            userRole.textContent = window.currentUser.role === 'admin' ? 'Admin' : 'Alumno';
            userRole.className = window.currentUser.role === 'admin' ? 'role-badge admin' : 'role-badge';
        }
        
        console.log('👤 Usuario actualizado:', window.currentUser);
    };
    
    // Añadir botón de emergencia
    const emergencyBtn = document.createElement('button');
    emergencyBtn.textContent = 'FORZAR DASHBOARD';
    emergencyBtn.style.cssText = `
        position: fixed;
        top: 10px;
        right: 10px;
        background: red;
        color: white;
        border: none;
        padding: 10px;
        cursor: pointer;
        z-index: 9999;
        font-weight: bold;
    `;
    emergencyBtn.onclick = forceShowDashboard;
    document.body.appendChild(emergencyBtn);
    
    console.log('🆘 Botón de emergencia agregado');
});

// Verificar cada segundo si estamos en login
setInterval(() => {
    const loginScreen = document.getElementById('loginScreen');
    const dashboardScreen = document.getElementById('dashboardScreen');
    
    if (loginScreen && loginScreen.style.display !== 'none' && window.currentUser) {
        console.log('⚠️ Usuario logueado pero aún en login, forzando dashboard...');
        forceShowDashboard();
    }
}, 1000);
