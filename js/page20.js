const riskData = [];
const riskNames = ['数据泄露检测', '异常访问监测', '权限变更告警', '敏感数据访问', '系统漏洞扫描', '网络异常流量', '数据篡改监测', '账户异常登录', 'API调用异常', '数据库异常操作'];
const assets = ['用户信息数据库', '业务日志系统', '客户数据平台', '交易记录存储', '员工档案系统', '产品数据库', '订单管理系统', '供应链数据平台'];
const riskLevels = ['高', '中', '低'];
const riskStatuses = ['待处理', '处理中', '已关闭'];

for (let i = 1; i <= 168; i++) {
    const id = 'RISK' + String(i).padStart(4, '0');
    const name = riskNames[Math.floor(Math.random() * riskNames.length)] + (i > 30 ? '-' + i : '');
    const level = riskLevels[Math.floor(Math.random() * riskLevels.length)];
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = riskStatuses[Math.floor(Math.random() * riskStatuses.length)];
    riskData.push({ id, name, level, asset, time, status });
}
window.riskData = riskData;

let riskCurrentPage = 1;
const riskPageSize = 10;
let filteredRiskData = [...window.riskData];

function updateRiskStats() {
    const totalCount = riskData.length;
    const high = riskData.filter(item => item.level === '高').length;
    const processed = riskData.filter(item => item.status === '已关闭' || item.status === '处理中').length;
    const pending = riskData.filter(item => item.status === '待处理').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = high;
        statCards[2].querySelector('.stat-value').textContent = processed;
        statCards[3].querySelector('.stat-value').textContent = pending;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderRiskTable();
    updateRiskStats();
});

function renderRiskTable() {
    const tbody = document.getElementById('riskTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (riskCurrentPage - 1) * riskPageSize;
    const end = start + riskPageSize;
    const pageData = filteredRiskData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let levelClass = item.level === '高' ? 'status-inactive' : (item.level === '中' ? 'status-pending' : 'status-active');
            let statusClass = item.status === '已关闭' ? 'status-active' : (item.status === '处理中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td><span class="status-badge ${levelClass}">${item.level}</span></td>
                <td>${item.asset}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewRisk('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editRisk('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteRisk('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateRiskPagination();
}

function updateRiskPagination() {
    const totalPages = Math.ceil(filteredRiskData.length / riskPageSize) || 1;
    const pageNumbersContainer = document.getElementById('riskPageNumbers');
    const totalPagesDisplay = document.getElementById('riskTotalPagesDisplay');
    const prevBtn = document.getElementById('prevRiskBtn');
    const nextBtn = document.getElementById('nextRiskBtn');
    const pageRange = document.getElementById('riskPageRange');
    totalPagesDisplay.textContent = filteredRiskData.length;
    const startItem = (riskCurrentPage - 1) * riskPageSize + 1;
    const endItem = Math.min(riskCurrentPage * riskPageSize, filteredRiskData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = riskCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = riskCurrentPage === totalPages;
    let startPage = Math.max(1, riskCurrentPage - 2);
    let endPage = Math.min(totalPages, riskCurrentPage + 2);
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
            firstBtn.onclick = () => goToRiskPage(1);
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
            pageBtn.className = `page-number ${i === riskCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToRiskPage(i);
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

function searchRisk() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredRiskData = [...window.riskData];
    } else {
        filteredRiskData = window.riskData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.asset.toLowerCase().includes(searchValue)
        );
    }
    riskCurrentPage = 1;
    renderRiskTable();
}

function filterRisk() {
    const levelFilter = document.getElementById('levelFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.riskData] : window.riskData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.asset.toLowerCase().includes(searchValue)
    );
    if (levelFilter) tempData = tempData.filter(item => item.level === levelFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredRiskData = tempData;
    riskCurrentPage = 1;
    renderRiskTable();
}

function changeRiskPage(direction) {
    const totalPages = Math.ceil(filteredRiskData.length / riskPageSize);
    if (direction === 'prev' && riskCurrentPage > 1) riskCurrentPage--;
    else if (direction === 'next' && riskCurrentPage < totalPages) riskCurrentPage++;
    renderRiskTable();
}

function goToRiskPage(page) {
    const totalPages = Math.ceil(filteredRiskData.length / riskPageSize);
    if (page >= 1 && page <= totalPages) {
        riskCurrentPage = page;
        renderRiskTable();
    }
}

function jumpToRiskPage() {
    const jumpInput = document.getElementById('riskJumpToPage');
    const totalPages = Math.ceil(filteredRiskData.length / riskPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToRiskPage(page);
    jumpInput.value = '';
}

function showRiskModal(type) {
    const modal = document.getElementById('riskModal');
    const title = document.getElementById('riskModalTitle');
    title.textContent = type === 'add' ? '新增监测事件' : '编辑监测事件';
    document.getElementById('riskForm').reset();
    modal.style.display = 'block';
}

function closeRiskModal() {
    document.getElementById('riskModal').style.display = 'none';
}

function saveRisk() {
    const name = document.getElementById('riskName').value;
    const level = document.getElementById('riskLevel').value;
    const asset = document.getElementById('riskAsset').value;
    if (!name || !level || !asset) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newRisk = {
        id: 'RISK' + String(riskData.length + 1).padStart(4, '0'),
        name, level, asset,
        time: new Date().toLocaleString('zh-CN'),
        status: '待处理'
    };
    riskData.unshift(newRisk);
    filteredRiskData = [...riskData];
    renderRiskTable();
    updateRiskStats();
    closeRiskModal();
    NotificationSystem.success('保存成功', '监测事件已成功创建！');
}

function viewRisk(id) {
    const risk = riskData.find(item => item.id === id);
    if (risk) {
        const content = `<div class="detail-section"><h4>风险事件详情</h4><table class="detail-table">
            <tr><td>事件编号</td><td>${risk.id}</td></tr>
            <tr><td>事件名称</td><td>${risk.name}</td></tr>
            <tr><td>风险等级</td><td>${risk.level}</td></tr>
            <tr><td>关联资产</td><td>${risk.asset}</td></tr>
            <tr><td>发现时间</td><td>${risk.time}</td></tr>
            <tr><td>状态</td><td>${risk.status}</td></tr>
        </table></div>`;
        document.getElementById('riskDetailContent').innerHTML = content;
        document.getElementById('riskDetailModal').style.display = 'block';
    }
}

function closeRiskDetailModal() {
    document.getElementById('riskDetailModal').style.display = 'none';
}

function editRisk(id) {
    showRiskModal('edit');
    const risk = riskData.find(item => item.id === id);
    if (risk) {
        document.getElementById('riskName').value = risk.name;
        document.getElementById('riskLevel').value = risk.level;
        document.getElementById('riskAsset').value = risk.asset;
    }
}

function deleteRisk(id) {
    if (confirm('确定要删除该事件吗？')) {
        const index = riskData.findIndex(item => item.id === id);
        if (index > -1) {
            riskData.splice(index, 1);
            filteredRiskData = [...riskData];
            renderRiskTable();
            updateRiskStats();
            NotificationSystem.success('删除成功', '事件已成功删除！');
        }
    }
}

function exportRisk() {
    const data = getSelectedRows(window.riskData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.level, item.asset, item.time, item.status]),
        ['事件编号', '事件名称', '风险等级', '关联资产', '发现时间', '状态'],
        [{wch:16},{wch:24},{wch:10},{wch:20},{wch:18},{wch:10}],
        '风险监测报告', '风险监测报告'
    );
}

function toggleSelectAllRisk() {
    const selectAll = document.getElementById('selectAllRisk');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const riskModal = document.getElementById('riskModal');
    const riskDetailModal = document.getElementById('riskDetailModal');
    if (event.target === riskModal) closeRiskModal();
    if (event.target === riskDetailModal) closeRiskDetailModal();
}