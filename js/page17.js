const collectionData = [];
const collectionTypes = ['资产采集', '日志采集', '流量采集', '脆弱性采集'];
const collectionSources = ['IDC出口', '城域网出口', '云平台', '数据库服务器', 'Web服务器', '防火墙', '交换机', '路由器'];
const collectionStatuses = ['采集中', '已完成', '失败', '待执行'];
const collectionNames = ['数据资产采集任务', '平台日志采集任务', '网络流量采集任务', '资产脆弱性采集', '接口日志采集任务', '流量深度采集', '设备日志采集任务', '安全日志采集任务'];

for (let i = 1; i <= 192; i++) {
    const id = 'COL' + String(i).padStart(4, '0');
    const name = collectionNames[Math.floor(Math.random() * collectionNames.length)] + (i > 50 ? '-' + i : '');
    const type = collectionTypes[Math.floor(Math.random() * collectionTypes.length)];
    const source = collectionSources[Math.floor(Math.random() * collectionSources.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const dataVolume = Math.floor(Math.random() * 90000 + 10000);
    const status = collectionStatuses[Math.floor(Math.random() * collectionStatuses.length)];
    collectionData.push({ id, name, type, source, time, dataVolume, status });
}
window.collectionData = collectionData;

let collectionCurrentPage = 1;
const collectionPageSize = 10;
let filteredCollectionData = [...window.collectionData];

document.addEventListener('DOMContentLoaded', function() { renderCollectionTable(); });

function renderCollectionTable() {
    const tbody = document.getElementById('collectionTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (collectionCurrentPage - 1) * collectionPageSize;
    const end = start + collectionPageSize;
    const pageData = filteredCollectionData.slice(start, end);
    if (pageData.length === 0) { tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>'; }
    else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' ? 'status-active' : (item.status === '采集中' ? 'status-pending' : 'status-inactive');
            const row = `<tr><td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td><td>${item.id}</td><td>${item.name}</td><td>${item.type}</td><td>${item.source}</td><td>${item.time}</td><td>${item.dataVolume}</td><td><span class="status-badge ${statusClass}">${item.status}</span></td><td><button class="btn-sm btn-view" onclick="viewCollection('${item.id}')">查看</button><button class="btn-sm btn-edit" onclick="editCollection('${item.id}')">编辑</button><button class="btn-sm btn-delete" onclick="deleteCollection('${item.id}')">删除</button></td></tr>`;
            tbody.innerHTML += row;
        });
    }
    updateCollectionPagination();
}

function updateCollectionPagination() {
    const totalPages = Math.ceil(filteredCollectionData.length / collectionPageSize) || 1;
    const pageNumbersContainer = document.getElementById('collectionPageNumbers');
    const totalPagesDisplay = document.getElementById('collectionTotalPagesDisplay');
    const prevBtn = document.getElementById('prevCollectionBtn');
    const nextBtn = document.getElementById('nextCollectionBtn');
    const pageRange = document.getElementById('collectionPageRange');
    totalPagesDisplay.textContent = filteredCollectionData.length;
    const startItem = (collectionCurrentPage - 1) * collectionPageSize + 1;
    const endItem = Math.min(collectionCurrentPage * collectionPageSize, filteredCollectionData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = collectionCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = collectionCurrentPage === totalPages;
    let startPage = Math.max(1, collectionCurrentPage - 2);
    let endPage = Math.min(totalPages, collectionCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) { const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToCollectionPage(1); pageNumbersContainer.appendChild(firstBtn); if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); } }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === collectionCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToCollectionPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchCollection() { const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); if (searchValue === '') filteredCollectionData = [...window.collectionData]; else filteredCollectionData = window.collectionData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.source.toLowerCase().includes(searchValue)); collectionCurrentPage = 1; renderCollectionTable(); }
function filterCollection() { const typeFilter = document.getElementById('typeFilter').value; const statusFilter = document.getElementById('statusFilter').value; const searchValue = document.getElementById('searchInput').value.toLowerCase().trim(); let tempData = searchValue === '' ? [...window.collectionData] : window.collectionData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.source.toLowerCase().includes(searchValue)); if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter); if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter); filteredCollectionData = tempData; collectionCurrentPage = 1; renderCollectionTable(); }
function changeCollectionPage(direction) { const totalPages = Math.ceil(filteredCollectionData.length / collectionPageSize); if (direction === 'prev' && collectionCurrentPage > 1) collectionCurrentPage--; else if (direction === 'next' && collectionCurrentPage < totalPages) collectionCurrentPage++; renderCollectionTable(); }
function goToCollectionPage(page) { const totalPages = Math.ceil(filteredCollectionData.length / collectionPageSize); if (page >= 1 && page <= totalPages) { collectionCurrentPage = page; renderCollectionTable(); } }
function jumpToCollectionPage() { const jumpInput = document.getElementById('collectionJumpToPage'); const totalPages = Math.ceil(filteredCollectionData.length / collectionPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToCollectionPage(page); jumpInput.value = ''; }
function showCollectionModal(type) { document.getElementById('collectionModalTitle').textContent = type === 'add' ? '新增采集' : '编辑采集'; document.getElementById('collectionForm').reset(); document.getElementById('collectionModal').style.display = 'block'; }
function closeCollectionModal() { document.getElementById('collectionModal').style.display = 'none'; }
function saveCollection() { const name = document.getElementById('collectionName').value; const type = document.getElementById('collectionType').value; const source = document.getElementById('collectionSource').value; if (!name || !type || !source) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; } const newCollection = { id: 'COL' + String(collectionData.length + 1).padStart(4, '0'), name, type, source, time: new Date().toISOString().split('T')[0], dataVolume: 0, status: '待执行' }; collectionData.unshift(newCollection); filteredCollectionData = [...collectionData]; renderCollectionTable(); closeCollectionModal(); NotificationSystem.success('保存成功', '采集任务已成功创建！'); }
function viewCollection(id) { const item = collectionData.find(d => d.id === id); if (item) { document.getElementById('collectionDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>采集编号</td><td>${item.id}</td></tr><tr><td>采集任务</td><td>${item.name}</td></tr><tr><td>采集类型</td><td>${item.type}</td></tr><tr><td>数据源</td><td>${item.source}</td></tr><tr><td>开始时间</td><td>${item.time}</td></tr><tr><td>数据量</td><td>${item.dataVolume}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('collectionDetailModal').style.display = 'block'; } }
function closeCollectionDetailModal() { document.getElementById('collectionDetailModal').style.display = 'none'; }
function editCollection(id) { showCollectionModal('edit'); const item = collectionData.find(d => d.id === id); if (item) { document.getElementById('collectionName').value = item.name; document.getElementById('collectionType').value = item.type; document.getElementById('collectionSource').value = item.source; } }
function deleteCollection(id) { if (confirm('确定要删除该采集任务吗？')) { const index = collectionData.findIndex(item => item.id === id); if (index > -1) { collectionData.splice(index, 1); filteredCollectionData = [...collectionData]; renderCollectionTable(); NotificationSystem.success('删除成功', '采集任务已成功删除！'); } } }
function exportCollection() { const data = getSelectedRows(window.collectionData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.source, item.time, item.dataVolume, item.status]), ['采集编号', '采集任务', '采集类型', '数据源', '开始时间', '数据量', '状态'], [{wch:14},{wch:20},{wch:12},{wch:15},{wch:12},{wch:10},{wch:10}], '采集报告', '采集报告'); }
function toggleSelectAllCollection() { const selectAll = document.getElementById('selectAllCollection'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('collectionModal')) closeCollectionModal(); if (event.target === document.getElementById('collectionDetailModal')) closeCollectionDetailModal(); }
