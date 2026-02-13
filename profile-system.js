// Profile System - Sistema completo de perfiles y seguidores
console.log('👤 Profile System cargado');

class ProfileSystem {
    constructor() {
        this.profiles = new Map();
        this.currentUserProfile = null;
        this.init();
    }
    
    init() {
        console.log('🚀 Inicializando Profile System...');
        this.loadProfiles();
        this.setupEventListeners();
        this.updateCurrentUserProfile();
        this.renderUsersList();
    }
    
    loadProfiles() {
        try {
            const savedProfiles = localStorage.getItem('schoolflow_profiles');
            if (savedProfiles) {
                const profilesData = JSON.parse(savedProfiles);
                this.profiles = new Map(profilesData);
            }
            console.log('📂 Perfiles cargados:', this.profiles.size);
        } catch (error) {
            console.error('❌ Error cargando perfiles:', error);
            this.profiles = new Map();
        }
    }
    
    saveProfiles() {
        try {
            const profilesData = Array.from(this.profiles.entries());
            localStorage.setItem('schoolflow_profiles', JSON.stringify(profilesData));
            console.log('💾 Perfiles guardados');
        } catch (error) {
            console.error('❌ Error guardando perfiles:', error);
        }
    }
    
    setupEventListeners() {
        // Botón de ajustes de perfil
        const profileSettingsBtn = document.getElementById('profileSettingsBtn');
        if (profileSettingsBtn) {
            profileSettingsBtn.addEventListener('click', () => {
                this.showSection('profile');
            });
        }
        
        // Botón de logout
        const logoutBtn = document.getElementById('logoutBtn');
        if (logoutBtn) {
            logoutBtn.addEventListener('click', () => this.logout());
        }
        
        // Cambiar avatar
        const changeAvatarBtn = document.getElementById('changeAvatarBtn');
        const avatarInput = document.getElementById('avatarInput');
        
        if (changeAvatarBtn && avatarInput) {
            changeAvatarBtn.addEventListener('click', () => avatarInput.click());
            avatarInput.addEventListener('change', (e) => this.handleAvatarChange(e));
        }
        
        // Formulario de ajustes de perfil
        const profileSettingsForm = document.getElementById('profileSettingsForm');
        if (profileSettingsForm) {
            profileSettingsForm.addEventListener('submit', (e) => {
                e.preventDefault();
                this.saveProfileSettings();
            });
        }
        
        // Búsqueda de usuarios
        const userSearchInput = document.getElementById('userSearchInput');
        if (userSearchInput) {
            userSearchInput.addEventListener('input', (e) => {
                this.searchUsers(e.target.value);
            });
        }
        
        console.log('✅ Event listeners configurados');
    }
    
    createProfile(username, isAdmin = false) {
        if (!this.profiles.has(username)) {
            const profile = {
                username: username,
                displayName: username,
                nickname: `@${username.toLowerCase()}`,
                description: 'Sin descripción...',
                avatar: `https://picsum.photos/seed/${username}/120/120.jpg`,
                nameColor: isAdmin ? '#f59e0b' : '#1e3a8a',
                role: isAdmin ? 'admin' : 'student',
                followers: new Set(),
                following: new Set(),
                posts: 0,
                createdAt: new Date().toISOString(),
                lastActive: new Date().toISOString()
            };
            
            this.profiles.set(username, profile);
            this.saveProfiles();
            console.log('✅ Perfil creado para:', username);
            return profile;
        }
        
        return this.profiles.get(username);
    }
    
    updateCurrentUserProfile() {
        if (!window.currentUser) return;
        
        const username = window.currentUser.name;
        const isAdmin = window.currentUser.role === 'admin';
        
        // Crear o obtener perfil
        this.currentUserProfile = this.createProfile(username, isAdmin);
        
        // Actualizar última actividad
        this.currentUserProfile.lastActive = new Date().toISOString();
        this.saveProfiles();
        
        // Actualizar UI
        this.updateHeaderProfile();
        this.updateProfileSection();
        this.updateProfileForm();
        
        console.log('👤 Perfil actualizado:', this.currentUserProfile);
    }
    
    updateHeaderProfile() {
        if (!this.currentUserProfile) return;
        
        const userProfileImage = document.getElementById('userProfileImage');
        const userName = document.getElementById('userName');
        const userNickname = document.getElementById('userNickname');
        const userRole = document.getElementById('userRole');
        
        if (userProfileImage) {
            userProfileImage.src = this.currentUserProfile.avatar;
        }
        
        if (userName) {
            userName.textContent = this.currentUserProfile.displayName;
            userName.style.color = this.currentUserProfile.nameColor;
        }
        
        if (userNickname) {
            userNickname.textContent = this.currentUserProfile.nickname;
        }
        
        if (userRole) {
            userRole.textContent = this.currentUserProfile.role === 'admin' ? 'Admin' : 'Alumno';
            userRole.className = this.currentUserProfile.role === 'admin' ? 'role-badge admin' : 'role-badge';
        }
    }
    
    updateProfileSection() {
        if (!this.currentUserProfile) return;
        
        const profileAvatar = document.getElementById('profileAvatar');
        const profileDisplayName = document.getElementById('profileDisplayName');
        const profileNickname = document.getElementById('profileNickname');
        const profileDescription = document.getElementById('profileDescription');
        const followersCount = document.getElementById('followersCount');
        const followingCount = document.getElementById('followingCount');
        const postsCount = document.getElementById('postsCount');
        
        if (profileAvatar) {
            profileAvatar.src = this.currentUserProfile.avatar;
        }
        
        if (profileDisplayName) {
            profileDisplayName.textContent = this.currentUserProfile.displayName;
            profileDisplayName.style.color = this.currentUserProfile.nameColor;
        }
        
        if (profileNickname) {
            profileNickname.textContent = this.currentUserProfile.nickname;
        }
        
        if (profileDescription) {
            profileDescription.textContent = this.currentUserProfile.description;
        }
        
        if (followersCount) {
            followersCount.textContent = this.currentUserProfile.followers.size;
        }
        
        if (followingCount) {
            followingCount.textContent = this.currentUserProfile.following.size;
        }
        
        if (postsCount) {
            postsCount.textContent = this.currentUserProfile.posts;
        }
    }
    
    updateProfileForm() {
        if (!this.currentUserProfile) return;
        
        const displayName = document.getElementById('displayName');
        const nickname = document.getElementById('nickname');
        const description = document.getElementById('description');
        const nameColor = document.getElementById('nameColor');
        const nameColorGroup = document.getElementById('nameColorGroup');
        const adminOnlyNote = document.getElementById('adminOnlyNote');
        
        if (displayName) {
            displayName.value = this.currentUserProfile.displayName;
        }
        
        if (nickname) {
            nickname.value = this.currentUserProfile.nickname;
        }
        
        if (description) {
            description.value = this.currentUserProfile.description;
        }
        
        if (nameColor) {
            nameColor.value = this.currentUserProfile.nameColor;
        }
        
        // Mostrar/ocultar opciones de admin
        const isAdmin = window.currentUser?.role === 'admin';
        if (nameColorGroup && adminOnlyNote) {
            if (isAdmin) {
                nameColorGroup.style.display = 'block';
                adminOnlyNote.style.display = 'none';
            } else {
                nameColorGroup.style.display = 'none';
                adminOnlyNote.style.display = 'block';
            }
        }
    }
    
    handleAvatarChange(event) {
        const file = event.target.files[0];
        if (!file) return;
        
        if (!file.type.startsWith('image/')) {
            this.showNotification('Por favor selecciona una imagen válida', 'error');
            return;
        }
        
        const reader = new FileReader();
        reader.onload = (e) => {
            const avatarData = e.target.result;
            
            // Actualizar avatar en el perfil
            this.currentUserProfile.avatar = avatarData;
            this.saveProfiles();
            
            // Actualizar UI
            this.updateHeaderProfile();
            this.updateProfileSection();
            
            this.showNotification('Foto de perfil actualizada exitosamente', 'success');
        };
        
        reader.readAsDataURL(file);
    }
    
    saveProfileSettings() {
        if (!this.currentUserProfile) return;
        
        const displayName = document.getElementById('displayName')?.value?.trim();
        const nickname = document.getElementById('nickname')?.value?.trim();
        const description = document.getElementById('description')?.value?.trim();
        const nameColor = document.getElementById('nameColor')?.value;
        
        if (!displayName || !nickname) {
            this.showNotification('Por favor completa los campos requeridos', 'error');
            return;
        }
        
        // Validar formato del nickname
        if (!nickname.startsWith('@')) {
            this.showNotification('El apodo debe comenzar con @', 'error');
            return;
        }
        
        // Actualizar perfil
        this.currentUserProfile.displayName = displayName;
        this.currentUserProfile.nickname = nickname;
        this.currentUserProfile.description = description || 'Sin descripción...';
        
        // Solo admins pueden cambiar el color del nombre
        if (window.currentUser?.role === 'admin') {
            this.currentUserProfile.nameColor = nameColor;
        }
        
        this.saveProfiles();
        this.updateHeaderProfile();
        this.updateProfileSection();
        this.renderUsersList();
        
        this.showNotification('Perfil actualizado exitosamente', 'success');
    }
    
    renderUsersList() {
        const usersList = document.getElementById('usersList');
        if (!usersList) return;
        
        const users = Array.from(this.profiles.values())
            .filter(profile => profile.username !== this.currentUserProfile?.username)
            .sort((a, b) => new Date(b.lastActive) - new Date(a.lastActive));
        
        if (users.length === 0) {
            usersList.innerHTML = '<p style="text-align: center; color: var(--text-light);">No hay otros usuarios registrados</p>';
            return;
        }
        
        usersList.innerHTML = users.map(profile => this.createUserCard(profile)).join('');
    }
    
    createUserCard(profile) {
        const isFollowing = this.currentUserProfile?.following.has(profile.username);
        const posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
        const userPosts = posts.filter(post => post.author === profile.username).length;
        
        return `
            <div class="user-card">
                <img src="${profile.avatar}" alt="${profile.displayName}" class="user-card-avatar">
                <div class="user-card-info">
                    <div class="user-card-name" style="color: ${profile.nameColor};">${profile.displayName}</div>
                    <div class="user-card-nickname">${profile.nickname}</div>
                    <div class="user-card-description">${profile.description}</div>
                    <div class="user-card-stats">
                        <span>${profile.followers.size} seguidores</span>
                        <span>${profile.following.size} seguidos</span>
                        <span>${userPosts} posts</span>
                    </div>
                </div>
                <div class="user-card-actions">
                    <button class="follow-btn ${isFollowing ? 'following' : ''}" 
                            onclick="profileSystem.toggleFollow('${profile.username}')">
                        ${isFollowing ? 'Siguiendo' : 'Seguir'}
                    </button>
                    <button class="view-profile-btn" onclick="profileSystem.viewProfile('${profile.username}')">
                        Ver Perfil
                    </button>
                </div>
            </div>
        `;
    }
    
    toggleFollow(username) {
        if (!this.currentUserProfile) return;
        
        const targetProfile = this.profiles.get(username);
        if (!targetProfile) return;
        
        if (this.currentUserProfile.following.has(username)) {
            // Dejar de seguir
            this.currentUserProfile.following.delete(username);
            targetProfile.followers.delete(this.currentUserProfile.username);
            this.showNotification(`Has dejado de seguir a ${targetProfile.displayName}`, 'info');
        } else {
            // Seguir
            this.currentUserProfile.following.add(username);
            targetProfile.followers.add(this.currentUserProfile.username);
            this.showNotification(`Ahora sigues a ${targetProfile.displayName}`, 'success');
        }
        
        this.saveProfiles();
        this.updateProfileSection();
        this.renderUsersList();
    }
    
    viewProfile(username) {
        const profile = this.profiles.get(username);
        if (!profile) return;
        
        // Mostrar información del perfil
        alert(`
            Perfil de ${profile.displayName}
            ${profile.nickname}
            
            ${profile.description}
            
            Seguidores: ${profile.followers.size}
            Seguidos: ${profile.following.size}
            
            Última actividad: ${new Date(profile.lastActive).toLocaleString()}
        `);
    }
    
    searchUsers(query) {
        const usersList = document.getElementById('usersList');
        if (!usersList) return;
        
        if (!query.trim()) {
            this.renderUsersList();
            return;
        }
        
        const filteredUsers = Array.from(this.profiles.values())
            .filter(profile => {
                const searchLower = query.toLowerCase();
                return profile.displayName.toLowerCase().includes(searchLower) ||
                       profile.nickname.toLowerCase().includes(searchLower) ||
                       profile.username.toLowerCase().includes(searchLower);
            })
            .filter(profile => profile.username !== this.currentUserProfile?.username);
        
        if (filteredUsers.length === 0) {
            usersList.innerHTML = '<p style="text-align: center; color: var(--text-light);">No se encontraron usuarios</p>';
            return;
        }
        
        usersList.innerHTML = filteredUsers.map(profile => this.createUserCard(profile)).join('');
    }
    
    showSection(sectionName) {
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
        }
        
        // Actualizar menú
        document.querySelectorAll('.menu-item').forEach(item => {
            item.classList.remove('active');
        });
        
        const activeMenuItem = document.querySelector(`[data-section="${sectionName}"]`);
        if (activeMenuItem) {
            activeMenuItem.classList.add('active');
        }
        
        // Actualizar datos específicos de la sección
        if (sectionName === 'profile') {
            this.updateProfileSection();
            this.updateProfileForm();
        } else if (sectionName === 'users') {
            this.renderUsersList();
        }
    }
    
    logout() {
        if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
            sessionStorage.removeItem('currentUser');
            window.currentUser = null;
            this.currentUserProfile = null;
            location.reload();
        }
    }
    
    showNotification(message, type = 'info') {
        console.log('📢 Notificación Profile:', message, type);
        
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
    
    // Método para actualizar el contador de posts del usuario
    updateUserPosts(username) {
        const profile = this.profiles.get(username);
        if (profile) {
            const posts = JSON.parse(localStorage.getItem('schoolflow_posts') || '[]');
            profile.posts = posts.filter(post => post.author === username).length;
            this.saveProfiles();
            
            if (username === this.currentUserProfile?.username) {
                this.updateProfileSection();
            }
        }
    }
}

// Inicializar Profile System
let profileSystem;
document.addEventListener('DOMContentLoaded', function() {
    // Esperar un poco a que otros sistemas estén listos
    setTimeout(() => {
        profileSystem = new ProfileSystem();
        window.profileSystem = profileSystem;
        console.log('✅ Profile System listo');
    }, 700);
});
