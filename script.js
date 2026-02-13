// Estado global de la aplicación
let currentUser = null;
let posts = [];
let events = [];

// Constantes
const ADMIN_CODE = 'arturodeveloperelmejorxd';
const STORAGE_KEYS = {
    POSTS: 'schoolflow_posts',
    EVENTS: 'schoolflow_events'
};

// Elementos del DOM
const elements = {
    loginScreen: document.getElementById('loginScreen'),
    dashboardScreen: document.getElementById('dashboardScreen'),
    loginForm: document.getElementById('loginForm'),
    userName: document.getElementById('userName'),
    userRole: document.getElementById('userRole'),
    adminPanelItem: document.getElementById('adminPanelItem'),
    adminSection: document.getElementById('adminSection'),
    adminEventForm: document.getElementById('adminEventForm'),
    postContent: document.getElementById('postContent'),
    fileInput: document.getElementById('fileInput'),
    attachFileBtn: document.getElementById('attachFileBtn'),
    postBtn: document.getElementById('postBtn'),
    filePreview: document.getElementById('filePreview'),
    postsContainer: document.getElementById('postsContainer'),
    calendarEvents: document.getElementById('calendarEvents'),
    miniCalendar: document.getElementById('miniCalendar'),
    eventForm: document.getElementById('eventForm'),
    totalPosts: document.getElementById('totalPosts'),
    totalEvents: document.getElementById('totalEvents'),
    clearPostsBtn: document.getElementById('clearPostsBtn'),
    clearEventsBtn: document.getElementById('clearEventsBtn')
};

// Inicialización
document.addEventListener('DOMContentLoaded', function() {
    loadDataFromStorage();
    initializeEventListeners();
});

// Cargar datos desde localStorage
function loadDataFromStorage() {
    try {
        const savedPosts = localStorage.getItem(STORAGE_KEYS.POSTS);
        const savedEvents = localStorage.getItem(STORAGE_KEYS.EVENTS);
        
        if (savedPosts) {
            posts = JSON.parse(savedPosts);
        }
        
        if (savedEvents) {
            events = JSON.parse(savedEvents);
        }
    } catch (error) {
        console.error('Error loading data from storage:', error);
        posts = [];
        events = [];
    }
}

// Guardar datos en localStorage
function saveDataToStorage() {
    try {
        localStorage.setItem(STORAGE_KEYS.POSTS, JSON.stringify(posts));
        localStorage.setItem(STORAGE_KEYS.EVENTS, JSON.stringify(events));
    } catch (error) {
        console.error('Error saving data to storage:', error);
    }
}

// Inicializar event listeners
function initializeEventListeners() {
    // Login
    elements.loginForm.addEventListener('submit', handleLogin);
    
    // Menu navigation
    document.querySelectorAll('.menu-item').forEach(item => {
        item.addEventListener('click', handleMenuNavigation);
    });
    
    // Post functionality
    elements.attachFileBtn.addEventListener('click', () => elements.fileInput.click());
    elements.fileInput.addEventListener('change', handleFileSelection);
    elements.postBtn.addEventListener('click', createPost);
    
    // Calendar functionality
    elements.eventForm.addEventListener('submit', handleEventSubmit);
    
    // Admin functionality
    elements.clearPostsBtn.addEventListener('click', clearAllPosts);
    elements.clearEventsBtn.addEventListener('click', clearAllEvents);
}

// Manejar login
function handleLogin(e) {
    e.preventDefault();
    
    const formData = new FormData(elements.loginForm);
    const username = formData.get('username').trim();
    const password = formData.get('password').trim();
    const adminCode = formData.get('adminCode').trim();
    
    if (!username || !password) {
        showNotification('Por favor completa todos los campos requeridos', 'error');
        return;
    }
    
    // Determinar rol del usuario
    const isAdmin = adminCode === ADMIN_CODE;
    
    currentUser = {
        name: username,
        role: isAdmin ? 'admin' : 'student'
    };
    
    // Actualizar UI
    updateUserInterface();
    
    // Mostrar dashboard
    showDashboard();
    
    showNotification(`¡Bienvenido${isAdmin ? ' Administrador' : ''}, ${username}!`, 'success');
}

// Actualizar interfaz de usuario
function updateUserInterface() {
    elements.userName.textContent = currentUser.name;
    elements.userRole.textContent = currentUser.role === 'admin' ? 'Admin' : 'Alumno';
    elements.userRole.className = currentUser.role === 'admin' ? 'role-badge admin' : 'role-badge';
    
    // Mostrar/ocultar elementos de admin
    if (currentUser.role === 'admin') {
        elements.adminPanelItem.style.display = 'block';
        elements.adminSection.style.display = 'block';
        elements.adminEventForm.style.display = 'block';
    } else {
        elements.adminPanelItem.style.display = 'none';
        elements.adminSection.style.display = 'none';
        elements.adminEventForm.style.display = 'none';
    }
}

// Mostrar dashboard
function showDashboard() {
    elements.loginScreen.classList.remove('active');
    elements.dashboardScreen.classList.add('active');
    
    // Pequeño retraso para asegurar que el DOM esté listo
    setTimeout(() => {
        // Cargar datos
        renderPosts();
        renderEvents();
        renderMiniCalendar();
        updateAdminStats();
    }, 100);
}

// Manejar navegación del menú
function handleMenuNavigation(e) {
    e.preventDefault();
    
    // Remover clase active de todos los items y secciones
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    document.querySelectorAll('.content-section').forEach(section => {
        section.classList.remove('active');
    });
    
    // Agregar clase active al item clickeado
    e.target.classList.add('active');
    
    // Mostrar la sección correspondiente
    const sectionId = e.target.dataset.section + 'Section';
    const section = document.getElementById(sectionId);
    if (section) {
        section.classList.add('active');
    }
}

// Manejar selección de archivo
function handleFileSelection(e) {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        let previewHTML = '';
        
        if (file.type.startsWith('image/')) {
            previewHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; border-radius: 8px;">`;
        } else {
            previewHTML = `
                <div style="display: flex; align-items: center; gap: 10px;">
                    <span>📄</span>
                    <span>${file.name}</span>
                    <span style="color: var(--text-light); font-size: 0.875rem;">(${formatFileSize(file.size)})</span>
                </div>
            `;
        }
        
        elements.filePreview.innerHTML = previewHTML;
        elements.filePreview.style.display = 'block';
    };
    
    if (file.type.startsWith('image/')) {
        reader.readAsDataURL(file);
    } else {
        reader.readAsText(file);
    }
}

// Crear post
function createPost() {
    const content = elements.postContent.value.trim();
    const fileInput = elements.fileInput.files[0];
    
    if (!content && !fileInput) {
        showNotification('Por favor escribe algo o adjunta un archivo', 'error');
        return;
    }
    
    const post = {
        id: Date.now(),
        author: currentUser.name,
        content: content,
        date: new Date().toISOString(),
        attachment: null
    };
    
    // Procesar archivo adjunto
    if (fileInput) {
        const reader = new FileReader();
        
        reader.onload = function(e) {
            if (fileInput.type.startsWith('image/')) {
                post.attachment = {
                    type: 'image',
                    name: fileInput.name,
                    data: e.target.result,
                    size: fileInput.size
                };
            } else {
                post.attachment = {
                    type: 'file',
                    name: fileInput.name,
                    data: e.target.result,
                    size: fileInput.size,
                    mimeType: fileInput.type
                };
            }
            
            savePost(post);
        };
        
        if (fileInput.type.startsWith('image/')) {
            reader.readAsDataURL(fileInput);
        } else {
            reader.readAsText(fileInput);
        }
    } else {
        savePost(post);
    }
}

// Guardar post
function savePost(post) {
    posts.unshift(post);
    saveDataToStorage();
    renderPosts();
    updateAdminStats();
    
    // Limpiar formulario
    elements.postContent.value = '';
    elements.fileInput.value = '';
    elements.filePreview.style.display = 'none';
    elements.filePreview.innerHTML = '';
    
    showNotification('¡Post publicado exitosamente!', 'success');
}

// Renderizar posts
function renderPosts() {
    if (!elements.postsContainer) return;
    
    elements.postsContainer.innerHTML = '';
    
    if (posts.length === 0) {
        elements.postsContainer.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay posts aún. ¡Sé el primero en publicar!</p>';
        return;
    }
    
    posts.forEach(post => {
        const postElement = createPostElement(post);
        elements.postsContainer.appendChild(postElement);
    });
}

// Crear elemento de post
function createPostElement(post) {
    const postDiv = document.createElement('div');
    postDiv.className = 'post';
    
    const date = new Date(post.date);
    const formattedDate = date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
    
    let attachmentHTML = '';
    if (post.attachment) {
        if (post.attachment.type === 'image') {
            attachmentHTML = `
                <div class="post-attachment">
                    <img src="${post.attachment.data}" alt="${post.attachment.name}">
                </div>
            `;
        } else {
            const blob = new Blob([post.attachment.data], { type: post.attachment.mimeType || 'text/plain' });
            const url = URL.createObjectURL(blob);
            
            attachmentHTML = `
                <div class="post-attachment">
                    <a href="${url}" download="${post.attachment.name}" class="file-download">
                        <span>📄</span>
                        <span>${post.attachment.name}</span>
                        <span>(${formatFileSize(post.attachment.size)})</span>
                    </a>
                </div>
            `;
        }
    }
    
    postDiv.innerHTML = `
        <div class="post-header">
            <span class="post-author">${post.author}</span>
            <span class="post-date">${formattedDate}</span>
        </div>
        ${post.content ? `<div class="post-content">${post.content}</div>` : ''}
        ${attachmentHTML}
    `;
    
    return postDiv;
}

// Manejar submit de evento
function handleEventSubmit(e) {
    e.preventDefault();
    
    const title = document.getElementById('eventTitle').value.trim();
    const date = document.getElementById('eventDate').value;
    const description = document.getElementById('eventDescription').value.trim();
    
    if (!title || !date || !description) {
        showNotification('Por favor completa todos los campos del evento', 'error');
        return;
    }
    
    const event = {
        id: Date.now(),
        title: title,
        date: date,
        description: description,
        createdBy: currentUser.name
    };
    
    events.push(event);
    saveDataToStorage();
    renderEvents();
    renderMiniCalendar();
    updateAdminStats();
    
    // Limpiar formulario
    elements.eventForm.reset();
    
    showNotification('¡Evento agregado exitosamente!', 'success');
}

// Renderizar eventos
function renderEvents() {
    if (!elements.calendarEvents) return;
    
    elements.calendarEvents.innerHTML = '';
    
    if (events.length === 0) {
        elements.calendarEvents.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay eventos programados aún.</p>';
        return;
    }
    
    // Ordenar eventos por fecha
    const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
    
    sortedEvents.forEach(event => {
        const eventElement = createEventElement(event);
        elements.calendarEvents.appendChild(eventElement);
    });
}

// Crear elemento de evento
function createEventElement(event) {
    const eventDiv = document.createElement('div');
    eventDiv.className = 'event-card';
    
    const date = new Date(event.date);
    const formattedDate = date.toLocaleDateString('es-ES', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    eventDiv.innerHTML = `
        <div class="event-date">${formattedDate}</div>
        <div class="event-title">${event.title}</div>
        <div class="event-description">${event.description}</div>
        ${currentUser.role === 'admin' ? `<div style="margin-top: 10px; font-size: 0.875rem; color: var(--text-light);">Creado por: ${event.createdBy}</div>` : ''}
    `;
    
    return eventDiv;
}

// Renderizar mini calendario
function renderMiniCalendar() {
    if (!elements.miniCalendar) return;
    
    elements.miniCalendar.innerHTML = '';
    
    if (events.length === 0) {
        elements.miniCalendar.innerHTML = '<p style="text-align: center; color: var(--text-light); font-size: 0.875rem;">No hay eventos próximos</p>';
        return;
    }
    
    // Ordenar eventos y mostrar próximos 5
    const sortedEvents = [...events]
        .sort((a, b) => new Date(a.date) - new Date(b.date))
        .slice(0, 5);
    
    sortedEvents.forEach(event => {
        const miniEventElement = createMiniEventElement(event);
        elements.miniCalendar.appendChild(miniEventElement);
    });
}

// Crear elemento de mini evento
function createMiniEventElement(event) {
    const eventDiv = document.createElement('div');
    eventDiv.className = 'mini-event';
    
    const date = new Date(event.date);
    const formattedDate = date.toLocaleDateString('es-ES', {
        day: '2-digit',
        month: '2-digit'
    });
    
    eventDiv.innerHTML = `
        <div class="mini-event-title">${event.title}</div>
        <div class="mini-event-date">${formattedDate}</div>
    `;
    
    return eventDiv;
}

// Actualizar estadísticas de admin
function updateAdminStats() {
    if (elements.totalPosts) {
        elements.totalPosts.textContent = posts.length;
    }
    
    if (elements.totalEvents) {
        elements.totalEvents.textContent = events.length;
    }
}

// Limpiar todos los posts
function clearAllPosts() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los posts? Esta acción no se puede deshacer.')) {
        posts = [];
        saveDataToStorage();
        renderPosts();
        updateAdminStats();
        showNotification('Todos los posts han sido eliminados', 'success');
    }
}

// Limpiar todos los eventos
function clearAllEvents() {
    if (confirm('¿Estás seguro de que quieres eliminar todos los eventos? Esta acción no se puede deshacer.')) {
        events = [];
        saveDataToStorage();
        renderEvents();
        renderMiniCalendar();
        updateAdminStats();
        showNotification('Todos los eventos han sido eliminados', 'success');
    }
}

// Formatear tamaño de archivo
function formatFileSize(bytes) {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// Mostrar notificación
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 1000;
        max-width: 300px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Colores según tipo
    const colors = {
        success: '#10b981',
        error: '#ef4444',
        info: '#3b82f6',
        warning: '#f59e0b'
    };
    
    notification.style.backgroundColor = colors[type] || colors.info;
    notification.textContent = message;
    
    // Agregar animación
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
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(notification);
    
    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease-out';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}
