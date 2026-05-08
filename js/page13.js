const eventData = [];
const eventTypes = ['数据泄露', '数据篡改', '数据丢失', '非法访问'];
const eventEnterprises = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const eventLevels = ['高', '中', '低'];
const eventStatuses = ['待核查', '核查中', '已完成', '已归档'];
const eventNames = ['用户信息泄露事件', '数据库篡改事件', '客户数据丢失事件', '系统非法访问事件', '交易记录泄露事件', '员工信息泄露事件', '财务数据篡改事件', '合同数据丢失事件', '研发数据泄露事件', '运营数据异常事件'];

for (let i = 1; i <= 168; i++) {
    const id = 'EVT' + String(i).padStart(4, '0');
    const name = eventNames[Math.floor(Math.random() * eventNames.length)] + (i > 50 ? '-' + i : '');
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];
    const enterprise = eventEnterprises[Math.floor(Math.random() * eventEnterprises.length)];
    const level = eventLevels[Math.floor(Math.random() * eventLevels.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-${month}-${day}`;
    const status = eventStatuses[Math.floor(Math.random() * eventStatuses.length)];
    eventData.push({ id, name, type, enterprise, level, time, status });
}
window.eventData = eventData;

let eventCurrentPage = 1;
const eventPageSize = 10;
let filteredEventData = [...window.eventData];

document.addEventListener('DOMContentLoaded', function() { renderEventTable(); });

function renderEventTable() {
    const tbody = document.getElementById('eventTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (eventCurrentPage - 1) * eventPageSize;
    const end = start + eventPageSize;
    const pageData = filteredEventData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' || item.status === '已归档' ? 'status-active' : (item.status === '核查中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.enterprise}</td>
                <td><span class="status-badge ${item.level === '高' ? 'status-inactive' : (item.level === '中' ? 'status-pending' : 'status-active')}">${item.level}</span></td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewEvent('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editEvent('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteEvent('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateEventPagination();
}

function updateEventPagination() {
    const totalPages = Math.ceil(filteredEventData.length / eventPageSize) || 1;
    const pageNumbersContainer = document.getElementById('eventPageNumbers');
    const totalPagesDisplay = document.getElementById('eventTotalPagesDisplay');
    const prevBtn = document.getElementById('prevEventBtn');
    const nextBtn = document.getElementById('nextEventBtn');
    const pageRange = document.getElementById('eventPageRange');
    totalPagesDisplay.textContent = filteredEventData.length;
    const startItem = (eventCurrentPage - 1) * eventPageSize + 1;
    const endItem = Math.min(eventCurrentPage * eventPageSize, filteredEventData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = eventCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = eventCurrentPage === totalPages;
    let startPage = Math.max(1, eventCurrentPage - 2);
    let endPage = Math.min(totalPages, eventCurrentPage + 2);
    if (endPage - startPage < 4) { if (startPage === 1) endPage = Math.min(totalPages, 5); else startPage = Math.max(1, endPage - 4); }
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        if (startPage > 1) {
            const firstBtn = document.createElement('button'); firstBtn.className = 'page-number'; firstBtn.textContent = '1'; firstBtn.onclick = () => goToEventPage(1); pageNumbersContainer.appendChild(firstBtn);
            if (startPage > 2) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
        }
        for (let i = startPage; i <= endPage; i++) { const pageBtn = document.createElement('button'); pageBtn.className = `page-number ${i === eventCurrentPage ? 'active' : ''}`; pageBtn.textContent = i; pageBtn.onclick = () => goToEventPage(i); pageNumbersContainer.appendChild(pageBtn); }
        if (endPage < totalPages) { const ellipsis = document.createElement('span'); ellipsis.className = 'page-ellipsis'; ellipsis.textContent = '...'; pageNumbersContainer.appendChild(ellipsis); }
    }
}

function searchEvent() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') filteredEventData = [...window.eventData];
    else filteredEventData = window.eventData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.enterprise.toLowerCase().includes(searchValue));
    eventCurrentPage = 1; renderEventTable();
}

function filterEvent() {
    const statusFilter = document.getElementById('statusFilter').value;
    const levelFilter = document.getElementById('levelFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.eventData] : window.eventData.filter(item => item.name.toLowerCase().includes(searchValue) || item.id.toLowerCase().includes(searchValue) || item.type.toLowerCase().includes(searchValue) || item.enterprise.toLowerCase().includes(searchValue));
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    if (levelFilter) tempData = tempData.filter(item => item.level === levelFilter);
    filteredEventData = tempData; eventCurrentPage = 1; renderEventTable();
}

function changeEventPage(direction) { const totalPages = Math.ceil(filteredEventData.length / eventPageSize); if (direction === 'prev' && eventCurrentPage > 1) eventCurrentPage--; else if (direction === 'next' && eventCurrentPage < totalPages) eventCurrentPage++; renderEventTable(); }
function goToEventPage(page) { const totalPages = Math.ceil(filteredEventData.length / eventPageSize); if (page >= 1 && page <= totalPages) { eventCurrentPage = page; renderEventTable(); } }
function jumpToEventPage() { const jumpInput = document.getElementById('eventJumpToPage'); const totalPages = Math.ceil(filteredEventData.length / eventPageSize); let page = parseInt(jumpInput.value); if (isNaN(page)) page = 1; else page = Math.max(1, Math.min(page, totalPages)); goToEventPage(page); jumpInput.value = ''; }

function showEventModal(type) { document.getElementById('eventModalTitle').textContent = type === 'add' ? '新增事件' : '编辑事件'; document.getElementById('eventForm').reset(); document.getElementById('eventModal').style.display = 'block'; }
function closeEventModal() { document.getElementById('eventModal').style.display = 'none'; }

function saveEvent() {
    const name = document.getElementById('eventName').value; const type = document.getElementById('eventType').value; const enterprise = document.getElementById('eventEnterprise').value; const level = document.getElementById('eventLevel').value;
    if (!name || !type || !enterprise || !level) { NotificationSystem.warning('表单验证失败', '请填写必填项！'); return; }
    const newEvent = { id: 'EVT' + String(eventData.length + 1).padStart(4, '0'), name, type, enterprise, level, time: new Date().toISOString().split('T')[0], status: '待核查' };
    eventData.unshift(newEvent); filteredEventData = [...eventData]; renderEventTable(); closeEventModal(); NotificationSystem.success('保存成功', '事件已成功创建！');
}

function viewEvent(id) {
    const item = eventData.find(d => d.id === id);
    if (item) { document.getElementById('eventDetailContent').innerHTML = `<div class="detail-section"><h4>基本信息</h4><table class="detail-table"><tr><td>事件编号</td><td>${item.id}</td></tr><tr><td>事件名称</td><td>${item.name}</td></tr><tr><td>事件类型</td><td>${item.type}</td></tr><tr><td>涉及企业</td><td>${item.enterprise}</td></tr><tr><td>风险级别</td><td>${item.level}</td></tr><tr><td>发现时间</td><td>${item.time}</td></tr><tr><td>状态</td><td>${item.status}</td></tr></table></div>`; document.getElementById('eventDetailModal').style.display = 'block'; }
}
function closeEventDetailModal() { document.getElementById('eventDetailModal').style.display = 'none'; }
function editEvent(id) { showEventModal('edit'); const item = eventData.find(d => d.id === id); if (item) { document.getElementById('eventName').value = item.name; document.getElementById('eventType').value = item.type; document.getElementById('eventEnterprise').value = item.enterprise; document.getElementById('eventLevel').value = item.level; } }
function deleteEvent(id) { if (confirm('确定要删除该事件吗？')) { const index = eventData.findIndex(item => item.id === id); if (index > -1) { eventData.splice(index, 1); filteredEventData = [...eventData]; renderEventTable(); NotificationSystem.success('删除成功', '事件已成功删除！'); } } }
function exportEvent() { const data = getSelectedRows(window.eventData || []); if (data.length === 0) { NotificationSystem.warning('导出失败', '请选择要导出的数据行！'); return; } downloadExcel(data.map(item => [item.id, item.name, item.type, item.enterprise, item.level, item.time, item.status]), ['事件编号', '事件名称', '事件类型', '涉及企业', '风险级别', '发现时间', '状态'], [{wch:14},{wch:20},{wch:12},{wch:15},{wch:10},{wch:12},{wch:10}], '事件报告', '事件报告'); }
function toggleSelectAllEvent() { const selectAll = document.getElementById('selectAllEvent'); const checkboxes = document.querySelectorAll('.row-checkbox'); if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked); }
window.onclick = function(event) { if (event.target === document.getElementById('eventModal')) closeEventModal(); if (event.target === document.getElementById('eventDetailModal')) closeEventDetailModal(); }
