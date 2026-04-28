/**
 * 通用通知系统
 * 提供美观的通知提示功能
 */

// 菜单展开/折叠功能
function toggleMenuGroup(element) {
    const menuGroup = element.parentElement;
    const menuItems = menuGroup.querySelector('.menu-group-items');
    const isExpanded = element.classList.contains('expanded');
    
    if (isExpanded) {
        element.classList.remove('expanded');
        menuItems.classList.remove('expanded');
    } else {
        element.classList.add('expanded');
        menuItems.classList.add('expanded');
    }
}

// 页面加载后自动滚动到当前激活的菜单项
function scrollToActiveMenuItem() {
    const activeItem = document.querySelector('.menu-item.active');
    if (activeItem) {
        const sidebar = document.querySelector('.sidebar');
        const sidebarRect = sidebar.getBoundingClientRect();
        const activeRect = activeItem.getBoundingClientRect();
        
        // 计算需要滚动的位置，让激活项在可视区域中间
        const targetScroll = activeItem.offsetTop - sidebarRect.height / 2 + activeItem.offsetHeight / 2;
        sidebar.scrollTo({
            top: Math.max(0, targetScroll),
            behavior: 'auto'
        });
        
        // 给父级一级菜单标题添加高亮
        const menuGroup = activeItem.closest('.menu-group');
        if (menuGroup) {
            const groupTitle = menuGroup.querySelector('.menu-group-title');
            if (groupTitle) {
                groupTitle.classList.add('active');
            }
        }
    }
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', function() {
    NotificationSystem.initContainer();
    scrollToActiveMenuItem();
});

const NotificationSystem = {
    show(title, message, type = 'success', duration = 3000) {
        const container = document.getElementById('notificationContainer');
        if (!container) {
            this.initContainer();
            return;
        }

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;

        const iconSvg = {
            success: '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z" fill="white"/></svg>',
            error: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2v-4h2v4z" fill="white"/></svg>',
            warning: '<svg viewBox="0 0 24 24"><path d="M1 21h22L12 2 1 21zm1 15h-2v2h2v-2zm0-4h-2v4h2v-4zm0-4h-2v4h2v-4z" fill="white"/></svg>',
            info: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z" fill="white"/></svg>'
        };

        notification.innerHTML = `
            <div class="notification-icon">${iconSvg[type] || iconSvg.success}</div>
            <div class="notification-content">
                <div class="notification-title">${title}</div>
                <div class="notification-message">${message}</div>
            </div>
            <button class="notification-close" onclick="this.parentElement.remove()">&times;</button>
            <div class="notification-progress"></div>
        `;

        container.appendChild(notification);

        // 自动消失
        setTimeout(() => {
            notification.classList.add('hiding');
            setTimeout(() => notification.remove(), 300);
        }, duration);
    },

    success(title, message, duration) {
        this.show(title, message, 'success', duration);
    },

    error(title, message, duration) {
        this.show(title, message, 'error', duration);
    },

    warning(title, message, duration) {
        this.show(title, message, 'warning', duration);
    },

    info(title, message, duration) {
        this.show(title, message, 'info', duration);
    },

    initContainer() {
        if (!document.getElementById('notificationContainer')) {
            const container = document.createElement('div');
            container.className = 'notification-container';
            container.id = 'notificationContainer';
            document.body.appendChild(container);
        }
    }
};

// 页面加载时初始化通知容器
document.addEventListener('DOMContentLoaded', function() {
    NotificationSystem.initContainer();
});
