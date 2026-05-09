const apiData = [];
const apiNames = ['数据资产上报接口', '风险事件上报接口', '安全状态查询接口', '指令接收接口', '数据同步接口', '统计数据上报接口', '日志上传接口'];
const types = ['数据上报', '数据查询', '指令接收'];
const statuses = ['正常', '异常', '停用'];

for (let i = 1; i <= 167; i++) {
    const id = 'API' + String(i).padStart(4, '0');
    const name = apiNames[Math.floor(Math.random() * apiNames.length)] + (i > 30 ? '-' + i : '');
    const url = `/api/v${Math.floor(Math.random() * 3) + 1}/${['data', 'risk', 'status', 'cmd', 'sync'][Math.floor(Math.random() * 5)]}`;
    const type = types[Math.floor(Math.random() * types.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = Math.random() > 0.2 ? '正常' : (Math.random() > 0.5 ? '异常' : '停用');
    apiData.push({ id, name, url, type, time, status });
}
window.apiData = apiData;

let apiCurrentPage = 1;
const apiPageSize = 10;
let filteredApiData = [...window.apiData];

function updateApiStats() {
    const totalCount = apiData.length;
    const normal = apiData.filter(item => item.status === '正常').length;
    const abnormal = apiData.filter(item => item.status === '异常').length;
    const disabled = apiData.filter(item => item.status === '停用').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = normal;
        statCards[2].querySelector('.stat-value').textContent = abnormal;
        statCards[3].querySelector('.stat-value').textContent = disabled;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderApiTable();
    updateApiStats();
});

function renderApiTable() {
    const tbody = document.getElementById('apiTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (apiCurrentPage - 1) * apiPageSize;
    const end = start + apiPageSize;
    const pageData = filteredApiData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '正常' ? 'status-active' : (item.status === '异常' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.url}</td>
                <td>${item.type}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewApi('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editApi('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteApi('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateApiPagination();
}

function updateApiPagination() {
    const totalPages = Math.ceil(filteredApiData.length / apiPageSize) || 1;
    const pageNumbersContainer = document.getElementById('apiPageNumbers');
    const totalPagesDisplay = document.getElementById('apiTotalPagesDisplay');
    const prevBtn = document.getElementById('prevApiBtn');
    const nextBtn = document.getElementById('nextApiBtn');
    const pageRange = document.getElementById('apiPageRange');
    totalPagesDisplay.textContent = filteredApiData.length;
    const startItem = (apiCurrentPage - 1) * apiPageSize + 1;
    const endItem = Math.min(apiCurrentPage * apiPageSize, filteredApiData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = apiCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = apiCurrentPage === totalPages;
    let startPage = Math.max(1, apiCurrentPage - 2);
    let endPage = Math.min(totalPages, apiCurrentPage + 2);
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
            firstBtn.onclick = () => goToApiPage(1);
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
            pageBtn.className = `page-number ${i === apiCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToApiPage(i);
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

function searchApi() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredApiData = [...window.apiData];
    } else {
        filteredApiData = window.apiData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.url.toLowerCase().includes(searchValue)
        );
    }
    apiCurrentPage = 1;
    renderApiTable();
}

function filterApi() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.apiData] : window.apiData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.url.toLowerCase().includes(searchValue)
    );
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredApiData = tempData;
    apiCurrentPage = 1;
    renderApiTable();
}

function changeApiPage(direction) {
    const totalPages = Math.ceil(filteredApiData.length / apiPageSize);
    if (direction === 'prev' && apiCurrentPage > 1) apiCurrentPage--;
    else if (direction === 'next' && apiCurrentPage < totalPages) apiCurrentPage++;
    renderApiTable();
}

function goToApiPage(page) {
    const totalPages = Math.ceil(filteredApiData.length / apiPageSize);
    if (page >= 1 && page <= totalPages) {
        apiCurrentPage = page;
        renderApiTable();
    }
}

function jumpToApiPage() {
    const jumpInput = document.getElementById('apiJumpToPage');
    const totalPages = Math.ceil(filteredApiData.length / apiPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToApiPage(page);
    jumpInput.value = '';
}

function showApiModal(type) {
    const modal = document.getElementById('apiModal');
    const title = document.getElementById('apiModalTitle');
    title.textContent = type === 'add' ? '新增接口' : '编辑接口';
    document.getElementById('apiForm').reset();
    modal.style.display = 'block';
}

function closeApiModal() {
    document.getElementById('apiModal').style.display = 'none';
}

function saveApi() {
    const name = document.getElementById('apiName').value;
    const url = document.getElementById('apiUrl').value;
    const type = document.getElementById('apiType').value;
    if (!name || !url || !type) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newApi = {
        id: 'API' + String(apiData.length + 1).padStart(4, '0'),
        name, url, type,
        time: new Date().toLocaleString('zh-CN'),
        status: '正常'
    };
    apiData.unshift(newApi);
    filteredApiData = [...apiData];
    renderApiTable();
    updateApiStats();
    closeApiModal();
    NotificationSystem.success('保存成功', '接口已成功创建！');
}

function viewApi(id) {
    const api = apiData.find(item => item.id === id);
    if (api) {
        const content = `<div class="detail-section"><h4>接口详情</h4><table class="detail-table">
            <tr><td>接口编号</td><td>${api.id}</td></tr>
            <tr><td>接口名称</td><td>${api.name}</td></tr>
            <tr><td>接口地址</td><td>${api.url}</td></tr>
            <tr><td>接口类型</td><td>${api.type}</td></tr>
            <tr><td>创建时间</td><td>${api.time}</td></tr>
            <tr><td>状态</td><td>${api.status}</td></tr>
        </table></div>`;
        document.getElementById('apiDetailContent').innerHTML = content;
        document.getElementById('apiDetailModal').style.display = 'block';
    }
}

function closeApiDetailModal() {
    document.getElementById('apiDetailModal').style.display = 'none';
}

function editApi(id) {
    showApiModal('edit');
    const api = apiData.find(item => item.id === id);
    if (api) {
        document.getElementById('apiName').value = api.name;
        document.getElementById('apiUrl').value = api.url;
        document.getElementById('apiType').value = api.type;
    }
}

function deleteApi(id) {
    if (confirm('确定要删除该接口吗？')) {
        const index = apiData.findIndex(item => item.id === id);
        if (index > -1) {
            apiData.splice(index, 1);
            filteredApiData = [...apiData];
            renderApiTable();
            updateApiStats();
            NotificationSystem.success('删除成功', '接口已成功删除！');
        }
    }
}

function exportApi() {
    const data = getSelectedRows(window.apiData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.url, item.type, item.time, item.status]),
        ['接口编号', '接口名称', '接口地址', '接口类型', '创建时间', '状态'],
        [{wch:14},{wch:28},{wch:32},{wch:12},{wch:18},{wch:10}],
        '接口管理报告', '接口管理报告'
    );
}

function toggleSelectAllApi() {
    const selectAll = document.getElementById('selectAllApi');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const apiModal = document.getElementById('apiModal');
    const apiDetailModal = document.getElementById('apiDetailModal');
    if (event.target === apiModal) closeApiModal();
    if (event.target === apiDetailModal) closeApiDetailModal();
}