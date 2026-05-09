const cmdData = [];
const cmdNames = ['数据安全专项检查指令', '风险隐患整改指令', '数据资产上报指令', '安全事件应急处置指令', '安全评估工作指令', '数据备份检查指令', '权限审计指令'];
const types = ['检查指令', '整改指令', '上报指令'];
const receivers = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业'];
const statuses = ['待执行', '执行中', '已完成'];

for (let i = 1; i <= 189; i++) {
    const id = 'CMD' + String(i).padStart(4, '0');
    const name = cmdNames[Math.floor(Math.random() * cmdNames.length)] + (i > 30 ? '-' + i : '');
    const type = types[Math.floor(Math.random() * types.length)];
    const receiver = receivers[Math.floor(Math.random() * receivers.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    cmdData.push({ id, name, type, receiver, time, status });
}
window.cmdData = cmdData;

let cmdCurrentPage = 1;
const cmdPageSize = 10;
let filteredCmdData = [...window.cmdData];

function updateCmdStats() {
    const totalCount = cmdData.length;
    const pending = cmdData.filter(item => item.status === '待执行').length;
    const inProgress = cmdData.filter(item => item.status === '执行中').length;
    const completed = cmdData.filter(item => item.status === '已完成').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = pending;
        statCards[2].querySelector('.stat-value').textContent = inProgress;
        statCards[3].querySelector('.stat-value').textContent = completed;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderCmdTable();
    updateCmdStats();
});

function renderCmdTable() {
    const tbody = document.getElementById('cmdTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (cmdCurrentPage - 1) * cmdPageSize;
    const end = start + cmdPageSize;
    const pageData = filteredCmdData.slice(start, end);
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已完成' ? 'status-active' : (item.status === '执行中' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.receiver}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewCmd('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editCmd('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteCmd('${item.id}')">删除</button>
                </td>
            </tr>`;
            tbody.innerHTML += row;
        });
    }
    updateCmdPagination();
}

function updateCmdPagination() {
    const totalPages = Math.ceil(filteredCmdData.length / cmdPageSize) || 1;
    const pageNumbersContainer = document.getElementById('cmdPageNumbers');
    const totalPagesDisplay = document.getElementById('cmdTotalPagesDisplay');
    const prevBtn = document.getElementById('prevCmdBtn');
    const nextBtn = document.getElementById('nextCmdBtn');
    const pageRange = document.getElementById('cmdPageRange');
    totalPagesDisplay.textContent = filteredCmdData.length;
    const startItem = (cmdCurrentPage - 1) * cmdPageSize + 1;
    const endItem = Math.min(cmdCurrentPage * cmdPageSize, filteredCmdData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = cmdCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = cmdCurrentPage === totalPages;
    let startPage = Math.max(1, cmdCurrentPage - 2);
    let endPage = Math.min(totalPages, cmdCurrentPage + 2);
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
            firstBtn.onclick = () => goToCmdPage(1);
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
            pageBtn.className = `page-number ${i === cmdCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToCmdPage(i);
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

function searchCmd() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredCmdData = [...window.cmdData];
    } else {
        filteredCmdData = window.cmdData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.receiver.toLowerCase().includes(searchValue)
        );
    }
    cmdCurrentPage = 1;
    renderCmdTable();
}

function filterCmd() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.cmdData] : window.cmdData.filter(item =>
        item.name.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.receiver.toLowerCase().includes(searchValue)
    );
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredCmdData = tempData;
    cmdCurrentPage = 1;
    renderCmdTable();
}

function changeCmdPage(direction) {
    const totalPages = Math.ceil(filteredCmdData.length / cmdPageSize);
    if (direction === 'prev' && cmdCurrentPage > 1) cmdCurrentPage--;
    else if (direction === 'next' && cmdCurrentPage < totalPages) cmdCurrentPage++;
    renderCmdTable();
}

function goToCmdPage(page) {
    const totalPages = Math.ceil(filteredCmdData.length / cmdPageSize);
    if (page >= 1 && page <= totalPages) {
        cmdCurrentPage = page;
        renderCmdTable();
    }
}

function jumpToCmdPage() {
    const jumpInput = document.getElementById('cmdJumpToPage');
    const totalPages = Math.ceil(filteredCmdData.length / cmdPageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToCmdPage(page);
    jumpInput.value = '';
}

function showCmdModal(type) {
    const modal = document.getElementById('cmdModal');
    const title = document.getElementById('cmdModalTitle');
    title.textContent = type === 'add' ? '下发指令' : '编辑指令';
    document.getElementById('cmdForm').reset();
    modal.style.display = 'block';
}

function closeCmdModal() {
    document.getElementById('cmdModal').style.display = 'none';
}

function saveCmd() {
    const name = document.getElementById('cmdName').value;
    const type = document.getElementById('cmdType').value;
    const receiver = document.getElementById('cmdReceiver').value;
    if (!name || !type || !receiver) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newCmd = {
        id: 'CMD' + String(cmdData.length + 1).padStart(4, '0'),
        name, type, receiver,
        time: new Date().toLocaleString('zh-CN'),
        status: '待执行'
    };
    cmdData.unshift(newCmd);
    filteredCmdData = [...cmdData];
    renderCmdTable();
    updateCmdStats();
    closeCmdModal();
    NotificationSystem.success('下发成功', '指令已成功下发！');
}

function viewCmd(id) {
    const cmd = cmdData.find(item => item.id === id);
    if (cmd) {
        const content = `<div class="detail-section"><h4>指令详情</h4><table class="detail-table">
            <tr><td>指令编号</td><td>${cmd.id}</td></tr>
            <tr><td>指令名称</td><td>${cmd.name}</td></tr>
            <tr><td>指令类型</td><td>${cmd.type}</td></tr>
            <tr><td>接收单位</td><td>${cmd.receiver}</td></tr>
            <tr><td>下发时间</td><td>${cmd.time}</td></tr>
            <tr><td>状态</td><td>${cmd.status}</td></tr>
        </table></div>`;
        document.getElementById('cmdDetailContent').innerHTML = content;
        document.getElementById('cmdDetailModal').style.display = 'block';
    }
}

function closeCmdDetailModal() {
    document.getElementById('cmdDetailModal').style.display = 'none';
}

function editCmd(id) {
    showCmdModal('edit');
    const cmd = cmdData.find(item => item.id === id);
    if (cmd) {
        document.getElementById('cmdName').value = cmd.name;
        document.getElementById('cmdType').value = cmd.type;
        document.getElementById('cmdReceiver').value = cmd.receiver;
    }
}

function deleteCmd(id) {
    if (confirm('确定要删除该指令吗？')) {
        const index = cmdData.findIndex(item => item.id === id);
        if (index > -1) {
            cmdData.splice(index, 1);
            filteredCmdData = [...cmdData];
            renderCmdTable();
            updateCmdStats();
            NotificationSystem.success('删除成功', '指令已成功删除！');
        }
    }
}

function exportCmd() {
    const data = getSelectedRows(window.cmdData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.receiver, item.time, item.status]),
        ['指令编号', '指令名称', '指令类型', '接收单位', '下发时间', '状态'],
        [{wch:14},{wch:32},{wch:12},{wch:18},{wch:18},{wch:10}],
        '指令管理报告', '指令管理报告'
    );
}

function toggleSelectAllCmd() {
    const selectAll = document.getElementById('selectAllCmd');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const cmdModal = document.getElementById('cmdModal');
    const cmdDetailModal = document.getElementById('cmdDetailModal');
    if (event.target === cmdModal) closeCmdModal();
    if (event.target === cmdDetailModal) closeCmdDetailModal();
}