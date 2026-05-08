const classificationData = [];
const levels = ['核心数据', '重要数据', '一般数据', '公开数据'];
const categories = ['个人信息', '业务数据', '系统数据'];
const classificationStatuses = ['已生效', '待审核', '已停用'];
const classificationNames = ['用户身份标识分类', '交易数据分类', '日志信息分类', '客户资料分类', '财务数据分类', '产品信息分类', '员工档案分类', '合同数据分类', '研发数据分类', '运营数据分类'];

for (let i = 1; i <= 182; i++) {
    const id = 'CLS' + String(i).padStart(4, '0');
    const name = classificationNames[Math.floor(Math.random() * classificationNames.length)] + (i > 50 ? '-' + i : '');
    const level = levels[Math.floor(Math.random() * levels.length)];
    const category = categories[Math.floor(Math.random() * categories.length)];
    const rules = '规则' + Math.floor(Math.random() * 100 + 1);
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const status = classificationStatuses[Math.floor(Math.random() * classificationStatuses.length)];
    classificationData.push({ id, name, level, category, rules, time, status });
}
window.classificationData = classificationData;

let classificationCurrentPage = 1;
const classificationPageSize = 10;
let filteredClassificationData = [...window.classificationData];

document.addEventListener('DOMContentLoaded', function() {
    renderClassificationTable();
});

function renderClassificationTable() {
    const tbody = document.getElementById('classificationTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (classificationCurrentPage - 1) * classificationPageSize;
    const end = start + classificationPageSize;
    const pageData = filteredClassificationData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已生效' ? 'status-active' : (item.status === '待审核' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.level}</td>
                <td>${item.category}</td>
                <td>${item.rules}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewClassification('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editClassification('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteClassification('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateClassificationPagination();
}

function updateClassificationPagination() {
    const totalPages = Math.ceil(filteredClassificationData.length / classificationPageSize) || 1;
    const pageNumbersContainer = document.getElementById('classificationPageNumbers');
    const totalPagesDisplay = document.getElementById('classificationTotalPagesDisplay');
    const prevBtn = document.getElementById('prevClassificationBtn');
    const nextBtn = document.getElementById('nextClassificationBtn');
    const pageRange = document.getElementById('classificationPageRange');
    totalPagesDisplay.textContent = filteredClassificationData.length;
    const startItem = (classificationCurrentPage - 1) * classificationPageSize + 1;
    const endItem = Math.min(classificationCurrentPage * classificationPageSize, filteredClassificationData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = classificationCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = classificationCurrentPage === totalPages;
    let startPage = Math.max(1, classificationCurrentPage - 2);
    let endPage = Math.min(totalPages, classificationCurrentPage + 2);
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
            firstBtn.onclick = () => goToClassificationPage(1);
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
            pageBtn.className = `page-number ${i === classificationCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToClassificationPage(i);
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

function searchClassification() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') filteredClassificationData = [...window.classificationData];
    else filteredClassificationData = window.classificationData.filter(item =>
        item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) ||
        item.level.toLowerCase().includes(searchValue) || item.category.toLowerCase().includes(searchValue)
    );
    classificationCurrentPage = 1;
    renderClassificationTable();
}

function filterClassification() {
    const levelFilter = document.getElementById('levelFilter').value;
    const categoryFilter = document.getElementById('categoryFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.classificationData] : window.classificationData.filter(item =>
        item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) ||
        item.level.toLowerCase().includes(searchValue) || item.category.toLowerCase().includes(searchValue)
    );
    if (levelFilter) tempData = tempData.filter(item => item.level === levelFilter);
    if (categoryFilter) tempData = tempData.filter(item => item.category === categoryFilter);
    filteredClassificationData = tempData;
    classificationCurrentPage = 1;
    renderClassificationTable();
}

function changeClassificationPage(direction) {
    const totalPages = Math.ceil(filteredClassificationData.length / classificationPageSize);
    if (direction === 'prev' && classificationCurrentPage > 1) classificationCurrentPage--;
    else if (direction === 'next' && classificationCurrentPage < totalPages) classificationCurrentPage++;
    renderClassificationTable();
}

function goToClassificationPage(page) {
    const totalPages = Math.ceil(filteredClassificationData.length / classificationPageSize);
    if (page >= 1 && page <= totalPages) { classificationCurrentPage = page; renderClassificationTable(); }
}

function jumpToClassificationPage() {
    const jumpInput = document.getElementById('classificationJumpToPage');
    const totalPages = Math.ceil(filteredClassificationData.length / classificationPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages));
    goToClassificationPage(page); jumpInput.value = '';
}

function showClassificationModal(type) {
    document.getElementById('classificationModalTitle').textContent = type === 'add' ? '新增分类' : '编辑分类';
    document.getElementById('classificationForm').reset();
    document.getElementById('classificationModal').style.display = 'block';
}

function closeClassificationModal() { document.getElementById('classificationModal').style.display = 'none'; }

function saveClassification() {
    const name = document.getElementById('classificationName').value;
    const level = document.getElementById('classificationLevel').value;
    const category = document.getElementById('classificationCategory').value;
    if (!name || !level || !category) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; }
    const newClassification = {
        id: 'CLS' + String(classificationData.length + 1).padStart(4, '0'),
        name, level, category, rules: '规则' + Math.floor(Math.random() * 100 + 1),
        time: new Date().toISOString().split('T')[0], status: '待审核'
    };
    classificationData.unshift(newClassification);
    filteredClassificationData = [...classificationData];
    renderClassificationTable(); closeClassificationModal();
    NotificationSystem.success('保存成功', '分类已成功创建！');
}

function viewClassification(id) {
    const item = classificationData.find(d => d.id === id);
    if (item) {
        document.getElementById('classificationDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table">
            <tr><td>分类编号</td><td>${item.id}</td></tr><tr><td>分类名称</td><td>${item.name}</td></tr>
            <tr><td>数据级别</td><td>${item.level}</td></tr><tr><td>数据类别</td><td>${item.category}</td></tr>
            <tr><td>特征规则</td><td>${item.rules}</td></tr><tr><td>更新时间</td><td>${item.time}</td></tr>
            <tr><td>状态</td><td>${item.status}</td></tr></table></div>`;
        document.getElementById('classificationDetailModal').style.display = 'block';
    }
}

function closeClassificationDetailModal() { document.getElementById('classificationDetailModal').style.display = 'none'; }

function editClassification(id) {
    showClassificationModal('edit');
    const item = classificationData.find(d => d.id === id);
    if (item) {
        document.getElementById('classificationName').value = item.name;
        document.getElementById('classificationLevel').value = item.level;
        document.getElementById('classificationCategory').value = item.category;
    }
}

function deleteClassification(id) {
    if (confirm('确定要删除该分类吗？')) {
        const index = classificationData.findIndex(item => item.id === id);
        if (index > -1) { classificationData.splice(index, 1); filteredClassificationData = [...classificationData]; renderClassificationTable(); NotificationSystem.success('删除成功', '分类已成功删除！'); }
    }
}

function exportClassification() {
    const data = getSelectedRows(window.classificationData || []);
    if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; }
    downloadExcel(data.map(item => [item.id, item.name, item.level, item.category, item.rules, item.time, item.status]),
        ['分类编号', '分类名称', '数据级别', '数据类别', '特征规则', '更新时间', '状态'],
        [{wch:14},{wch:20},{wch:12},{wch:12},{wch:12},{wch:12},{wch:10}], '分类报告', '分类报告');
}

function toggleSelectAllClassification() {
    const selectAll = document.getElementById('selectAllClassification');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    if (event.target === document.getElementById('classificationModal')) closeClassificationModal();
    if (event.target === document.getElementById('classificationDetailModal')) closeClassificationDetailModal();
}
