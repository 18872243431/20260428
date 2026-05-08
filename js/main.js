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

// 模拟数据
const assetData = [];
const assetNames = ['工业生产数据', '通信用户数据', '客户信息数据库', '生产业务数据', '研发文档数据', '用户行为数据', '设备监控数据', '财务数据', '通信日志数据', '员工信息数据', '销售统计数据', '采购数据', '库存数据', '物流数据', '质量检验数据'];
const assetEnterprises = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某科技公司', '某互联网公司', '某金融企业', '某数据中心', '某网络公司', '某软件企业'];
const assetTypes = ['工业数据', '通信数据', '用户数据', '业务数据', '财务数据', '研发数据', '日志数据', '管理数据'];
const assetRegions = ['广东', '北京', '上海', '浙江', '江苏', '山东', '福建', '湖北', '四川', '陕西'];
const assetStatuses = ['正常', '风险', '已销毁'];

for (let i = 1; i <= 152; i++) {
    const id = 'AST' + String(i).padStart(3, '0');
    const name = assetNames[Math.floor(Math.random() * assetNames.length)] + (i <= 20 ? '' : i);
    const enterprise = assetEnterprises[Math.floor(Math.random() * assetEnterprises.length)];
    const type = assetTypes[Math.floor(Math.random() * assetTypes.length)];
    const region = assetRegions[Math.floor(Math.random() * assetRegions.length)];
    const status = assetStatuses[Math.floor(Math.random() * assetStatuses.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const updateTime = `2024-03-${day} ${hour}:${minute}:00`;
    
    assetData.push({ id, name, enterprise, type, region, status, updateTime });
}
window.assetData = assetData;

let currentPage = 1;
const pageSize = 10;
let filteredData = [...assetData];

// 通知系统
const NotificationSystem = {
    show(title, message, type = 'success', duration = 3000) {
        const container = document.getElementById('notificationContainer');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification ${type}`;

        const iconSvg = {
            success: '<svg viewBox="0 0 24 24"><path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/></svg>',
            error: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2v-4h2v4z"/></svg>',
            warning: '<svg viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm1 14h-2v2h2v-2zm0-4h-2v4h2v-4zm0-4h-2v4h2v-4z"/></svg>',
            info: '<svg viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>'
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
    }
};

// 初始化通知容器
function initNotificationContainer() {
    if (!document.getElementById('notificationContainer')) {
        const container = document.createElement('div');
        container.className = 'notification-container';
        container.id = 'notificationContainer';
        document.body.appendChild(container);
    }
}

// 更新统计数据
function updateStats() {
    // 数据资产总数
    const totalCount = assetData.length;

    // 统计工业企业数（去重）
    const industrialEnterprises = new Set(
        assetData
            .filter(item => item.type === '工业数据')
            .map(item => item.enterprise)
    );

    // 统计通信企业数（去重）
    const communicationEnterprises = new Set(
        assetData
            .filter(item => item.type === '通信数据')
            .map(item => item.enterprise)
    );

    // 统计风险资产数
    const riskAssets = assetData.filter(item => item.status === '风险').length;

    // 更新统计卡片显示
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = industrialEnterprises.size;
        statCards[2].querySelector('.stat-value').textContent = communicationEnterprises.size;
        statCards[3].querySelector('.stat-value').textContent = riskAssets;
    }
}

// 初始化页面
document.addEventListener('DOMContentLoaded', function() {
    initNotificationContainer();
    renderTable();
    updateStats();

    // 添加搜索框事件
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            searchData();
        }
    });

    // 添加 ESC 键清空搜索
    searchInput.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            this.value = '';
            searchData();
        }
    });
});

// 渲染表格
function renderTable() {
    const tbody = document.getElementById('tableBody');
    const debugInfo = document.getElementById('debugInfo');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredData.slice(start, end);

    // 显示调试信息
    if (debugInfo) {
        document.getElementById('debugCurrentPage').textContent = currentPage;
        document.getElementById('debugTotalData').textContent = assetData.length;
        document.getElementById('debugFilteredData').textContent = filteredData.length;
    }

    if (pageData.length === 0) {
        const searchValue = document.getElementById('searchInput').value.trim();
        let message = '暂无数据';

        if (searchValue) {
            message = `没有找到与 "${searchValue}" 相关的数据`;
        }

        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">
                    ${message}
                </td>
            </tr>
        `;
    } else {
        pageData.forEach(item => {
            const statusClass = item.status === '正常' ? 'status-active' : (item.status === '风险' ? 'status-pending' : 'status-inactive');
            const row = `
                <tr>
                    <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.enterprise}</td>
                    <td>${item.type}</td>
                    <td>${item.region}</td>
                    <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                    <td>${item.updateTime}</td>
                    <td>
                        <button class="btn-sm btn-edit" onclick="editAsset('${item.id}')">编辑</button>
                        <button class="btn-sm btn-delete" onclick="deleteAsset('${item.id}')">删除</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    updatePagination();
}

// 更新分页
function updatePagination() {
    const totalPages = Math.ceil(filteredData.length / pageSize) || 1;
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageRange = document.getElementById('pageRange');

    // 更新总页数显示
    totalPagesDisplay.textContent = filteredData.length;

    // 更新当前范围显示
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, filteredData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    // 清空分页按钮容器
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第2页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToPage(1);
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        // 生成页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToPage(i);
            pageNumbersContainer.appendChild(pageBtn);
        }

        // 如果总页数超过显示的页码数，添加省略号
        if (endPage < totalPages) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }
}

// 搜索数据
function searchData() {
    const searchInput = document.getElementById('searchInput');
    const searchBox = document.querySelector('.search-box');
    const searchValue = searchInput.value.toLowerCase().trim();

    // 添加加载动画
    if (searchBox) searchBox.classList.add('loading');

    // 使用 setTimeout 模拟异步搜索
    setTimeout(() => {
        if (searchValue === '') {
            // 如果搜索框为空，显示所有数据
            filteredData = [...assetData];
        } else {
            // 根据多个字段进行搜索
            filteredData = assetData.filter(item =>
                item.name.toLowerCase().includes(searchValue) ||
                item.enterprise.toLowerCase().includes(searchValue) ||
                item.id.toLowerCase().includes(searchValue) ||
                item.type.toLowerCase().includes(searchValue) ||
                item.region.toLowerCase().includes(searchValue)
            );
        }

        currentPage = 1;
        renderTable();

        // 移除加载动画
        if (searchBox) searchBox.classList.remove('loading');

        // 显示搜索结果数量
        const resultCount = filteredData.length;
        const total = assetData.length;
        if (searchValue === '') {
            document.title = `数据安全风险监测追溯与综合管理平台 - 共 ${total} 条数据`;
        } else {
            document.title = `搜索 "${searchValue}" - 找到 ${resultCount} 条结果 / 共 ${total} 条`;
        }
    }, 300);
}

// 翻页
function changePage(direction) {
    const totalPages = Math.ceil(filteredData.length / pageSize);
    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    }
    updatePageButtons();
    renderTable();
}

// 跳转到指定页
function goToPage(page) {
    const totalPages = Math.ceil(filteredData.length / pageSize);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        updatePageButtons();
        renderTable();
    }
}

// 跳转输入框功能
function jumpToPage() {
    const jumpInput = document.getElementById('jumpToPage');
    const totalPages = Math.ceil(filteredData.length / pageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToPage(page);
    jumpInput.value = '';
}

// 更新分页按钮状态
function updatePageButtons() {
    const totalPages = Math.ceil(filteredData.length / pageSize);

    // 更新上一页/下一页按钮状态
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;

    // 更新页码按钮状态
    const pageNumbers = document.querySelectorAll('.page-number');
    pageNumbers.forEach(btn => {
        const pageNum = parseInt(btn.textContent);
        if (pageNum === currentPage) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 全选/取消全选
function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 显示模态框
function showModal(type) {
    const modal = document.getElementById('assetModal');
    const title = document.getElementById('modalTitle');

    if (type === 'add') {
        title.textContent = '新增数据资产';
        document.getElementById('assetForm').reset();
    }

    modal.style.display = 'block';
}

// 关闭模态框
function closeModal() {
    document.getElementById('assetModal').style.display = 'none';
}

// 保存资产
function saveAsset() {
    const name = document.getElementById('assetName').value;
    const enterprise = document.getElementById('enterpriseName').value;
    const type = document.getElementById('assetType').value;
    const region = document.getElementById('region').value;
    const status = document.getElementById('status').value;

    if (!name || !enterprise || !type || !region) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    // 模拟保存
    const newAsset = {
        id: 'AST' + String(assetData.length + 1).padStart(3, '0'),
        name: name,
        enterprise: enterprise,
        type: type,
        region: region,
        status: status,
        updateTime: new Date().toLocaleString('zh-CN')
    };

    assetData.unshift(newAsset);
    filteredData = [...assetData];
    updateStats();
    renderTable();
    closeModal();
    NotificationSystem.success('保存成功', '数据资产已成功保存！');
}

// 编辑资产
function editAsset(id) {
    const asset = assetData.find(item => item.id === id);
    if (!asset) return;

    document.getElementById('assetName').value = asset.name;
    document.getElementById('enterpriseName').value = asset.enterprise;
    document.getElementById('assetType').value = asset.type;
    document.getElementById('region').value = asset.region;
    document.getElementById('status').value = asset.status;
    document.getElementById('modalTitle').textContent = '编辑数据资产';

    showModal('edit');
}

// 删除资产
function deleteAsset(id) {
    if (confirm('确定要删除该资产吗？')) {
        const index = assetData.findIndex(item => item.id === id);
        if (index > -1) {
            assetData.splice(index, 1);
            filteredData = [...assetData];
            updateStats();
            renderTable();
            NotificationSystem.success('删除成功', '数据资产已成功删除！');
            alert('删除成功！');
        }
    }
}

// 导出数据
function exportData() {
    const data = getSelectedRows(window.assetData || [], 'row-checkbox');
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.enterprise, item.type, item.region, item.status, item.updateTime]),
        ['资产ID', '资产名称', '企业名称', '资产类型', '所属地区', '状态', '更新时间'],
        [{wch:14},{wch:20},{wch:20},{wch:12},{wch:10},{wch:10},{wch:18}],
        '数据资产', '数据资产'
    );
}

// 显示地图视图
function showMapView() {
    NotificationSystem.info('功能提示', '资产地图视图功能即将上线...');
    alert('资产地图视图功能即将上线...');
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('assetModal');
    if (event.target === modal) {
        closeModal();
    }
}

// 切换调试信息显示
function toggleDebug() {
    const debugInfo = document.getElementById('debugInfo');
    if (debugInfo.style.display === 'none') {
        debugInfo.style.display = 'block';
    } else {
        debugInfo.style.display = 'none';
    }
}
