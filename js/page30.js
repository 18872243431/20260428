const forensicData = [];
const forensicNames = ['数据泄露取证', '异常访问取证', '恶意操作取证', '权限变更取证'];
const events = ['事件001', '事件002', '事件003', '事件004'];
const analysts = ['张三', '李四', '王五', '赵六'];
const statuses = ['已完成', '进行中', '待启动'];

for (let i = 1; i <= 168; i++) {
    const id = 'FORENSIC' + String(i).padStart(4, '0');
    const name = forensicNames[Math.floor(Math.random() * forensicNames.length)] + (i > 30 ? '-' + i : '');
    const event = events[Math.floor(Math.random() * events.length)];
    const analyst = analysts[Math.floor(Math.random() * analysts.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    forensicData.push({ id, name, event, analyst, time, status });
}
window.forensicData = forensicData;

let forensicCurrentPage = 1;
const forensicPageSize = 10;
let filteredForensicData = [...window.forensicData];

function updateForensicStats() {
    const totalCount = forensicData.length;
    const completed = forensicData.filter(item => item.status === '已完成').length;
    const inProgress = forensicData.filter(item => item.status === '进行中').length;
    const reported = Math.floor(completed * 0.9);
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = completed;
        statCards[2].querySelector('.stat-value').textContent = inProgress;
        statCards[3].querySelector('.stat-value').textContent = reported;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderForensicTable();
    updateForensicStats();
});

function renderForensicTable() {
    const tbody = document.getElementById('forensicTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (forensicCurrentPage - 1) * forensicPageSize;
    const end = start + forensicPageSize;
    const pageData = filteredForensicData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' ? 'status-active' : (item.status === '进行中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.event}</td>
                <td>${item.analyst}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewForensic('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editForensic('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteForensic('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateForensicPagination();
}

function updateForensicPagination() {
    const totalPages = Math.ceil(filteredForensicData.length / forensicPageSize) || 1;
    const pageNumbersContainer = document.getElementById('forensicPageNumbers');
    const totalPagesDisplay = document.getElementById('forensicTotalPagesDisplay');
    const prevBtn = document.getElementById('prevForensicBtn');
    const nextBtn = document.getElementById('nextForensicBtn');
    const pageRange = document.getElementById('forensicPageRange');
    totalPagesDisplay.textContent = filteredForensicData.length;
    const startItem = (forensicCurrentPage - 1) * forensicPageSize + 1;
    const endItem = Math.min(forensicCurrentPage * forensicPageSize, filteredForensicData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = forensicCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = forensicCurrentPage === totalPages;
    let startPage = Math.max(1, forensicCurrentPage - 2);
    let endPage = Math.min(totalPages, forensicCurrentPage + 2);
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
            firstBtn.onclick = () => goToForensicPage(1);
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
            pageBtn.className = `page-number ${i === forensicCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToForensicPage(i);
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

function searchForensic() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredForensicData = [...window.forensicData];
    } else {
        filteredForensicData = window.forensicData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.analyst.toLowerCase().includes(searchValue)
        );
    }
    forensicCurrentPage = 1;
    renderForensicTable();
}

function filterForensic() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.forensicData] : window.forensicData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.analyst.toLowerCase().includes(searchValue)
    );
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredForensicData = tempData;
    forensicCurrentPage = 1;
    renderForensicTable();
}

function changeForensicPage(direction) {
    const totalPages = Math.ceil(filteredForensicData.length / forensicPageSize);
    if (direction === 'prev' && forensicCurrentPage > 1) forensicCurrentPage--;
    else if (direction === 'next' && forensicCurrentPage < totalPages) forensicCurrentPage++;
    renderForensicTable();
}

function goToForensicPage(page) {
    const totalPages = Math.ceil(filteredForensicData.length / forensicPageSize);
    if (page >= 1 && page <= totalPages) {
        forensicCurrentPage = page;
        renderForensicTable();
    }
}

function jumpToForensicPage() {
    const jumpInput = document.getElementById('forensicJumpToPage');
    const totalPages = Math.ceil(filteredForensicData.length / forensicPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToForensicPage(page);
    jumpInput.value = '';
}

function showForensicModal(type) {
    const modal = document.getElementById('forensicModal');
    const title = document.getElementById('forensicModalTitle');
    title.textContent = type === 'add' ? '新增取证' : '编辑取证';
    document.getElementById('forensicForm').reset();
    modal.style.display = 'block';
}

function closeForensicModal() {
    document.getElementById('forensicModal').style.display = 'none';
}

function saveForensic() {
    const name = document.getElementById('forensicName').value;
    const event = document.getElementById('forensicEvent').value;
    const analyst = document.getElementById('forensicAnalyst').value;
    if (!name || !event || !analyst) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newForensic = {
        id: 'FORENSIC' + String(forensicData.length + 1).padStart(4, '0'),
        name, event, analyst,
        time: new Date().toLocaleString('zh-CN'),
        status: '待启动'
    };
    forensicData.unshift(newForensic);
    filteredForensicData = [...forensicData];
    renderForensicTable();
    updateForensicStats();
    closeForensicModal();
    NotificationSystem.success('保存成功', '取证已成功创建！');
}

function viewForensic(id) {
    const forensic = forensicData.find(item => item.id === id);
    if (forensic) {
        const content = `<div class="detail-section"><h4>取证详情</h4><table class="detail-table">
            <tr><td>取证编号</td><td>${forensic.id}</td></tr>
            <tr><td>案件名称</td><td>${forensic.name}</td></tr>
            <tr><td>关联事件</td><td>${forensic.event}</td></tr>
            <tr><td>分析人员</td><td>${forensic.analyst}</td></tr>
            <tr><td>开始时间</td><td>${forensic.time}</td></tr>
            <tr><td>状态</td><td>${forensic.status}</td></tr>
        </table></div>`;
        document.getElementById('forensicDetailContent').innerHTML = content;
        document.getElementById('forensicDetailModal').style.display = 'block';
    }
}

function closeForensicDetailModal() {
    document.getElementById('forensicDetailModal').style.display = 'none';
}

function editForensic(id) {
    showForensicModal('edit');
    const forensic = forensicData.find(item => item.id === id);
    if (forensic) {
        document.getElementById('forensicName').value = forensic.name;
        document.getElementById('forensicEvent').value = forensic.event;
        document.getElementById('forensicAnalyst').value = forensic.analyst;
    }
}

function deleteForensic(id) {
    if (confirm('确定要删除该取证吗？')) {
        const index = forensicData.findIndex(item => item.id === id);
        if (index > -1) {
            forensicData.splice(index, 1);
            filteredForensicData = [...forensicData];
            renderForensicTable();
            updateForensicStats();
            NotificationSystem.success('删除成功', '取证已成功删除！');
        }
    }
}

function exportForensic() {
    const data = getSelectedRows(window.forensicData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.event, item.analyst, item.time, item.status]),
        ['取证编号', '案件名称', '关联事件', '分析人员', '开始时间', '状态'],
        [{wch:20},{wch:28},{wch:12},{wch:12},{wch:18},{wch:10}],
        '取证分析报告', '取证分析报告'
    );
}

function toggleSelectAllForensic() {
    const selectAll = document.getElementById('selectAllForensic');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const forensicModal = document.getElementById('forensicModal');
    const forensicDetailModal = document.getElementById('forensicDetailModal');
    if (event.target === forensicModal) closeForensicModal();
    if (event.target === forensicDetailModal) closeForensicDetailModal();
}