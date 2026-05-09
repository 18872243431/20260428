const alertData = [];
const alertNames = ['数据泄露预警', '异常访问预警', '权限异常变更', '敏感数据异常', '系统漏洞预警', '网络流量异常', '数据篡改预警', '账户异常预警', 'API调用异常', '数据库异常'];
const sources = ['入侵检测系统', '流量分析系统', '行为分析系统', '安全审计系统', '漏洞扫描系统', '终端防护系统'];
const alertLevels = ['紧急', '重要', '一般'];
const alertStatuses = ['待处理', '处理中', '已关闭'];

for (let i = 1; i <= 189; i++) {
    const id = 'ALERT' + String(i).padStart(4, '0');
    const name = alertNames[Math.floor(Math.random() * alertNames.length)] + (i > 30 ? '-' + i : '');
    const level = alertLevels[Math.floor(Math.random() * alertLevels.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = alertStatuses[Math.floor(Math.random() * alertStatuses.length)];
    alertData.push({ id, name, level, source, time, status });
}
window.alertData = alertData;

let alertCurrentPage = 1;
const alertPageSize = 10;
let filteredAlertData = [...window.alertData];

function updateAlertStats() {
    const totalCount = alertData.length;
    const urgent = alertData.filter(item => item.level === '紧急').length;
    const processed = alertData.filter(item => item.status === '已关闭' || item.status === '处理中').length;
    const pending = alertData.filter(item => item.status === '待处理').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = urgent;
        statCards[2].querySelector('.stat-value').textContent = processed;
        statCards[3].querySelector('.stat-value').textContent = pending;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderAlertTable();
    updateAlertStats();
});

function renderAlertTable() {
    const tbody = document.getElementById('alertTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (alertCurrentPage - 1) * alertPageSize;
    const end = start + alertPageSize;
    const pageData = filteredAlertData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let levelClass = item.level === '紧急' ? 'status-inactive' : (item.level === '重要' ? 'status-pending' : 'status-active');
            let statusClass = item.status === '已关闭' ? 'status-active' : (item.status === '处理中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td><span class="status-badge ${levelClass}">${item.level}</span></td>
                <td>${item.source}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewAlert('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editAlert('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteAlert('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateAlertPagination();
}

function updateAlertPagination() {
    const totalPages = Math.ceil(filteredAlertData.length / alertPageSize) || 1;
    const pageNumbersContainer = document.getElementById('alertPageNumbers');
    const totalPagesDisplay = document.getElementById('alertTotalPagesDisplay');
    const prevBtn = document.getElementById('prevAlertBtn');
    const nextBtn = document.getElementById('nextAlertBtn');
    const pageRange = document.getElementById('alertPageRange');
    totalPagesDisplay.textContent = filteredAlertData.length;
    const startItem = (alertCurrentPage - 1) * alertPageSize + 1;
    const endItem = Math.min(alertCurrentPage * alertPageSize, filteredAlertData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = alertCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = alertCurrentPage === totalPages;
    let startPage = Math.max(1, alertCurrentPage - 2);
    let endPage = Math.min(totalPages, alertCurrentPage + 2);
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
            firstBtn.onclick = () => goToAlertPage(1);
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
            pageBtn.className = `page-number ${i === alertCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToAlertPage(i);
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

function searchAlert() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredAlertData = [...window.alertData];
    } else {
        filteredAlertData = window.alertData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.source.toLowerCase().includes(searchValue)
        );
    }
    alertCurrentPage = 1;
    renderAlertTable();
}

function filterAlert() {
    const levelFilter = document.getElementById('levelFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.alertData] : window.alertData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.source.toLowerCase().includes(searchValue)
    );
    if (levelFilter) tempData = tempData.filter(item => item.level === levelFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredAlertData = tempData;
    alertCurrentPage = 1;
    renderAlertTable();
}

function changeAlertPage(direction) {
    const totalPages = Math.ceil(filteredAlertData.length / alertPageSize);
    if (direction === 'prev' && alertCurrentPage > 1) alertCurrentPage--;
    else if (direction === 'next' && alertCurrentPage < totalPages) alertCurrentPage++;
    renderAlertTable();
}

function goToAlertPage(page) {
    const totalPages = Math.ceil(filteredAlertData.length / alertPageSize);
    if (page >= 1 && page <= totalPages) {
        alertCurrentPage = page;
        renderAlertTable();
    }
}

function jumpToAlertPage() {
    const jumpInput = document.getElementById('alertJumpToPage');
    const totalPages = Math.ceil(filteredAlertData.length / alertPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToAlertPage(page);
    jumpInput.value = '';
}

function showAlertModal(type) {
    const modal = document.getElementById('alertModal');
    const title = document.getElementById('alertModalTitle');
    title.textContent = type === 'add' ? '新增预警' : '编辑预警';
    document.getElementById('alertForm').reset();
    modal.style.display = 'block';
}

function closeAlertModal() {
    document.getElementById('alertModal').style.display = 'none';
}

function saveAlert() {
    const name = document.getElementById('alertName').value;
    const level = document.getElementById('alertLevel').value;
    const source = document.getElementById('alertSource').value;
    if (!name || !level || !source) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newAlert = {
        id: 'ALERT' + String(alertData.length + 1).padStart(4, '0'),
        name, level, source,
        time: new Date().toLocaleString('zh-CN'),
        status: '待处理'
    };
    alertData.unshift(newAlert);
    filteredAlertData = [...alertData];
    renderAlertTable();
    updateAlertStats();
    closeAlertModal();
    NotificationSystem.success('保存成功', '预警已成功创建！');
}

function viewAlert(id) {
    const alert = alertData.find(item => item.id === id);
    if (alert) {
        const content = `<div class="detail-section"><h4>预警详情</h4><table class="detail-table">
            <tr><td>预警编号</td><td>${alert.id}</td></tr>
            <tr><td>预警名称</td><td>${alert.name}</td></tr>
            <tr><td>预警等级</td><td>${alert.level}</td></tr>
            <tr><td>预警来源</td><td>${alert.source}</td></tr>
            <tr><td>预警时间</td><td>${alert.time}</td></tr>
            <tr><td>状态</td><td>${alert.status}</td></tr>
        </table></div>`;
        document.getElementById('alertDetailContent').innerHTML = content;
        document.getElementById('alertDetailModal').style.display = 'block';
    }
}

function closeAlertDetailModal() {
    document.getElementById('alertDetailModal').style.display = 'none';
}

function editAlert(id) {
    showAlertModal('edit');
    const alert = alertData.find(item => item.id === id);
    if (alert) {
        document.getElementById('alertName').value = alert.name;
        document.getElementById('alertLevel').value = alert.level;
        document.getElementById('alertSource').value = alert.source;
    }
}

function deleteAlert(id) {
    if (confirm('确定要删除该预警吗？')) {
        const index = alertData.findIndex(item => item.id === id);
        if (index > -1) {
            alertData.splice(index, 1);
            filteredAlertData = [...alertData];
            renderAlertTable();
            updateAlertStats();
            NotificationSystem.success('删除成功', '预警已成功删除！');
        }
    }
}

function exportAlert() {
    const data = getSelectedRows(window.alertData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.level, item.source, item.time, item.status]),
        ['预警编号', '预警名称', '预警等级', '预警来源', '预警时间', '状态'],
        [{wch:16},{wch:24},{wch:10},{wch:18},{wch:18},{wch:10}],
        '风险预警报告', '风险预警报告'
    );
}

function toggleSelectAllAlert() {
    const selectAll = document.getElementById('selectAllAlert');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const alertModal = document.getElementById('alertModal');
    const alertDetailModal = document.getElementById('alertDetailModal');
    if (event.target === alertModal) closeAlertModal();
    if (event.target === alertDetailModal) closeAlertDetailModal();
}