const strategyData = [];
const strategyTypes = ['访问控制', '数据加密', '脱敏规则', '审计策略'];
const strategyScopes = ['全集团', '某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业', '某数据中心'];
const strategyStatuses = ['已生效', '待审核', '已过期', '已停用'];
const strategyNames = ['数据库访问控制策略', '敏感数据加密策略', '个人信息脱敏规则', '操作审计策略', '网络访问控制策略', '文件加密策略', '日志脱敏规则', '安全审计策略', '接口访问控制策略', '存储加密策略'];

for (let i = 1; i <= 178; i++) {
    const id = 'STR' + String(i).padStart(4, '0');
    const name = strategyNames[Math.floor(Math.random() * strategyNames.length)] + (i > 50 ? '-' + i : '');
    const type = strategyTypes[Math.floor(Math.random() * strategyTypes.length)];
    const scope = strategyScopes[Math.floor(Math.random() * strategyScopes.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const createTime = `2024-${month}-${day}`;
    const month2 = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day2 = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const effectiveTime = `2024-${month2}-${day2}`;
    const status = strategyStatuses[Math.floor(Math.random() * strategyStatuses.length)];
    strategyData.push({ id, name, type, scope, createTime, effectiveTime, status });
}
window.strategyData = strategyData;

let strategyCurrentPage = 1;
const strategyPageSize = 10;
let filteredStrategyData = [...window.strategyData];

document.addEventListener('DOMContentLoaded', function() { renderStrategyTable(); });

function renderStrategyTable() {
    const tbody = document.getElementById('strategyTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (strategyCurrentPage - 1) * strategyPageSize;
    const end = start + strategyPageSize;
    const pageData = filteredStrategyData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '已生效' ? 'status-active' : (item.status === '待审核' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.scope}</td><td>${item.createTime}</td><td>${item.effectiveTime}</td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewStrategy('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editStrategy('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteStrategy('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateStrategyPagination();
}

function updateStrategyPagination() {
    const totalPages = Math.ceil(filteredStrategyData.length / strategyPageSize) || 1;
    const pageNumbersContainer = document.getElementById('strategyPageNumbers');
    const totalPagesDisplay = document.getElementById('strategyTotalPagesDisplay');
    const prevBtn = document.getElementById('prevStrategyBtn');
    const nextBtn = document.getElementById('nextStrategyBtn');
    const pageRange = document.getElementById('strategyPageRange');
    totalPagesDisplay.textContent = filteredStrategyData.length;
    const startItem = (strategyCurrentPage - 1) * strategyPageSize + 1;
    const endItem = Math.min(strategyCurrentPage * strategyPageSize, filteredStrategyData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = strategyCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = strategyCurrentPage === totalPages;
    let startPage = Math.max(1, strategyCurrentPage - 2);
    let endPage = Math.min(totalPages, strategyCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToStrategyPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === strategyCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToStrategyPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchStrategy() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredStrategyData = [...window.strategyData]; else filteredStrategyData = window.strategyData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.scope.toLowerCase().includes(searchValue)); strategyCurrentPage = 1; renderStrategyTable(); }
function filterStrategy() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.strategyData] : window.strategyData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.scope.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredStrategyData = tempData; strategyCurrentPage = 1; renderStrategyTable(); }
function changeStrategyPage(direction) { const totalPages = Math.ceil(filteredStrategyData.length / strategyPageSize); if (direction === 'prev' && strategyCurrentPage > 1) strategyCurrentPage--; else if (direction === 'next' && strategyCurrentPage < totalPages) strategyCurrentPage++; renderStrategyTable(); }
function goToStrategyPage(page) { const totalPages = Math.ceil(filteredStrategyData.length / strategyPageSize); if (page >= 1 && page <= totalPages) { strategyCurrentPage = page; renderStrategyTable(); } }
function jumpToStrategyPage() { const jumpInput = document.getElementById('strategyJumpToPage'); const totalPages = Math.ceil(filteredStrategyData.length / strategyPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToStrategyPage(page); jumpInput.value = ''; }
function showStrategyModal(type) { document.getElementById('strategyModalTitle').textContent = type === 'add' ? '新增策略' : '编辑策略'; document.getElementById('strategyForm').reset(); document.getElementById('strategyModal').style.display = 'block'; }
function closeStrategyModal() { document.getElementById('strategyModal').style.display = 'none'; }
function saveStrategy() { const name = document.getElementById('strategyName').value; const type = document.getElementById('strategyType').value; const scope = document.getElementById('strategyScope').value; if (!name || !type || !scope) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newStrategy = { id: 'STR' + String(strategyData.length + 1).padStart(4, '0'), name, type, scope, createTime: new Date().toISOString().split('T')[0], effectiveTime: new Date().toISOString().split('T')[0], status: '待审核' }; strategyData.unshift(newStrategy); filteredStrategyData = [...strategyData]; renderStrategyTable(); closeStrategyModal(); NotificationSystem.success('保存成功', '策略已成功创建！'); }
function viewStrategy(id) { const item = strategyData.find(d => d.id === id); if (item) { document.getElementById('strategyDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>策略编号</td><td>${item.id}</td></tr><tr><td>策略名称</td><td>${item.name}</td></tr><tr><td>策略类型</td><td>${item.type}</td></tr><tr><td>适用范围</td><td>${item.scope}</td></tr><tr><td>创建时间</td><td>${item.createTime}</td></tr><tr><td>生效时间</td><td>${item.effectiveTime}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('strategyDetailModal').style.display = 'block'; } }
function closeStrategyDetailModal() { document.getElementById('strategyDetailModal').style.display = 'none'; }
function editStrategy(id) { showStrategyModal('edit'); const item = strategyData.find(d => d.id === id); if (item) { document.getElementById('strategyName').value = item.name; document.getElementById('strategyType').value = item.type; document.getElementById('strategyScope').value = item.scope; } }
function deleteStrategy(id) { if (confirm('确定要删除该策略吗？')) { const index = strategyData.findIndex(item => item.id === id); if (index > -1) { strategyData.splice(index, 1); filteredStrategyData = [...strategyData]; renderStrategyTable(); NotificationSystem.success('删除成功', '策略已成功删除！'); } } }
function exportStrategy() { const data = getSelectedRows(window.strategyData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.scope, item.createTime, item.effectiveTime, item.status]), ['策略编号', '策略名称', '策略类型', '适用范围', '创建时间', '生效时间', '状态'], [{wch:14},{wch:20},{wch:12},{wch:15},{wch:12},{wch:12},{wch:10}], '策略报告', '策略报告'); }
function toggleSelectAllStrategy() { const selectAll = document.getElementById('selectAllStrategy'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('strategyModal')) closeStrategyModal(); if (event.target === document.getElementById('strategyDetailModal')) closeStrategyDetailModal(); }
