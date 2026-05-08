const externalData = [];
const externalTypes = ['流量监测', '行为分析', '风险预警', '事件处置'];
const externalEnterprises = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const externalLevels = ['高', '中', '低'];
const externalStatuses = ['监测中', '已完成', '预警中', '已处置'];
const externalNames = ['出口流量监测任务', '用户行为分析任务', '数据泄露预警任务', '安全事件处置任务', '网络流量分析任务', '异常行为监测任务', '风险数据预警任务', '违规事件处置任务'];

for (let i = 1; i <= 186; i++) {
    const id = 'EXT' + String(i).padStart(4, '0');
    const name = externalNames[Math.floor(Math.random() * externalNames.length)] + (i > 50 ? '-' + i : '');
    const type = externalTypes[Math.floor(Math.random() * externalTypes.length)];
    const enterprise = externalEnterprises[Math.floor(Math.random() * externalEnterprises.length)];
    const level = externalLevels[Math.floor(Math.random() * externalLevels.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const status = externalStatuses[Math.floor(Math.random() * externalStatuses.length)];
    externalData.push({ id, name, type, enterprise, level, time, status });
}
window.externalData = externalData;

let externalCurrentPage = 1;
const externalPageSize = 10;
let filteredExternalData = [...window.externalData];

document.addEventListener('DOMContentLoaded', function() { renderExternalTable(); });

function renderExternalTable() {
    const tbody = document.getElementById('externalTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (externalCurrentPage - 1) * externalPageSize;
    const end = start + externalPageSize;
    const pageData = filteredExternalData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' || item.status === '已处置' ? 'status-active' : (item.status === '监测中' || item.status === '预警中' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.enterprise}</td><td>${item.time}</td><td><span class="status-badge ${item.level === '高' ? 'status-inactive' : (item.level === '中' ? 'status-pending' : 'status-active')}">${item.level}</span></td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewExternal('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editExternal('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteExternal('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateExternalPagination();
}

function updateExternalPagination() {
    const totalPages = Math.ceil(filteredExternalData.length / externalPageSize) || 1;
    const pageNumbersContainer = document.getElementById('externalPageNumbers');
    const totalPagesDisplay = document.getElementById('externalTotalPagesDisplay');
    const prevBtn = document.getElementById('prevExternalBtn');
    const nextBtn = document.getElementById('nextExternalBtn');
    const pageRange = document.getElementById('externalPageRange');
    totalPagesDisplay.textContent = filteredExternalData.length;
    const startItem = (externalCurrentPage - 1) * externalPageSize + 1;
    const endItem = Math.min(externalCurrentPage * externalPageSize, filteredExternalData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = externalCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = externalCurrentPage === totalPages;
    let startPage = Math.max(1, externalCurrentPage - 2);
    let endPage = Math.min(totalPages, externalCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToExternalPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === externalCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToExternalPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchExternal() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredExternalData = [...window.externalData]; else filteredExternalData = window.externalData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.enterprise.toLowerCase().includes(searchValue)); externalCurrentPage = 1; renderExternalTable(); }
function filterExternal() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.externalData] : window.externalData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.enterprise.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredExternalData = tempData; externalCurrentPage = 1; renderExternalTable(); }
function changeExternalPage(direction) { const totalPages = Math.ceil(filteredExternalData.length / externalPageSize); if (direction === 'prev' && externalCurrentPage > 1) externalCurrentPage--; else if (direction === 'next' && externalCurrentPage < totalPages) externalCurrentPage++; renderExternalTable(); }
function goToExternalPage(page) { const totalPages = Math.ceil(filteredExternalData.length / externalPageSize); if (page >= 1 && page <= totalPages) { externalCurrentPage = page; renderExternalTable(); } }
function jumpToExternalPage() { const jumpInput = document.getElementById('externalJumpToPage'); const totalPages = Math.ceil(filteredExternalData.length / externalPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToExternalPage(page); jumpInput.value = ''; }
function showExternalModal(type) { document.getElementById('externalModalTitle').textContent = type === 'add' ? '新增任务' : '编辑任务'; document.getElementById('externalForm').reset(); document.getElementById('externalModal').style.display = 'block'; }
function closeExternalModal() { document.getElementById('externalModal').style.display = 'none'; }
function saveExternal() { const name = document.getElementById('externalName').value; const type = document.getElementById('externalType').value; const enterprise = document.getElementById('externalEnterprise').value; const level = document.getElementById('externalLevel').value; if (!name || !type || !enterprise || !level) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newExternal = { id: 'EXT' + String(externalData.length + 1).padStart(4, '0'), name, type, enterprise, level, time: new Date().toISOString().split('T')[0], status: '监测中' }; externalData.unshift(newExternal); filteredExternalData = [...externalData]; renderExternalTable(); closeExternalModal(); NotificationSystem.success('保存成功', '任务已成功创建！'); }
function viewExternal(id) { const item = externalData.find(d => d.id === id); if (item) { document.getElementById('externalDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>任务编号</td><td>${item.id}</td></tr><tr><td>任务名称</td><td>${item.name}</td></tr><tr><td>任务类型</td><td>${item.type}</td></tr><tr><td>监测企业</td><td>${item.enterprise}</td></tr><tr><td>开始时间</td><td>${item.time}</td></tr><tr><td>风险等级</td><td>${item.level}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('externalDetailModal').style.display = 'block'; } }
function closeExternalDetailModal() { document.getElementById('externalDetailModal').style.display = 'none'; }
function editExternal(id) { showExternalModal('edit'); const item = externalData.find(d => d.id === id); if (item) { document.getElementById('externalName').value = item.name; document.getElementById('externalType').value = item.type; document.getElementById('externalEnterprise').value = item.enterprise; document.getElementById('externalLevel').value = item.level; } }
function deleteExternal(id) { if (confirm('确定要删除该任务吗？')) { const index = externalData.findIndex(item => item.id === id); if (index > -1) { externalData.splice(index, 1); filteredExternalData = [...externalData]; renderExternalTable(); NotificationSystem.success('删除成功', '任务已成功删除！'); } } }
function exportExternal() { const data = getSelectedRows(window.externalData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.enterprise, item.level, item.time, item.status]), ['任务编号', '任务名称', '任务类型', '监测企业', '风险等级', '开始时间', '状态'], [{wch:14},{wch:20},{wch:12},{wch:15},{wch:10},{wch:12},{wch:10}], '外部监测报告', '外部监测报告'); }
function toggleSelectAllExternal() { const selectAll = document.getElementById('selectAllExternal'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('externalModal')) closeExternalModal(); if (event.target === document.getElementById('externalDetailModal')) closeExternalDetailModal(); }
