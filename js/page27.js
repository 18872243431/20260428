const assetData = [];
const assetNames = ['用户信息数据库', '业务日志系统', '客户数据平台', '交易记录存储', '员工档案系统', '产品数据库', '订单管理系统'];
const types = ['数据库', '文件系统', 'API接口'];
const locations = ['192.168.1.100', '192.168.1.101', '192.168.1.102', '192.168.1.103', '192.168.1.104'];

for (let i = 1; i <= 198; i++) {
    const id = 'ASSET' + String(i).padStart(4, '0');
    const name = assetNames[Math.floor(Math.random() * assetNames.length)] + (i > 30 ? '-' + i : '');
    const type = types[Math.floor(Math.random() * types.length)];
    const location = locations[Math.floor(Math.random() * locations.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const sensitive = Math.random() > 0.7 ? '是' : '否';
    assetData.push({ id, name, type, location, time, sensitive });
}
window.assetData = assetData;

let assetCurrentPage = 1;
const assetPageSize = 10;
let filteredAssetData = [...window.assetData];

function updateAssetStats() {
    const totalCount = assetData.length;
    const sensitive = assetData.filter(item => item.sensitive === '是').length;
    const database = assetData.filter(item => item.type === '数据库').length;
    const filesystem = assetData.filter(item => item.type === '文件系统').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = sensitive;
        statCards[2].querySelector('.stat-value').textContent = database;
        statCards[3].querySelector('.stat-value').textContent = filesystem;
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
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let sensitiveClass = item.sensitive === '是' ? 'status-inactive' : 'status-active';
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.location}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${sensitiveClass}">${item.sensitive}</span></td>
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
            item.location.toLowerCase().includes(searchValue)
        );
    }
    assetCurrentPage = 1;
    renderAssetTable();
}

function filterAsset() {
    const typeFilter = document.getElementById('typeFilter').value;
    const sensitiveFilter = document.getElementById('sensitiveFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.assetData] : window.assetData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.location.toLowerCase().includes(searchValue)
    );
    if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter);
    if (sensitiveFilter) tempData = tempData.filter(item => item.sensitive === sensitiveFilter);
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
    const location = document.getElementById('assetLocation').value;
    if (!name || !type || !location) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newAsset = {
        id: 'ASSET' + String(assetData.length + 1).padStart(4, '0'),
        name, type, location,
        time: new Date().toLocaleString('zh-CN'),
        sensitive: '否'
    };
    assetData.unshift(newAsset);
    filteredAssetData = [...assetData];
    renderAssetTable();
    updateAssetStats();
    closeAssetModal();
    NotificationSystem.success('保存成功', '资产已成功创建！');
}

function viewAsset(id) {
    const asset = assetData.find(item => item.id === id);
    if (asset) {
        const content = `<div class="detail-section"><h4>资产详情</h4><table class="detail-table">
            <tr><td>资产编号</td><td>${asset.id}</td></tr>
            <tr><td>资产名称</td><td>${asset.name}</td></tr>
            <tr><td>资产类型</td><td>${asset.type}</td></tr>
            <tr><td>存放位置</td><td>${asset.location}</td></tr>
            <tr><td>识别时间</td><td>${asset.time}</td></tr>
            <tr><td>含敏感数据</td><td>${asset.sensitive}</td></tr>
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
        document.getElementById('assetLocation').value = asset.location;
    }
}

function deleteAsset(id) {
    if (confirm('确定要删除该资产吗？')) {
        const index = assetData.findIndex(item => item.id === id);
        if (index > -1) {
            assetData.splice(index, 1);
            filteredAssetData = [...assetData];
            renderAssetTable();
            updateAssetStats();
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
        data.map(item => [item.id, item.name, item.type, item.location, item.time, item.sensitive]),
        ['资产编号', '资产名称', '资产类型', '存放位置', '识别时间', '含敏感数据'],
        [{wch:16},{wch:28},{wch:12},{wch:18},{wch:18},{wch:12}],
        '数据资产识别报告', '数据资产识别报告'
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