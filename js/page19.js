const internalData = [];
const internalTypes = ['个人信息', '业务数据', '系统数据', '日志数据'];
const internalStages = ['采集', '使用', '存储', '传输', '开放共享', '销毁'];
const internalLevels = ['核心数据', '重要数据', '一般数据'];
const internalStatuses = ['正常', '异常', '待处理'];
const internalNames = ['用户身份数据', '交易记录数据', '系统配置数据', '访问日志数据', '客户资料数据', '产品数据', '财务数据', '员工档案数据', '合同数据', '研发数据'];

for (let i = 1; i <= 178; i++) {
    const id = 'INT' + String(i).padStart(4, '0');
    const name = internalNames[Math.floor(Math.random() * internalNames.length)] + (i > 50 ? '-' + i : '');
    const type = internalTypes[Math.floor(Math.random() * internalTypes.length)];
    const stage = internalStages[Math.floor(Math.random() * internalStages.length)];
    const level = internalLevels[Math.floor(Math.random() * internalLevels.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const status = internalStatuses[Math.floor(Math.random() * internalStatuses.length)];
    internalData.push({ id, name, type, stage, level, time, status });
}
window.internalData = internalData;

let internalCurrentPage = 1;
const internalPageSize = 10;
let filteredInternalData = [...window.internalData];

document.addEventListener('DOMContentLoaded', function() { renderInternalTable(); });

function renderInternalTable() {
    const tbody = document.getElementById('internalTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (internalCurrentPage - 1) * internalPageSize;
    const end = start + internalPageSize;
    const pageData = filteredInternalData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '正常' ? 'status-active' : (item.status === '待处理' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.stage}</td><td>${item.level}</td><td>${item.time}</td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewInternal('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editInternal('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteInternal('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateInternalPagination();
}

function updateInternalPagination() {
    const totalPages = Math.ceil(filteredInternalData.length / internalPageSize) || 1;
    const pageNumbersContainer = document.getElementById('internalPageNumbers');
    const totalPagesDisplay = document.getElementById('internalTotalPagesDisplay');
    const prevBtn = document.getElementById('prevInternalBtn');
    const nextBtn = document.getElementById('nextInternalBtn');
    const pageRange = document.getElementById('internalPageRange');
    totalPagesDisplay.textContent = filteredInternalData.length;
    const startItem = (internalCurrentPage - 1) * internalPageSize + 1;
    const endItem = Math.min(internalCurrentPage * internalPageSize, filteredInternalData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = internalCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = internalCurrentPage === totalPages;
    let startPage = Math.max(1, internalCurrentPage - 2);
    let endPage = Math.min(totalPages, internalCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToInternalPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === internalCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToInternalPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchInternal() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredInternalData = [...window.internalData]; else filteredInternalData = window.internalData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.stage.toLowerCase().includes(searchValue)); internalCurrentPage = 1; renderInternalTable(); }
function filterInternal() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.internalData] : window.internalData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.stage.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredInternalData = tempData; internalCurrentPage = 1; renderInternalTable(); }
function changeInternalPage(direction) { const totalPages = Math.ceil(filteredInternalData.length / internalPageSize); if (direction === 'prev' && internalCurrentPage > 1) internalCurrentPage--; else if (direction === 'next' && internalCurrentPage < totalPages) internalCurrentPage++; renderInternalTable(); }
function goToInternalPage(page) { const totalPages = Math.ceil(filteredInternalData.length / internalPageSize); if (page >= 1 && page <= totalPages) { internalCurrentPage = page; renderInternalTable(); } }
function jumpToInternalPage() { const jumpInput = document.getElementById('internalJumpToPage'); const totalPages = Math.ceil(filteredInternalData.length / internalPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToInternalPage(page); jumpInput.value = ''; }
function showInternalModal(type) { document.getElementById('internalModalTitle').textContent = type === 'add' ? '新增资产' : '编辑资产'; document.getElementById('internalForm').reset(); document.getElementById('internalModal').style.display = 'block'; }
function closeInternalModal() { document.getElementById('internalModal').style.display = 'none'; }
function saveInternal() { const name = document.getElementById('internalName').value; const type = document.getElementById('internalType').value; const stage = document.getElementById('internalStage').value; const level = document.getElementById('internalLevel').value; if (!name || !type || !stage || !level) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newInternal = { id: 'INT' + String(internalData.length + 1).padStart(4, '0'), name, type, stage, level, time: new Date().toISOString().split('T')[0], status: '正常' }; internalData.unshift(newInternal); filteredInternalData = [...internalData]; renderInternalTable(); closeInternalModal(); NotificationSystem.success('保存成功', '资产已成功创建！'); }
function viewInternal(id) { const item = internalData.find(d => d.id === id); if (item) { document.getElementById('internalDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>资产编号</td><td>${item.id}</td></tr><tr><td>资产名称</td><td>${item.name}</td></tr><tr><td>数据类型</td><td>${item.type}</td></tr><tr><td>处理环节</td><td>${item.stage}</td></tr><tr><td>数据级别</td><td>${item.level}</td></tr><tr><td>更新时间</td><td>${item.time}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('internalDetailModal').style.display = 'block'; } }
function closeInternalDetailModal() { document.getElementById('internalDetailModal').style.display = 'none'; }
function editInternal(id) { showInternalModal('edit'); const item = internalData.find(d => d.id === id); if (item) { document.getElementById('internalName').value = item.name; document.getElementById('internalType').value = item.type; document.getElementById('internalStage').value = item.stage; document.getElementById('internalLevel').value = item.level; } }
function deleteInternal(id) { if (confirm('确定要删除该资产吗？')) { const index = internalData.findIndex(item => item.id === id); if (index > -1) { internalData.splice(index, 1); filteredInternalData = [...internalData]; renderInternalTable(); NotificationSystem.success('删除成功', '资产已成功删除！'); } } }
function exportInternal() { const data = getSelectedRows(window.internalData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.stage, item.level, item.time, item.status]), ['资产编号', '资产名称', '数据类型', '处理环节', '数据级别', '更新时间', '状态'], [{wch:14},{wch:20},{wch:12},{wch:12},{wch:12},{wch:12},{wch:10}], '内部资产报告', '内部资产报告'); }
function toggleSelectAllInternal() { const selectAll = document.getElementById('selectAllInternal'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('internalModal')) closeInternalModal(); if (event.target === document.getElementById('internalDetailModal')) closeInternalDetailModal(); }
