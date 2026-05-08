const assetData = [];
const assetTypes = ['数据库', '文件系统', '大数据平台', '云存储'];
const enterprises = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const assetStatuses = ['已备案', '待审核', '已驳回'];
const assetNames = ['用户信息数据库', '业务日志系统', '客户数据平台', '交易记录存储', '员工档案系统', '产品数据库', '订单管理系统', '供应链数据平台', '财务数据系统', '人力资源数据库'];

for (let i = 1; i <= 176; i++) {
    const id = 'ASSET' + String(i).padStart(4, '0');
    const name = assetNames[Math.floor(Math.random() * assetNames.length)] + (i > 50 ? '-' + i : '');
    const type = assetTypes[Math.floor(Math.random() * assetTypes.length)];
    const enterprise = enterprises[Math.floor(Math.random() * enterprises.length)];
    const dataVolume = (Math.floor(Math.random() * 900) + 100) + 'TB';
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const status = assetStatuses[Math.floor(Math.random() * assetStatuses.length)];
    assetData.push({ id, name, type, enterprise, dataVolume, time, status });
}
window.assetData = assetData;

let assetCurrentPage = 1;
const assetPageSize = 10;
let filteredAssetData = [...window.assetData];

function updateAssetStats() {
    const totalCount = assetData.length;
    const filed = assetData.filter(item => item.status === '已备案').length;
    const pending = assetData.filter(item => item.status === '待审核').length;
    const rejected = assetData.filter(item => item.status === '已驳回').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = enterprises.length;
        statCards[2].querySelector('.stat-value').textContent = 156;
        statCards[3].querySelector('.stat-value').textContent = pending;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderAssetTable();
    updateAssetStats();
});

function renderAssetTable() {
    const tbody = document.getElementById('assetTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (assetCurrentPage - 1) * assetPageSize;
    const end = start + assetPageSize;
    const pageData = filteredAssetData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已备案' ? 'status-active' : (item.status === '待审核' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.enterprise}</td>
                <td>${item.dataVolume}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewAsset('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editAsset('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteAsset('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateAssetPagination();
}

function updateAssetPagination() {
    const totalPages = Math.ceil(filteredAssetData.length / assetPageSize) || 1;
    const pageNumbersContainer = document.getElementById('assetPageNumbers');
    const totalPagesDisplay = document.getElementById('assetTotalPagesDisplay');
    const prevBtn = document.getElementById('prevAssetBtn');
    const nextBtn = document.getElementById('nextAssetBtn');
    const pageRange = document.getElementById('assetPageRange');
    totalPagesDisplay.textContent = filteredAssetData.length;
    const startItem = (assetCurrentPage - 1) * assetPageSize + 1;
    const endItem = Math.min(assetCurrentPage * assetPageSize, filteredAssetData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = assetCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = assetCurrentPage === totalPages;
    let startPage = Math.max(1, assetCurrentPage - 2);
    let endPage = Math.min(totalPages, assetCurrentPage + 2);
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
            firstBtn.onclick = () => goToAssetPage(1);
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
            pageBtn.className = `page-number ${i === assetCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToAssetPage(i);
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

function searchAsset() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredAssetData = [...window.assetData];
    } else {
        filteredAssetData = window.assetData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue)
        );
    }
    assetCurrentPage = 1;
    renderAssetTable();
}

function filterAsset() {
    const typeFilter = document.getElementById('typeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.assetData] : window.assetData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.type.toLowerCase().includes(searchValue) ||
        item.enterprise.toLowerCase().includes(searchValue)
    );
    if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredAssetData = tempData;
    assetCurrentPage = 1;
    renderAssetTable();
}

function changeAssetPage(direction) {
    const totalPages = Math.ceil(filteredAssetData.length / assetPageSize);
    if (direction === 'prev' && assetCurrentPage > 1) assetCurrentPage--;
    else if (direction === 'next' && assetCurrentPage < totalPages) assetCurrentPage++;
    renderAssetTable();
}

function goToAssetPage(page) {
    const totalPages = Math.ceil(filteredAssetData.length / assetPageSize);
    if (page >= 1 && page <= totalPages) {
        assetCurrentPage = page;
        renderAssetTable();
    }
}

function jumpToAssetPage() {
    const jumpInput = document.getElementById('assetJumpToPage');
    const totalPages = Math.ceil(filteredAssetData.length / assetPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToAssetPage(page);
    jumpInput.value = '';
}

function showAssetModal(type) {
    const modal = document.getElementById('assetModal');
    const title = document.getElementById('assetModalTitle');
    title.textContent = type === 'add' ? '新增资产' : '编辑资产';
    document.getElementById('assetForm').reset();
    modal.style.display = 'block';
}

function closeAssetModal() {
    document.getElementById('assetModal').style.display = 'none';
}

function saveAsset() {
    const name = document.getElementById('assetName').value;
    const type = document.getElementById('assetType').value;
    const enterprise = document.getElementById('assetEnterprise').value;
    const dataVolume = document.getElementById('assetDataVolume').value;
    if (!name || !type || !enterprise || !dataVolume) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newAsset = {
        id: 'ASSET' + String(assetData.length + 1).padStart(4, '0'),
        name, type, enterprise, dataVolume,
        time: new Date().toISOString().split('T')[0],
        status: '待审核'
    };
    assetData.unshift(newAsset);
    filteredAssetData = [...assetData];
    renderAssetTable();
    closeAssetModal();
    NotificationSystem.success('保存成功', '资产已成功创建！');
}

function viewAsset(id) {
    const asset = assetData.find(item => item.id === id);
    if (asset) {
        const content = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table">
            <tr><td>资产编号</td><td>${asset.id}</td></tr>
            <tr><td>资产名称</td><td>${asset.name}</td></tr>
            <tr><td>资产类型</td><td>${asset.type}</td></tr>
            <tr><td>所属企业</td><td>${asset.enterprise}</td></tr>
            <tr><td>数据量</td><td>${asset.dataVolume}</td></tr>
            <tr><td>备案时间</td><td>${asset.time}</td></tr>
            <tr><td>状态</td><td>${asset.status}</td></tr>
        </table></div>`;
        document.getElementById('assetDetailContent').innerHTML = content;
        document.getElementById('assetDetailModal').style.display = 'block';
    }
}

function closeAssetDetailModal() {
    document.getElementById('assetDetailModal').style.display = 'none';
}

function editAsset(id) {
    showAssetModal('edit');
    const asset = assetData.find(item => item.id === id);
    if (asset) {
        document.getElementById('assetName').value = asset.name;
        document.getElementById('assetType').value = asset.type;
        document.getElementById('assetEnterprise').value = asset.enterprise;
        document.getElementById('assetDataVolume').value = asset.dataVolume;
    }
}

function deleteAsset(id) {
    if (confirm('确定要删除该资产吗？')) {
        const index = assetData.findIndex(item => item.id === id);
        if (index > -1) {
            assetData.splice(index, 1);
            filteredAssetData = [...assetData];
            renderAssetTable();
            NotificationSystem.success('删除成功', '资产已成功删除！');
        }
    }
}

function exportAsset() {
    const data = getSelectedRows(window.assetData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.enterprise, item.dataVolume, item.time, item.status]),
        ['资产编号', '资产名称', '资产类型', '所属企业', '数据量', '备案时间', '状态'],
        [{wch:16},{wch:20},{wch:12},{wch:15},{wch:10},{wch:12},{wch:10}],
        '资产报告', '资产报告'
    );
}

function toggleSelectAllAsset() {
    const selectAll = document.getElementById('selectAllAsset');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const assetModal = document.getElementById('assetModal');
    const assetDetailModal = document.getElementById('assetDetailModal');
    if (event.target === assetModal) closeAssetModal();
    if (event.target === assetDetailModal) closeAssetDetailModal();
}
