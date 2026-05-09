const monitorData = [];
const monitorNames = ['数据库访问监测', '文件操作监测', 'API接口流量监测', '用户登录监测', '数据导出监测'];
const types = ['访问监测', '操作监测', '流量监测'];
const assets = ['用户信息数据库', '业务日志系统', '客户数据平台'];
const statuses = ['正常', '异常', '待处理'];

for (let i = 1; i <= 176; i++) {
    const id = 'MONITOR' + String(i).padStart(4, '0');
    const name = monitorNames[Math.floor(Math.random() * monitorNames.length)] + (i > 30 ? '-' + i : '');
    const type = types[Math.floor(Math.random() * types.length)];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    monitorData.push({ id, name, type, asset, time, status });
}
window.monitorData = monitorData;

let monitorCurrentPage = 1;
const monitorPageSize = 10;
let filteredMonitorData = [...window.monitorData];

function updateMonitorStats() {
    const totalCount = monitorData.length;
    const abnormal = monitorData.filter(item => item.status === '异常').length;
    const normal = monitorData.filter(item => item.status === '正常').length;
    const pending = monitorData.filter(item => item.status === '待处理').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = abnormal;
        statCards[2].querySelector('.stat-value').textContent = normal;
        statCards[3].querySelector('.stat-value').textContent = pending;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderMonitorTable();
    updateMonitorStats();
});

function renderMonitorTable() {
    const tbody = document.getElementById('monitorTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (monitorCurrentPage - 1) * monitorPageSize;
    const end = start + monitorPageSize;
    const pageData = filteredMonitorData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '正常' ? 'status-active' : (item.status === '待处理' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.asset}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewMonitor('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editMonitor('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteMonitor('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateMonitorPagination();
}

function updateMonitorPagination() {
    const totalPages = Math.ceil(filteredMonitorData.length / monitorPageSize) || 1;
    const pageNumbersContainer = document.getElementById('monitorPageNumbers');
    const totalPagesDisplay = document.getElementById('monitorTotalPagesDisplay');
    const prevBtn = document.getElementById('prevMonitorBtn');
    const nextBtn = document.getElementById('nextMonitorBtn');
    const pageRange = document.getElementById('monitorPageRange');
    totalPagesDisplay.textContent = filteredMonitorData.length;
    const startItem = (monitorCurrentPage - 1) * monitorPageSize + 1;
    const endItem = Math.min(monitorCurrentPage * monitorPageSize, filteredMonitorData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = monitorCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = monitorCurrentPage === totalPages;
    let startPage = Math.max(1, monitorCurrentPage - 2);
    let endPage = Math.min(totalPages, monitorCurrentPage + 2);
    if (endPage - startPage < 4) {
        if (startPage === 1) endPage = Math.min(totalPages, 5);
        else startPage = Math.max(1, endPage - 4);
    }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToMonitorPage(1);
            pageNumbersContainer.appendChild(firstBtn);
            if (startPage > 2) {
                const ellipsis = document.createElement('span');
                ellipsis.className = 'page-ellipsis';
                ellipsis.textContent = '...';
                pageNumbersContainer.appendChild(ellipsis);
            }
        }
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === monitorCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToMonitorPage(i);
            pageNumbersContainer.appendChild(pageBtn);
        }
        if (endPage < totalPages) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }
}

function searchMonitor() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredMonitorData = [...window.monitorData];
    } else {
        filteredMonitorData = window.monitorData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.asset.toLowerCase().includes(searchValue)
        );
    }
    monitorCurrentPage = 1;
    renderMonitorTable();
}

function filterMonitor() {
    const typeFilter = document.getElementById('typeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.monitorData] : window.monitorData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.asset.toLowerCase().includes(searchValue)
    );
    if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredMonitorData = tempData;
    monitorCurrentPage = 1;
    renderMonitorTable();
}

function changeMonitorPage(direction) {
    const totalPages = Math.ceil(filteredMonitorData.length / monitorPageSize);
    if (direction === 'prev' && monitorCurrentPage > 1) monitorCurrentPage--;
    else if (direction === 'next' && monitorCurrentPage < totalPages) monitorCurrentPage++;
    renderMonitorTable();
}

function goToMonitorPage(page) {
    const totalPages = Math.ceil(filteredMonitorData.length / monitorPageSize);
    if (page >= 1 && page <= totalPages) {
        monitorCurrentPage = page;
        renderMonitorTable();
    }
}

function jumpToMonitorPage() {
    const jumpInput = document.getElementById('monitorJumpToPage');
    const totalPages = Math.ceil(filteredMonitorData.length / monitorPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToMonitorPage(page);
    jumpInput.value = '';
}

function showMonitorModal(type) {
    const modal = document.getElementById('monitorModal');
    const title = document.getElementById('monitorModalTitle');
    title.textContent = type === 'add' ? '新增监测' : '编辑监测';
    document.getElementById('monitorForm').reset();
    modal.style.display = 'block';
}

function closeMonitorModal() {
    document.getElementById('monitorModal').style.display = 'none';
}

function saveMonitor() {
    const name = document.getElementById('monitorName').value;
    const type = document.getElementById('monitorType').value;
    const asset = document.getElementById('monitorAsset').value;
    if (!name || !type || !asset) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newMonitor = {
        id: 'MONITOR' + String(monitorData.length + 1).padStart(4, '0'),
        name, type, asset,
        time: new Date().toLocaleString('zh-CN'),
        status: '正常'
    };
    monitorData.unshift(newMonitor);
    filteredMonitorData = [...monitorData];
    renderMonitorTable();
    updateMonitorStats();
    closeMonitorModal();
    NotificationSystem.success('保存成功', '监测已成功创建！');
}

function viewMonitor(id) {
    const monitor = monitorData.find(item => item.id === id);
    if (monitor) {
        const content = `<div class="detail-section"><h4>监测事件详情</h4><table class="detail-table">
            <tr><td>事件编号</td><td>${monitor.id}</td></tr>
            <tr><td>事件名称</td><td>${monitor.name}</td></tr>
            <tr><td>监测类型</td><td>${monitor.type}</td></tr>
            <tr><td>关联资产</td><td>${monitor.asset}</td></tr>
            <tr><td>监测时间</td><td>${monitor.time}</td></tr>
            <tr><td>状态</td><td>${monitor.status}</td></tr>
        </table></div>`;
        document.getElementById('monitorDetailContent').innerHTML = content;
        document.getElementById('monitorDetailModal').style.display = 'block';
    }
}

function closeMonitorDetailModal() {
    document.getElementById('monitorDetailModal').style.display = 'none';
}

function editMonitor(id) {
    showMonitorModal('edit');
    const monitor = monitorData.find(item => item.id === id);
    if (monitor) {
        document.getElementById('monitorName').value = monitor.name;
        document.getElementById('monitorType').value = monitor.type;
        document.getElementById('monitorAsset').value = monitor.asset;
    }
}

function deleteMonitor(id) {
    if (confirm('确定要删除该监测吗？')) {
        const index = monitorData.findIndex(item => item.id === id);
        if (index > -1) {
            monitorData.splice(index, 1);
            filteredMonitorData = [...monitorData];
            renderMonitorTable();
            updateMonitorStats();
            NotificationSystem.success('删除成功', '监测已成功删除！');
        }
    }
}

function exportMonitor() {
    const data = getSelectedRows(window.monitorData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.asset, item.time, item.status]),
        ['事件编号', '事件名称', '监测类型', '关联资产', '监测时间', '状态'],
        [{wch:18},{wch:28},{wch:12},{wch:20},{wch:18},{wch:10}],
        '数据安全监测报告', '数据安全监测报告'
    );
}

function toggleSelectAllMonitor() {
    const selectAll = document.getElementById('selectAllMonitor');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const monitorModal = document.getElementById('monitorModal');
    const monitorDetailModal = document.getElementById('monitorDetailModal');
    if (event.target === monitorModal) closeMonitorModal();
    if (event.target === monitorDetailModal) closeMonitorDetailModal();
}