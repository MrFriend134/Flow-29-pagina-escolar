// UI Manager - Manejo de la interfaz de usuario
console.log('🎨 UI Manager cargado');

class UIManager {
    constructor() {
        this.currentSection = 'feed';
        this.init();
    }
    
    init() {
        console.log('🚀 Inicializando UI Manager...');
        this.setupMenuNavigation();
        this.setupPostForm();
        this.setupEventForm();
        this.setupAdminControls();
        this.loadInitialData();
    }
    
    setupMenuNavigation() {
        console.log('📋 Configurando navegación...');
        
        document.querySelectorAll('.menu-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                const section = e.target.dataset.section;
                console.log('🔄 Navegando a:', section);
                this.showSection(section);
            });
        });
    }
    
    showSection(sectionName) {
        console.log('📱 Mostrando sección:', sectionName);
        
        // Ocultar todas las secciones
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
        
        // Mostrar sección seleccionada
        const targetSection = document.getElementById(sectionName + 'Section');
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
            console.log('✅ Sección mostrada:', sectionName);
        } else {
            console.error('❌ Sección no encontrada:', sectionName);
        }
        
        // Actualizar menú
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeMenuItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeMenuItem) {
            activeMenuItem.classList.add('active');
        }
        
        this.currentSection = sectionName;
    }
    
    setupPostForm() {
        console.log('📝 Configurando formulario de posts...');
        
        const postBtn = document.getElementById('postBtn');
        const attachFileBtn = document.getElementById('attachFileBtn');
        const fileInput = document.getElementById('fileInput');
        
        if (postBtn) {
            postBtn.addEventListener('click', () => this.createPost());
        }
        
        if (attachFileBtn && fileInput) {
            attachFileBtn.addEventListener('click', () => fileInput.click());
            fileInput.addEventListener('change', (e) => this.handleFileSelection(e));
        }
    }
    
    createPost() {
        console.log('📨 Creando post...');
        
        const postContent = document.getElementById('postContent');
        const fileInput = document.getElementById('fileInput');
        
        const content = postContent?.value?.trim();
        const file = fileInput?.files[0];
        
        if (!content && !file) {
            this.showNotification('Por favor escribe algo o adjunta un archivo', 'error');
            return;
        }
        
        const post = {
            id: Date.now(),
            author: window.currentUser?.name || 'Usuario',
            content: content,
            date: new Date().toISOString(),
            attachment: null
        };
        
        if (file) {
            this.processFileAttachment(file, post);
        } else {
            this.savePost(post);
        }
    }
    
    processFileAttachment(file, post) {
        console.log('📎 Procesando archivo:', file.name);
        
        const reader = new FileReader();
        
        reader.onload = (e) => {
            if (file.type.startsWith('image/')) {
                post.attachment = {
                    type: 'image',
                    name: file.name,
                    data: e.target.result,
                    size: file.size
                };
            } else {
                post.attachment = {
                    type: 'file',
                    name: file.name,
                    data: e.target.result,
                    size: file.size,
                    mimeType: file.type
                };
            }
            
            this.savePost(post);
        };
        
        if (file.type.startsWith('image/')) {
            reader.readAsDataURL(file);
        } else {
            reader.readAsText(file);
        }
    }
    
    savePost(post) {
        console.log('💾 Guardando post...');
        
        let posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
        posts.unshift(post);
        localStorage.setItem('schoolflow_posts', JSON.stringify(posts));
        
        // Actualizar contador de posts en el perfil
        if (window.profileSystem) {
            window.profileSystem.updateUserPosts(post.author);
        }
        
        this.renderPosts();
        this.clearPostForm();
        this.showNotification('¡Post publicado exitosamente!', 'success');
    }
    
    renderPosts() {
        console.log('📋 Renderizando posts...');
        
        const container = document.getElementById('postsContainer');
        if (!container) return;
        
        const posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
        
        if (posts.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay posts aún. ¡Sé el primero en publicar!</p>';
            return;
        }
        
        container.innerHTML = '';
        posts.forEach(post => {
            const postElement = this.createPostElement(post);
            container.appendChild(postElement);
        });
        
        console.log('✅ Posts renderizados:', posts.length);
    }
    
    createPostElement(post) {
        const postDiv = document.createElement('div');
        postDiv.className = 'post';
        
        // Obtener información del perfil del autor
        const authorProfile = window.profileSystem?.profiles?.get(post.author);
        const authorDisplayName = authorProfile?.displayName || post.author;
        const authorNameColor = authorProfile?.nameColor || '#1e3a8a';
        const authorAvatar = authorProfile?.avatar || `https://picsum.photos/seed/${post.author}/40/40.jpg`;
        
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
                            <span>(${this.formatFileSize(post.attachment.size)})</span>
                        </a>
                    </div>
                `;
            }
        }
        
        postDiv.innerHTML = `
            <div class="post-header">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="${authorAvatar}" alt="${authorDisplayName}" style="width: 32px; height: 32px; border-radius: 50%; object-fit: cover;">
                    <div>
                        <span class="post-author" style="color: ${authorNameColor}; font-weight: 600;">${authorDisplayName}</span>
                        <div class="post-date">${formattedDate}</div>
                    </div>
                </div>
            </div>
            ${post.content ? `<div class="post-content">${post.content}</div>` : ''}
            ${attachmentHTML}
        `;
        
        return postDiv;
    }
    
    clearPostForm() {
        const postContent = document.getElementById('postContent');
        const fileInput = document.getElementById('fileInput');
        const filePreview = document.getElementById('filePreview');
        
        if (postContent) postContent.value = '';
        if (fileInput) fileInput.value = '';
        if (filePreview) {
            filePreview.style.display = 'none';
            filePreview.innerHTML = '';
        }
    }
    
    setupEventForm() {
        console.log('📅 Configurando formulario de eventos...');
        
        const eventForm = document.getElementById('eventForm');
        if (eventForm) {
            eventForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.createEvent();
            });
        }
    }
    
    createEvent() {
        console.log('📆 Creando evento...');
        
        const title = document.getElementById('eventTitle')?.value?.trim();
        const date = document.getElementById('eventDate')?.value;
        const description = document.getElementById('eventDescription')?.value?.trim();
        
        if (!title || !date || !description) {
            this.showNotification('Por favor completa todos los campos del evento', 'error');
            return;
        }
        
        const event = {
            id: Date.now(),
            title: title,
            date: date,
            description: description,
            createdBy: window.currentUser?.name || 'Usuario'
        };
        
        let events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
        events.push(event);
        localStorage.setItem('schoolflow_events', JSON.stringify(events));
        
        this.renderEvents();
        this.renderMiniCalendar();
        document.getElementById('eventForm')?.reset();
        this.showNotification('¡Evento agregado exitosamente!', 'success');
    }
    
    renderEvents() {
        console.log('📋 Renderizando eventos...');
        
        const container = document.getElementById('calendarEvents');
        if (!container) return;
        
        const events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
        
        if (events.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay eventos programados aún.</p>';
            return;
        }
        
        container.innerHTML = '';
        const sortedEvents = [...events].sort((a, b) => new Date(a.date) - new Date(b.date));
        
        sortedEvents.forEach(event => {
            const eventElement = this.createEventElement(event);
            container.appendChild(eventElement);
        });
        
        console.log('✅ Eventos renderizados:', events.length);
    }
    
    createEventElement(event) {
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
            ${window.currentUser?.role === 'admin' ? `<div style="margin-top: 10px; font-size: 0.875rem; color: var(--text-light);">Creado por: ${event.createdBy}</div>` : ''}
        `;
        
        return eventDiv;
    }
    
    renderMiniCalendar() {
        console.log('📅 Renderizando mini calendario...');
        
        const container = document.getElementById('miniCalendar');
        if (!container) return;
        
        const events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
        
        if (events.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-light); font-size: 0.875rem;">No hay eventos próximos</p>';
            return;
        }
        
        container.innerHTML = '';
        const sortedEvents = [...events]
            .sort((a, b) => new Date(a.date) - new Date(b.date))
            .slice(0, 5);
        
        sortedEvents.forEach(event => {
            const miniEventElement = this.createMiniEventElement(event);
            container.appendChild(miniEventElement);
        });
    }
    
    createMiniEventElement(event) {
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
    
    setupAdminControls() {
        console.log('⚙️ Configurando controles de admin...');
        
        const clearPostsBtn = document.getElementById('clearPostsBtn');
        const clearEventsBtn = document.getElementById('clearEventsBtn');
        
        if (clearPostsBtn) {
            clearPostsBtn.addEventListener('click', () => {
                if (confirm('¿Estás seguro de que quieres eliminar todos los posts?')) {
                    localStorage.removeItem('schoolflow_posts');
                    this.renderPosts();
                    this.showNotification('Todos los posts han sido eliminados', 'success');
                }
            });
        }
        
        if (clearEventsBtn) {
            clearEventsBtn.addEventListener('click', () => {
                if (confirm('¿Estás seguro de que quieres eliminar todos los eventos?')) {
                    localStorage.removeItem('schoolflow_events');
                    this.renderEvents();
                    this.renderMiniCalendar();
                    this.showNotification('Todos los eventos han sido eliminados', 'success');
                }
            });
        }
        
        this.updateAdminStats();
    }
    
    updateAdminStats() {
        const posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
        const events = JSON.parse(localStorage.getItem('schoolflow_events') || '[]');
        
        const totalPosts = document.getElementById('totalPosts');
        const totalEvents = document.getElementById('totalEvents');
        
        if (totalPosts) totalPosts.textContent = posts.length;
        if (totalEvents) totalEvents.textContent = events.length;
        
        // Actualizar estadísticas extendidas si admin extended está disponible
        if (window.adminExtended) {
            window.adminExtended.updateStats();
        }
    }
    
    loadInitialData() {
        console.log('📂 Cargando datos iniciales...');
        this.renderPosts();
        this.renderEvents();
        this.renderMiniCalendar();
    }
    
    handleFileSelection(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        const filePreview = document.getElementById('filePreview');
        
        reader.onload = (e) => {
            let previewHTML = '';
            
            if (file.type.startsWith('image/')) {
                previewHTML = `<img src="${e.target.result}" alt="Preview" style="max-width: 100%; border-radius: 8px;">`;
            } else {
                previewHTML = `
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <span>📄</span>
                        <span>${file.name}</span>
                        <span style="color: var(--text-light); font-size: 0.875rem;">(${this.formatFileSize(file.size)})</span>
                    </div>
                `;
            }
            
            if (filePreview) {
                filePreview.innerHTML = previewHTML;
                filePreview.style.display = 'block';
            }
        };
        
        if (file.type.startsWith('image/')) {
            reader.readAsDataURL(file);
        } else {
            reader.readAsText(file);
        }
    }
    
    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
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
}

// Inicializar UI Manager
let uiManager;
document.addEventListener('DOMContentLoaded', function() {
    // Esperar un poco a que el auth system esté listo
    setTimeout(() => {
        uiManager = new UIManager();
        window.uiManager = uiManager;
        console.log('✅ UI Manager listo');
    }, 500);
});
