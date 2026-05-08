const reportData = [];
const reportTypes = ['日报', '周报', '月报', '专项报告'];
const reportStatuses = ['已生成', '生成中', '已失效'];
const reportNames = ['数据安全日报', '资产统计周报', '风险监测月报', '合规检查专项报告', '事件分析日报', '流量分析周报', '策略执行月报', '审计分析专项报告', '态势感知日报', '分类分级周报'];

for (let i = 1; i <= 186; i++) {
    const id = 'RPT' + String(i).padStart(4, '0');
    const name = reportNames[Math.floor(Math.random() * reportNames.length)] + (i > 50 ? '-' + i : '');
    const type = reportTypes[Math.floor(Math.random() * reportTypes.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const period = `2024-${month}-${day}`;
    const month2 = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day2 = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month2}-${day2}`;
    const dataVolume = Math.floor(Math.random() * 9000 + 1000);
    const status = reportStatuses[Math.floor(Math.random() * reportStatuses.length)];
    reportData.push({ id, name, type, period, time, dataVolume, status });
}
window.reportData = reportData;

let reportCurrentPage = 1;
const reportPageSize = 10;
let filteredReportData = [...window.reportData];

document.addEventListener('DOMContentLoaded', function() { renderReportTable(); });

function renderReportTable() {
    const tbody = document.getElementById('reportTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (reportCurrentPage - 1) * reportPageSize;
    const end = start + reportPageSize;
    const pageData = filteredReportData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '已生成' ? 'status-active' : (item.status === '生成中' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.period}</td><td>${item.time}</td><td>${item.dataVolume}</td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewReport('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editReport('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteReport('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateReportPagination();
}

function updateReportPagination() {
    const totalPages = Math.ceil(filteredReportData.length / reportPageSize) || 1;
    const pageNumbersContainer = document.getElementById('reportPageNumbers');
    const totalPagesDisplay = document.getElementById('reportTotalPagesDisplay');
    const prevBtn = document.getElementById('prevReportBtn');
    const nextBtn = document.getElementById('nextReportBtn');
    const pageRange = document.getElementById('reportPageRange');
    totalPagesDisplay.textContent = filteredReportData.length;
    const startItem = (reportCurrentPage - 1) * reportPageSize + 1;
    const endItem = Math.min(reportCurrentPage * reportPageSize, filteredReportData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = reportCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = reportCurrentPage === totalPages;
    let startPage = Math.max(1, reportCurrentPage - 2);
    let endPage = Math.min(totalPages, reportCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToReportPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === reportCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToReportPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchReport() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredReportData = [...window.reportData]; else filteredReportData = window.reportData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue)); reportCurrentPage = 1; renderReportTable(); }
function filterReport() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.reportData] : window.reportData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredReportData = tempData; reportCurrentPage = 1; renderReportTable(); }
function changeReportPage(direction) { const totalPages = Math.ceil(filteredReportData.length / reportPageSize); if (direction === 'prev' && reportCurrentPage > 1) reportCurrentPage--; else if (direction === 'next' && reportCurrentPage < totalPages) reportCurrentPage++; renderReportTable(); }
function goToReportPage(page) { const totalPages = Math.ceil(filteredReportData.length / reportPageSize); if (page >= 1 && page <= totalPages) { reportCurrentPage = page; renderReportTable(); } }
function jumpToReportPage() { const jumpInput = document.getElementById('reportJumpToPage'); const totalPages = Math.ceil(filteredReportData.length / reportPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToReportPage(page); jumpInput.value = ''; }
function showReportModal(type) { document.getElementById('reportModalTitle').textContent = type === 'add' ? '生成报表' : '编辑报表'; document.getElementById('reportForm').reset(); document.getElementById('reportModal').style.display = 'block'; }
function closeReportModal() { document.getElementById('reportModal').style.display = 'none'; }
function saveReport() { const name = document.getElementById('reportName').value; const type = document.getElementById('reportType').value; const period = document.getElementById('reportPeriod').value; if (!name || !type || !period) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newReport = { id: 'RPT' + String(reportData.length + 1).padStart(4, '0'), name, type, period, time: new Date().toISOString().split('T')[0], dataVolume: Math.floor(Math.random() * 9000 + 1000), status: '生成中' }; reportData.unshift(newReport); filteredReportData = [...reportData]; renderReportTable(); closeReportModal(); NotificationSystem.success('保存成功', '报表已开始生成！'); }
function viewReport(id) { const item = reportData.find(d => d.id === id); if (item) { document.getElementById('reportDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>报表编号</td><td>${item.id}</td></tr><tr><td>报表名称</td><td>${item.name}</td></tr><tr><td>报表类型</td><td>${item.type}</td></tr><tr><td>统计周期</td><td>${item.period}</td></tr><tr><td>生成时间</td><td>${item.time}</td></tr><tr><td>数据量</td><td>${item.dataVolume}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('reportDetailModal').style.display = 'block'; } }
function closeReportDetailModal() { document.getElementById('reportDetailModal').style.display = 'none'; }
function editReport(id) { showReportModal('edit'); const item = reportData.find(d => d.id === id); if (item) { document.getElementById('reportName').value = item.name; document.getElementById('reportType').value = item.type; document.getElementById('reportPeriod').value = item.period; } }
function deleteReport(id) { if (confirm('确定要删除该报表吗？')) { const index = reportData.findIndex(item => item.id === id); if (index > -1) { reportData.splice(index, 1); filteredReportData = [...reportData]; renderReportTable(); NotificationSystem.success('删除成功', '报表已成功删除！'); } } }
function exportReport() { const data = getSelectedRows(window.reportData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.period, item.time, item.dataVolume, item.status]), ['报表编号', '报表名称', '报表类型', '统计周期', '生成时间', '数据量', '状态'], [{wch:14},{wch:20},{wch:12},{wch:12},{wch:12},{wch:10},{wch:10}], '统计报表', '统计报表'); }
function toggleSelectAllReport() { const selectAll = document.getElementById('selectAllReport'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('reportModal')) closeReportModal(); if (event.target === document.getElementById('reportDetailModal')) closeReportDetailModal(); }
