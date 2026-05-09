const sysData = [];
const sysNames = ['用户超时设置', '日志保留时间', '密码策略', '备份频率', '通知方式'];
const types = ['用户管理', '系统配置', '权限设置'];
const values = ['30分钟', '90天', '强密码', '每日', '邮件'];
const statuses = ['启用', '禁用'];

for (let i = 1; i <= 198; i++) {
    const id = 'SYS' + String(i).padStart(4, '0');
    const name = sysNames[Math.floor(Math.random() * sysNames.length)] + (i > 30 ? '-' + i : '');
    const type = types[Math.floor(Math.random() * types.length)];
    const value = values[Math.floor(Math.random() * values.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    sysData.push({ id, name, type, value, time, status });
}
window.sysData = sysData;

let sysCurrentPage = 1;
const sysPageSize = 10;
let filteredSysData = [...window.sysData];

function updateSysStats() {
    const totalUsers = 152;
    const totalConfigs = types.length * 6;
    const totalLogs = 246;
    const totalRules = 28;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalUsers;
        statCards[1].querySelector('.stat-value').textContent = totalConfigs;
        statCards[2].querySelector('.stat-value').textContent = totalLogs;
        statCards[3].querySelector('.stat-value').textContent = totalRules;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderSysTable();
    updateSysStats();
});

function renderSysTable() {
    const tbody = document.getElementById('sysTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (sysCurrentPage - 1) * sysPageSize;
    const end = start + sysPageSize;
    const pageData = filteredSysData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '启用' ? 'status-active' : 'status-inactive';
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.value}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewSys('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editSys('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteSys('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateSysPagination();
}

function updateSysPagination() {
    const totalPages = Math.ceil(filteredSysData.length / sysPageSize) || 1;
    const pageNumbersContainer = document.getElementById('sysPageNumbers');
    const totalPagesDisplay = document.getElementById('sysTotalPagesDisplay');
    const prevBtn = document.getElementById('prevSysBtn');
    const nextBtn = document.getElementById('nextSysBtn');
    const pageRange = document.getElementById('sysPageRange');
    totalPagesDisplay.textContent = filteredSysData.length;
    const startItem = (sysCurrentPage - 1) * sysPageSize + 1;
    const endItem = Math.min(sysCurrentPage * sysPageSize, filteredSysData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = sysCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = sysCurrentPage === totalPages;
    let startPage = Math.max(1, sysCurrentPage - 2);
    let endPage = Math.min(totalPages, sysCurrentPage + 2);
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
            firstBtn.onclick = () => goToSysPage(1);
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
            pageBtn.className = `page-number ${i === sysCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToSysPage(i);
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

function searchSys() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredSysData = [...window.sysData];
    } else {
        filteredSysData = window.sysData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue)
        );
    }
    sysCurrentPage = 1;
    renderSysTable();
}

function filterSys() {
    const typeFilter = document.getElementById('typeFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.sysData] : window.sysData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.type.toLowerCase().includes(searchValue)
    );
    if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter);
    filteredSysData = tempData;
    sysCurrentPage = 1;
    renderSysTable();
}

function changeSysPage(direction) {
    const totalPages = Math.ceil(filteredSysData.length / sysPageSize);
    if (direction === 'prev' && sysCurrentPage > 1) sysCurrentPage--;
    else if (direction === 'next' && sysCurrentPage < totalPages) sysCurrentPage++;
    renderSysTable();
}

function goToSysPage(page) {
    const totalPages = Math.ceil(filteredSysData.length / sysPageSize);
    if (page >= 1 && page <= totalPages) {
        sysCurrentPage = page;
        renderSysTable();
    }
}

function jumpToSysPage() {
    const jumpInput = document.getElementById('sysJumpToPage');
    const totalPages = Math.ceil(filteredSysData.length / sysPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToSysPage(page);
    jumpInput.value = '';
}

function showSysModal(type) {
    const modal = document.getElementById('sysModal');
    const title = document.getElementById('sysModalTitle');
    title.textContent = type === 'add' ? '新增配置' : '编辑配置';
    document.getElementById('sysForm').reset();
    modal.style.display = 'block';
}

function closeSysModal() {
    document.getElementById('sysModal').style.display = 'none';
}

function saveSys() {
    const name = document.getElementById('sysName').value;
    const type = document.getElementById('sysType').value;
    const value = document.getElementById('sysValue').value;
    if (!name || !type || !value) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newSys = {
        id: 'SYS' + String(sysData.length + 1).padStart(4, '0'),
        name, type, value,
        time: new Date().toLocaleString('zh-CN'),
        status: '启用'
    };
    sysData.unshift(newSys);
    filteredSysData = [...sysData];
    renderSysTable();
    closeSysModal();
    NotificationSystem.success('保存成功', '配置已成功创建！');
}

function viewSys(id) {
    const sys = sysData.find(item => item.id === id);
    if (sys) {
        const content = `<div class="detail-section"><h4>配置详情</h4><table class="detail-table">
            <tr><td>配置编号</td><td>${sys.id}</td></tr>
            <tr><td>配置名称</td><td>${sys.name}</td></tr>
            <tr><td>配置类型</td><td>${sys.type}</td></tr>
            <tr><td>配置值</td><td>${sys.value}</td></tr>
            <tr><td>更新时间</td><td>${sys.time}</td></tr>
            <tr><td>状态</td><td>${sys.status}</td></tr>
        </table></div>`;
        document.getElementById('sysDetailContent').innerHTML = content;
        document.getElementById('sysDetailModal').style.display = 'block';
    }
}

function closeSysDetailModal() {
    document.getElementById('sysDetailModal').style.display = 'none';
}

function editSys(id) {
    showSysModal('edit');
    const sys = sysData.find(item => item.id === id);
    if (sys) {
        document.getElementById('sysName').value = sys.name;
        document.getElementById('sysType').value = sys.type;
        document.getElementById('sysValue').value = sys.value;
    }
}

function deleteSys(id) {
    if (confirm('确定要删除该配置吗？')) {
        const index = sysData.findIndex(item => item.id === id);
        if (index > -1) {
            sysData.splice(index, 1);
            filteredSysData = [...sysData];
            renderSysTable();
            NotificationSystem.success('删除成功', '配置已成功删除！');
        }
    }
}

function exportSys() {
    const data = getSelectedRows(window.sysData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.value, item.time, item.status]),
        ['配置编号', '配置名称', '配置类型', '配置值', '更新时间', '状态'],
        [{wch:14},{wch:28},{wch:12},{wch:20},{wch:18},{wch:10}],
        '系统管理报告', '系统管理报告'
    );
}

function toggleSelectAllSys() {
    const selectAll = document.getElementById('selectAllSys');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const sysModal = document.getElementById('sysModal');
    const sysDetailModal = document.getElementById('sysDetailModal');
    if (event.target === sysModal) closeSysModal();
    if (event.target === sysDetailModal) closeSysDetailModal();
}