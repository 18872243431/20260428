const analysisData = [];
const analysisTypes = ['资产画像', '趋势分析', '风险评估', '合规检查'];
const analysisTargets = ['用户数据库', '业务系统', '云平台', '网络节点', '终端设备', '存储系统', '应用系统', '接口服务'];
const analysisStatuses = ['已完成', '进行中', '待执行'];
const analysisNames = ['数据资产画像分析', '安全趋势分析', '数据风险评估', '合规性检查分析', '资产关联分析', '流转趋势分析', '风险预警评估', '分级合规检查'];

for (let i = 1; i <= 172; i++) {
    const id = 'ANL' + String(i).padStart(4, '0');
    const name = analysisNames[Math.floor(Math.random() * analysisNames.length)] + (i > 50 ? '-' + i : '');
    const type = analysisTypes[Math.floor(Math.random() * analysisTypes.length)];
    const target = analysisTargets[Math.floor(Math.random() * analysisTargets.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const createTime = `2024-${month}-${day}`;
    const month2 = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day2 = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const completeTime = `2024-${month2}-${day2}`;
    const status = analysisStatuses[Math.floor(Math.random() * analysisStatuses.length)];
    analysisData.push({ id, name, type, target, createTime, completeTime, status });
}
window.analysisData = analysisData;

let analysisCurrentPage = 1;
const analysisPageSize = 10;
let filteredAnalysisData = [...window.analysisData];

document.addEventListener('DOMContentLoaded', function() { renderAnalysisTable(); });

function renderAnalysisTable() {
    const tbody = document.getElementById('analysisTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (analysisCurrentPage - 1) * analysisPageSize;
    const end = start + analysisPageSize;
    const pageData = filteredAnalysisData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' ? 'status-active' : (item.status === '进行中' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.target}</td><td>${item.createTime}</td><td>${item.completeTime}</td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewAnalysis('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editAnalysis('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteAnalysis('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateAnalysisPagination();
}

function updateAnalysisPagination() {
    const totalPages = Math.ceil(filteredAnalysisData.length / analysisPageSize) || 1;
    const pageNumbersContainer = document.getElementById('analysisPageNumbers');
    const totalPagesDisplay = document.getElementById('analysisTotalPagesDisplay');
    const prevBtn = document.getElementById('prevAnalysisBtn');
    const nextBtn = document.getElementById('nextAnalysisBtn');
    const pageRange = document.getElementById('analysisPageRange');
    totalPagesDisplay.textContent = filteredAnalysisData.length;
    const startItem = (analysisCurrentPage - 1) * analysisPageSize + 1;
    const endItem = Math.min(analysisCurrentPage * analysisPageSize, filteredAnalysisData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = analysisCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = analysisCurrentPage === totalPages;
    let startPage = Math.max(1, analysisCurrentPage - 2);
    let endPage = Math.min(totalPages, analysisCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToAnalysisPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === analysisCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToAnalysisPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchAnalysis() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredAnalysisData = [...window.analysisData]; else filteredAnalysisData = window.analysisData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.target.toLowerCase().includes(searchValue)); analysisCurrentPage = 1; renderAnalysisTable(); }
function filterAnalysis() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.analysisData] : window.analysisData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.target.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredAnalysisData = tempData; analysisCurrentPage = 1; renderAnalysisTable(); }
function changeAnalysisPage(direction) { const totalPages = Math.ceil(filteredAnalysisData.length / analysisPageSize); if (direction === 'prev' && analysisCurrentPage > 1) analysisCurrentPage--; else if (direction === 'next' && analysisCurrentPage < totalPages) analysisCurrentPage++; renderAnalysisTable(); }
function goToAnalysisPage(page) { const totalPages = Math.ceil(filteredAnalysisData.length / analysisPageSize); if (page >= 1 && page <= totalPages) { analysisCurrentPage = page; renderAnalysisTable(); } }
function jumpToAnalysisPage() { const jumpInput = document.getElementById('analysisJumpToPage'); const totalPages = Math.ceil(filteredAnalysisData.length / analysisPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToAnalysisPage(page); jumpInput.value = ''; }
function showAnalysisModal(type) { document.getElementById('analysisModalTitle').textContent = type === 'add' ? '新增分析' : '编辑分析'; document.getElementById('analysisForm').reset(); document.getElementById('analysisModal').style.display = 'block'; }
function closeAnalysisModal() { document.getElementById('analysisModal').style.display = 'none'; }
function saveAnalysis() { const name = document.getElementById('analysisName').value; const type = document.getElementById('analysisType').value; const target = document.getElementById('analysisTarget').value; if (!name || !type || !target) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newAnalysis = { id: 'ANL' + String(analysisData.length + 1).padStart(4, '0'), name, type, target, createTime: new Date().toISOString().split('T')[0], completeTime: '-', status: '待执行' }; analysisData.unshift(newAnalysis); filteredAnalysisData = [...analysisData]; renderAnalysisTable(); closeAnalysisModal(); NotificationSystem.success('保存成功', '分析任务已成功创建！'); }
function viewAnalysis(id) { const item = analysisData.find(d => d.id === id); if (item) { document.getElementById('analysisDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>分析编号</td><td>${item.id}</td></tr><tr><td>分析名称</td><td>${item.name}</td></tr><tr><td>分析类型</td><td>${item.type}</td></tr><tr><td>分析对象</td><td>${item.target}</td></tr><tr><td>创建时间</td><td>${item.createTime}</td></tr><tr><td>完成时间</td><td>${item.completeTime}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('analysisDetailModal').style.display = 'block'; } }
function closeAnalysisDetailModal() { document.getElementById('analysisDetailModal').style.display = 'none'; }
function editAnalysis(id) { showAnalysisModal('edit'); const item = analysisData.find(d => d.id === id); if (item) { document.getElementById('analysisName').value = item.name; document.getElementById('analysisType').value = item.type; document.getElementById('analysisTarget').value = item.target; } }
function deleteAnalysis(id) { if (confirm('确定要删除该分析任务吗？')) { const index = analysisData.findIndex(item => item.id === id); if (index > -1) { analysisData.splice(index, 1); filteredAnalysisData = [...analysisData]; renderAnalysisTable(); NotificationSystem.success('删除成功', '分析任务已成功删除！'); } } }
function exportAnalysis() { const data = getSelectedRows(window.analysisData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.target, item.createTime, item.completeTime, item.status]), ['分析编号', '分析名称', '分析类型', '分析对象', '创建时间', '完成时间', '状态'], [{wch:14},{wch:20},{wch:12},{wch:15},{wch:12},{wch:12},{wch:10}], '分析报告', '分析报告'); }
function toggleSelectAllAnalysis() { const selectAll = document.getElementById('selectAllAnalysis'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('analysisModal')) closeAnalysisModal(); if (event.target === document.getElementById('analysisDetailModal')) closeAnalysisDetailModal(); }
