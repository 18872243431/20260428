const traceData = [];
const traceNames = ['数据泄露溯源', '异常访问溯源', '权限变更溯源', '敏感操作溯源', '系统入侵溯源', '网络攻击溯源', '数据篡改溯源', '账户异常溯源'];
const targets = ['用户信息数据库', '业务日志系统', '客户数据平台', '交易记录存储', '员工档案系统', '产品数据库'];
const statuses = ['待执行', '进行中', '已完成'];

for (let i = 1; i <= 156; i++) {
    const id = 'TRACE' + String(i).padStart(4, '0');
    const name = traceNames[Math.floor(Math.random() * traceNames.length)] + (i > 30 ? '-' + i : '');
    const target = targets[Math.floor(Math.random() * targets.length)];
    const ip = `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    traceData.push({ id, name, target, ip, time, status });
}
window.traceData = traceData;

let traceCurrentPage = 1;
const tracePageSize = 10;
let filteredTraceData = [...window.traceData];

function updateTraceStats() {
    const totalCount = traceData.length;
    const inProgress = traceData.filter(item => item.status === '进行中').length;
    const completed = traceData.filter(item => item.status === '已完成').length;
    const located = Math.floor(completed * 0.88);
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = inProgress;
        statCards[2].querySelector('.stat-value').textContent = completed;
        statCards[3].querySelector('.stat-value').textContent = located;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderTraceTable();
    updateTraceStats();
});

function renderTraceTable() {
    const tbody = document.getElementById('traceTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (traceCurrentPage - 1) * tracePageSize;
    const end = start + tracePageSize;
    const pageData = filteredTraceData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' ? 'status-active' : (item.status === '进行中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.target}</td>
                <td>${item.ip}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewTrace('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editTrace('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteTrace('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateTracePagination();
}

function updateTracePagination() {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize) || 1;
    const pageNumbersContainer = document.getElementById('tracePageNumbers');
    const totalPagesDisplay = document.getElementById('traceTotalPagesDisplay');
    const prevBtn = document.getElementById('prevTraceBtn');
    const nextBtn = document.getElementById('nextTraceBtn');
    const pageRange = document.getElementById('tracePageRange');
    totalPagesDisplay.textContent = filteredTraceData.length;
    const startItem = (traceCurrentPage - 1) * tracePageSize + 1;
    const endItem = Math.min(traceCurrentPage * tracePageSize, filteredTraceData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = traceCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = traceCurrentPage === totalPages;
    let startPage = Math.max(1, traceCurrentPage - 2);
    let endPage = Math.min(totalPages, traceCurrentPage + 2);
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
            firstBtn.onclick = () => goToTracePage(1);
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
            pageBtn.className = `page-number ${i === traceCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToTracePage(i);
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

function searchTrace() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredTraceData = [...window.traceData];
    } else {
        filteredTraceData = window.traceData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.ip.toLowerCase().includes(searchValue) ||
            item.target.toLowerCase().includes(searchValue)
        );
    }
    traceCurrentPage = 1;
    renderTraceTable();
}

function filterTrace() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.traceData] : window.traceData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.ip.toLowerCase().includes(searchValue) ||
        item.target.toLowerCase().includes(searchValue)
    );
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredTraceData = tempData;
    traceCurrentPage = 1;
    renderTraceTable();
}

function changeTracePage(direction) {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    if (direction === 'prev' && traceCurrentPage > 1) traceCurrentPage--;
    else if (direction === 'next' && traceCurrentPage < totalPages) traceCurrentPage++;
    renderTraceTable();
}

function goToTracePage(page) {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    if (page >= 1 && page <= totalPages) {
        traceCurrentPage = page;
        renderTraceTable();
    }
}

function jumpToTracePage() {
    const jumpInput = document.getElementById('traceJumpToPage');
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToTracePage(page);
    jumpInput.value = '';
}

function showTraceModal(type) {
    const modal = document.getElementById('traceModal');
    const title = document.getElementById('traceModalTitle');
    title.textContent = type === 'add' ? '新建溯源任务' : '编辑溯源任务';
    document.getElementById('traceForm').reset();
    modal.style.display = 'block';
}

function closeTraceModal() {
    document.getElementById('traceModal').style.display = 'none';
}

function saveTrace() {
    const name = document.getElementById('traceName').value;
    const target = document.getElementById('traceTarget').value;
    const ip = document.getElementById('traceIP').value;
    if (!name || !target || !ip) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newTrace = {
        id: 'TRACE' + String(traceData.length + 1).padStart(4, '0'),
        name, target, ip,
        time: new Date().toLocaleString('zh-CN'),
        status: '待执行'
    };
    traceData.unshift(newTrace);
    filteredTraceData = [...traceData];
    renderTraceTable();
    updateTraceStats();
    closeTraceModal();
    NotificationSystem.success('保存成功', '溯源任务已成功创建！');
}

function viewTrace(id) {
    const trace = traceData.find(item => item.id === id);
    if (trace) {
        const content = `<div class="detail-section"><h4>溯源任务详情</h4><table class="detail-table">
            <tr><td>任务编号</td><td>${trace.id}</td></tr>
            <tr><td>任务名称</td><td>${trace.name}</td></tr>
            <tr><td>溯源目标</td><td>${trace.target}</td></tr>
            <tr><td>源IP地址</td><td>${trace.ip}</td></tr>
            <tr><td>创建时间</td><td>${trace.time}</td></tr>
            <tr><td>状态</td><td>${trace.status}</td></tr>
        </table></div>`;
        document.getElementById('traceDetailContent').innerHTML = content;
        document.getElementById('traceDetailModal').style.display = 'block';
    }
}

function closeTraceDetailModal() {
    document.getElementById('traceDetailModal').style.display = 'none';
}

function editTrace(id) {
    showTraceModal('edit');
    const trace = traceData.find(item => item.id === id);
    if (trace) {
        document.getElementById('traceName').value = trace.name;
        document.getElementById('traceTarget').value = trace.target;
        document.getElementById('traceIP').value = trace.ip;
    }
}

function deleteTrace(id) {
    if (confirm('确定要删除该溯源任务吗？')) {
        const index = traceData.findIndex(item => item.id === id);
        if (index > -1) {
            traceData.splice(index, 1);
            filteredTraceData = [...traceData];
            renderTraceTable();
            updateTraceStats();
            NotificationSystem.success('删除成功', '溯源任务已成功删除！');
        }
    }
}

function exportTrace() {
    const data = getSelectedRows(window.traceData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.target, item.ip, item.time, item.status]),
        ['任务编号', '任务名称', '溯源目标', '源IP地址', '创建时间', '状态'],
        [{wch:16},{wch:24},{wch:20},{wch:16},{wch:18},{wch:10}],
        '溯源定位报告', '溯源定位报告'
    );
}

function toggleSelectAllTrace() {
    const selectAll = document.getElementById('selectAllTrace');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const traceModal = document.getElementById('traceModal');
    const traceDetailModal = document.getElementById('traceDetailModal');
    if (event.target === traceModal) closeTraceModal();
    if (event.target === traceDetailModal) closeTraceDetailModal();
}