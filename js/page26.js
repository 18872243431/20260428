const vulnData = [];
const vulnNames = ['SQL注入漏洞', 'XSS跨站脚本漏洞', '弱口令漏洞', '未授权访问漏洞', '文件上传漏洞', '路径遍历漏洞', '命令执行漏洞'];
const assets = ['用户信息数据库', '业务日志系统', '客户数据平台', '交易记录存储', '员工档案系统'];
const levels = ['高危', '中危', '低危'];
const statuses = ['未修复', '修复中', '已修复'];

for (let i = 1; i <= 215; i++) {
    const id = 'VULN' + String(i).padStart(4, '0');
    const name = vulnNames[Math.floor(Math.random() * vulnNames.length)] + (i > 30 ? '-' + i : '');
    const level = Math.random() > 0.7 ? '高危' : (Math.random() > 0.5 ? '中危' : '低危');
    const asset = assets[Math.floor(Math.random() * assets.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    vulnData.push({ id, name, level, asset, time, status });
}
window.vulnData = vulnData;

let vulnCurrentPage = 1;
const vulnPageSize = 10;
let filteredVulnData = [...window.vulnData];

function updateVulnStats() {
    const totalCount = vulnData.length;
    const high = vulnData.filter(item => item.level === '高危').length;
    const medium = vulnData.filter(item => item.level === '中危').length;
    const low = vulnData.filter(item => item.level === '低危').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = high;
        statCards[2].querySelector('.stat-value').textContent = medium;
        statCards[3].querySelector('.stat-value').textContent = low;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderVulnTable();
    updateVulnStats();
});

function renderVulnTable() {
    const tbody = document.getElementById('vulnTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (vulnCurrentPage - 1) * vulnPageSize;
    const end = start + vulnPageSize;
    const pageData = filteredVulnData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let levelClass = item.level === '高危' ? 'status-inactive' : (item.level === '中危' ? 'status-pending' : 'status-active');
            let statusClass = item.status === '已修复' ? 'status-active' : (item.status === '修复中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td><span class="status-badge ${levelClass}">${item.level}</span></td>
                <td>${item.asset}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewVuln('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editVuln('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteVuln('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateVulnPagination();
}

function updateVulnPagination() {
    const totalPages = Math.ceil(filteredVulnData.length / vulnPageSize) || 1;
    const pageNumbersContainer = document.getElementById('vulnPageNumbers');
    const totalPagesDisplay = document.getElementById('vulnTotalPagesDisplay');
    const prevBtn = document.getElementById('prevVulnBtn');
    const nextBtn = document.getElementById('nextVulnBtn');
    const pageRange = document.getElementById('vulnPageRange');
    totalPagesDisplay.textContent = filteredVulnData.length;
    const startItem = (vulnCurrentPage - 1) * vulnPageSize + 1;
    const endItem = Math.min(vulnCurrentPage * vulnPageSize, filteredVulnData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = vulnCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = vulnCurrentPage === totalPages;
    let startPage = Math.max(1, vulnCurrentPage - 2);
    let endPage = Math.min(totalPages, vulnCurrentPage + 2);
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
            firstBtn.onclick = () => goToVulnPage(1);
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
            pageBtn.className = `page-number ${i === vulnCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToVulnPage(i);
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

function searchVuln() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredVulnData = [...window.vulnData];
    } else {
        filteredVulnData = window.vulnData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.asset.toLowerCase().includes(searchValue)
        );
    }
    vulnCurrentPage = 1;
    renderVulnTable();
}

function filterVuln() {
    const levelFilter = document.getElementById('levelFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.vulnData] : window.vulnData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.asset.toLowerCase().includes(searchValue)
    );
    if (levelFilter) tempData = tempData.filter(item => item.level === levelFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredVulnData = tempData;
    vulnCurrentPage = 1;
    renderVulnTable();
}

function changeVulnPage(direction) {
    const totalPages = Math.ceil(filteredVulnData.length / vulnPageSize);
    if (direction === 'prev' && vulnCurrentPage > 1) vulnCurrentPage--;
    else if (direction === 'next' && vulnCurrentPage < totalPages) vulnCurrentPage++;
    renderVulnTable();
}

function goToVulnPage(page) {
    const totalPages = Math.ceil(filteredVulnData.length / vulnPageSize);
    if (page >= 1 && page <= totalPages) {
        vulnCurrentPage = page;
        renderVulnTable();
    }
}

function jumpToVulnPage() {
    const jumpInput = document.getElementById('vulnJumpToPage');
    const totalPages = Math.ceil(filteredVulnData.length / vulnPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToVulnPage(page);
    jumpInput.value = '';
}

function showVulnModal(type) {
    const modal = document.getElementById('vulnModal');
    const title = document.getElementById('vulnModalTitle');
    title.textContent = type === 'add' ? '新增漏洞' : '编辑漏洞';
    document.getElementById('vulnForm').reset();
    modal.style.display = 'block';
}

function closeVulnModal() {
    document.getElementById('vulnModal').style.display = 'none';
}

function saveVuln() {
    const name = document.getElementById('vulnName').value;
    const level = document.getElementById('vulnLevel').value;
    const asset = document.getElementById('vulnAsset').value;
    if (!name || !level || !asset) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newVuln = {
        id: 'VULN' + String(vulnData.length + 1).padStart(4, '0'),
        name, level, asset,
        time: new Date().toLocaleString('zh-CN'),
        status: '未修复'
    };
    vulnData.unshift(newVuln);
    filteredVulnData = [...vulnData];
    renderVulnTable();
    updateVulnStats();
    closeVulnModal();
    NotificationSystem.success('保存成功', '漏洞已成功创建！');
}

function viewVuln(id) {
    const vuln = vulnData.find(item => item.id === id);
    if (vuln) {
        const content = `<div class="detail-section"><h4>漏洞详情</h4><table class="detail-table">
            <tr><td>漏洞编号</td><td>${vuln.id}</td></tr>
            <tr><td>漏洞名称</td><td>${vuln.name}</td></tr>
            <tr><td>危险等级</td><td>${vuln.level}</td></tr>
            <tr><td>关联资产</td><td>${vuln.asset}</td></tr>
            <tr><td>发现时间</td><td>${vuln.time}</td></tr>
            <tr><td>状态</td><td>${vuln.status}</td></tr>
        </table></div>`;
        document.getElementById('vulnDetailContent').innerHTML = content;
        document.getElementById('vulnDetailModal').style.display = 'block';
    }
}

function closeVulnDetailModal() {
    document.getElementById('vulnDetailModal').style.display = 'none';
}

function editVuln(id) {
    showVulnModal('edit');
    const vuln = vulnData.find(item => item.id === id);
    if (vuln) {
        document.getElementById('vulnName').value = vuln.name;
        document.getElementById('vulnLevel').value = vuln.level;
        document.getElementById('vulnAsset').value = vuln.asset;
    }
}

function deleteVuln(id) {
    if (confirm('确定要删除该漏洞吗？')) {
        const index = vulnData.findIndex(item => item.id === id);
        if (index > -1) {
            vulnData.splice(index, 1);
            filteredVulnData = [...vulnData];
            renderVulnTable();
            updateVulnStats();
            NotificationSystem.success('删除成功', '漏洞已成功删除！');
        }
    }
}

function exportVuln() {
    const data = getSelectedRows(window.vulnData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.level, item.asset, item.time, item.status]),
        ['漏洞编号', '漏洞名称', '危险等级', '关联资产', '发现时间', '状态'],
        [{wch:16},{wch:28},{wch:10},{wch:20},{wch:18},{wch:10}],
        '资产脆弱性报告', '资产脆弱性报告'
    );
}

function toggleSelectAllVuln() {
    const selectAll = document.getElementById('selectAllVuln');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const vulnModal = document.getElementById('vulnModal');
    const vulnDetailModal = document.getElementById('vulnDetailModal');
    if (event.target === vulnModal) closeVulnModal();
    if (event.target === vulnDetailModal) closeVulnDetailModal();
}