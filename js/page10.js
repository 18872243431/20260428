// 导出指令记录
function exportCommand() {
    const checkboxes = document.querySelectorAll('#commandTableBody .row-checkbox:checked');
    const checkedIds = Array.from(checkboxes).map(cb => cb.dataset.id);
    let data;
    if (checkedIds.length > 0) {
        data = (window.allCommandData || []).filter(item => checkedIds.includes(item.id));
    } else {
        data = window.allCommandData || [];
    }
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '暂无数据可导出！');
        return;
    }
    const rows = data.map(item => [item.id, item.name, item.target, item.commandType, item.time, item.deadline, item.status, item.executor]);
    const headers = ['指令编号', '指令名称', '目标省份', '指令类型', '下发时间', '截止时间', '状态', '执行人'];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [{wch:16},{wch:20},{wch:10},{wch:12},{wch:18},{wch:18},{wch:10},{wch:10}];
    XLSX.utils.book_append_sheet(wb, ws, '下发指令');
    XLSX.writeFile(wb, '下发指令_' + new Date().toISOString().slice(0,10) + '.xlsx');
    NotificationSystem.success('导出成功', '已导出 ' + data.length + ' 条数据！');
}

function exportReceive() {
    const checkboxes = document.querySelectorAll('#receiveTableBody .receive-checkbox:checked');
    const checkedIds = Array.from(checkboxes).map(cb => cb.dataset.id);
    let data;
    if (checkedIds.length > 0) {
        data = (window.allReceiveData || []).filter(item => checkedIds.includes(item.id));
    } else {
        data = window.allReceiveData || [];
    }
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '暂无数据可导出！');
        return;
    }
    const rows = data.map(item => [item.id, item.typeLabel, item.province, item.content, item.time, item.status]);
    const headers = ['上报ID', '上报类型', '来源省份', '上报内容摘要', '上报时间', '处理状态'];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [{wch:16},{wch:12},{wch:10},{wch:30},{wch:18},{wch:10}];
    XLSX.utils.book_append_sheet(wb, ws, '接收上报');
    XLSX.writeFile(wb, '接收上报_' + new Date().toISOString().slice(0,10) + '.xlsx');
    NotificationSystem.success('导出成功', '已导出 ' + data.length + ' 条数据！');
}

function exportHistory() {
    const checkboxes = document.querySelectorAll('#historyTableBody .row-checkbox:checked');
    const checkedIds = Array.from(checkboxes).map(cb => cb.dataset.id);
    let data;
    if (checkedIds.length > 0) {
        data = (window.allHistoryData || []).filter(item => checkedIds.includes(item.id));
    } else {
        data = window.allHistoryData || [];
    }
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '暂无数据可导出！');
        return;
    }
    const rows = data.map(item => [item.id, item.name, item.target, item.commandType, item.sendTime, item.completeTime, item.result]);
    const headers = ['指令编号', '指令名称', '目标省份', '指令类型', '下发时间', '完成时间', '执行结果'];
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers, ...rows]);
    ws['!cols'] = [{wch:16},{wch:20},{wch:10},{wch:12},{wch:18},{wch:18},{wch:12}];
    XLSX.utils.book_append_sheet(wb, ws, '指令历史');
    XLSX.writeFile(wb, '指令历史_' + new Date().toISOString().slice(0,10) + '.xlsx');
    NotificationSystem.success('导出成功', '已导出 ' + data.length + ' 条数据！');
}

// 指令管理
let commandCurrentPage = 1;
let currentCommandTab = 'send';

// 存储所有指令数据
let allCommandData = [];
window.allCommandData = allCommandData;
let filteredCommandData = [];

// 生成模拟指令数据 - 使用固定分布确保统计和列表对应
function generateMockCommandData() {
    const data = [];
    const commandTypes = ['监测指令', '溯源指令', '配置指令', '检测指令', '通知指令', '统计指令'];
    const provinces = ['北京', '上海', '广东', '浙江', '江苏'];
    const statusClasses = {
        '待下发': 'status-inactive',
        '执行中': 'status-pending',
        '已完成': 'status-active',
        '已取消': 'status-inactive'
    };

    // 固定状态分布（每页5条，共5页25条）：
    // 第1页: 执行中、执行中、已完成、已完成、已完成
    // 第2页: 执行中、执行中、待下发、待下发、已完成
    // 第3页: 执行中、已完成、已完成、已取消、已取消
    // 第4页: 待下发、待下发、执行中、已完成、已完成
    // 第5页: 执行中、执行中、执行中、已取消、已取消
    const pageStatuses = [
        ['执行中', '执行中', '已完成', '已完成', '已完成'],
        ['执行中', '执行中', '待下发', '待下发', '已完成'],
        ['执行中', '已完成', '已完成', '已取消', '已取消'],
        ['待下发', '待下发', '执行中', '已完成', '已完成'],
        ['执行中', '执行中', '执行中', '已取消', '已取消']
    ];

    for (let page = 1; page <= 5; page++) {
        for (let i = 0; i < 5; i++) {
            const num = (page - 1) * 5 + i + 1;
            const status = pageStatuses[page - 1][i];
            const date = String(20 - num).padStart(2, '0');
            data.push({
                id: 'CMD202403' + String(num).padStart(4, '0'),
                name: '数据安全巡检任务' + num,
                target: provinces[Math.floor(Math.random() * provinces.length)],
                commandType: commandTypes[Math.floor(Math.random() * commandTypes.length)],
                time: '2024-03-' + date + ' 10:00',
                deadline: '2024-03-' + String(25 - num).padStart(2, '0') + ' 18:00',
                status: status,
                statusClass: statusClasses[status],
                executor: '管理员',
                result: '-'
            });
        }
    }
    return data;
}

// 生成所有指令数据
function generateAllCommandData() {
    // 先清空，再填入（保持 window.allCommandData 引用不变）
    allCommandData.length = 0;
    const pageData = generateMockCommandData();
    allCommandData.push(...pageData);
    filteredCommandData = [...allCommandData];
}

// 更新统计数据 - 与列表数据精确对应
function updateCommandStats() {
    // 统计数据与 allCommandData 精确对应
    const totalSent = allCommandData.length;  // 已下发: 25
    const inProgress = allCommandData.filter(item => item.status === '执行中').length;  // 执行中: 9
    const completed = allCommandData.filter(item => item.status === '已完成').length;  // 已完成: 8
    const pending = allCommandData.filter(item => item.status === '待下发').length;  // 待下发: 4
    const cancelled = allCommandData.filter(item => item.status === '已取消').length;  // 已取消: 4
    const totalReceived = allReceiveData.length;  // 接收上报: 156

    // 更新页面顶部统计卡片
    const statTotalSent = document.getElementById('statTotalSent');
    const statInProgress = document.getElementById('statInProgress');
    const statCompleted = document.getElementById('statCompleted');
    const statTotalReceived = document.getElementById('statTotalReceived');

    if (statTotalSent) statTotalSent.textContent = totalSent;
    if (statInProgress) statInProgress.textContent = inProgress;
    if (statCompleted) statCompleted.textContent = completed;
    if (statTotalReceived) statTotalReceived.textContent = totalReceived;

    // 更新下发指令tab统计卡片
    const sendStatCards = document.querySelectorAll('#sendTab .stat-card');
    if (sendStatCards.length >= 4) {
        sendStatCards[0].querySelector('.stat-value').textContent = totalSent;
        sendStatCards[1].querySelector('.stat-value').textContent = inProgress;
        sendStatCards[2].querySelector('.stat-value').textContent = completed;
        sendStatCards[3].querySelector('.stat-value').textContent = totalReceived;
    }

    // 更新接收上报tab统计卡片（各类型数量）
    const assetCount = allReceiveData.filter(item => item.type === 'asset').length;
    const leakCount = allReceiveData.filter(item => item.type === 'leak').length;
    const eventCount = allReceiveData.filter(item => item.type === 'event').length;
    const databaseCount = allReceiveData.filter(item => item.type === 'database').length;

    const assetEl = document.getElementById('assetCount');
    const leakEl = document.getElementById('leakCount');
    const eventEl = document.getElementById('eventCount');
    const databaseEl = document.getElementById('databaseCount');

    if (assetEl) assetEl.textContent = assetCount;
    if (leakEl) leakEl.textContent = leakCount;
    if (eventEl) eventEl.textContent = eventCount;
    if (databaseEl) databaseEl.textContent = databaseCount;
}

// 渲染指令表格
function renderCommandTable(page) {
    const tbody = document.getElementById('commandTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const pageSize = 10;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    const pageData = allCommandData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateCommandPagination();
        return;
    }

    pageData.forEach((item, index) => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.target}</td>
                <td>${item.commandType}</td>
                <td>${item.time}</td>
                <td>${item.deadline}</td>
                <td><span class="status-badge ${item.statusClass}">${item.status}</span></td>
                <td>${item.executor}</td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewCommandDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editCommand('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteCommand('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateCommandPagination();
    updateCommandStats();
}

// 更新分页
function updateCommandPagination() {
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageRange = document.getElementById('pageRange');
    const pageSize = 10;
    const total = Math.ceil(allCommandData.length / pageSize);

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = allCommandData.length;
    }

    // 更新当前范围显示
    const startItem = (commandCurrentPage - 1) * pageSize + 1;
    const endItem = Math.min(commandCurrentPage * pageSize, allCommandData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = commandCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = commandCurrentPage === total;

    // 计算要显示的页码
    let startPage = Math.max(1, commandCurrentPage - 2);
    let endPage = Math.min(total, commandCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(total, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => loadCommandData(1);
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        // 生成页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === commandCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => loadCommandData(i);
            pageNumbersContainer.appendChild(pageBtn);
        }

        // 如果总页数超过显示的页码数，添加省略号
        if (endPage < total) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }
}

// 加载指令数据
function loadCommandData(page) {
    commandCurrentPage = page;
    renderCommandTable(page);
}

// 跳转输入框功能
function jumpToPage() {
    const jumpInput = document.getElementById('jumpToPage');
    const pageSize = 10;
    const total = Math.ceil(allCommandData.length / pageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, total));
    }

    loadCommandData(page);
    jumpInput.value = '';
}

// 切换标签页
function switchCommandTab(tabName) {
    currentCommandTab = tabName;

    // 更新标签按钮状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    // 隐藏所有标签内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // 显示选中的标签
    document.getElementById(tabName + 'Tab').classList.add('active');

    // 切换tab时刷新对应数据
    if (tabName === 'receive') {
        updateReceiveStats();
        renderReceiveTable(receiveCurrentPage);
    } else if (tabName === 'history') {
        renderHistoryTable(historyCurrentPage);
    }
}

// 搜索指令
function searchCommand() {
    const searchValue = document.getElementById('searchInput')?.value.toLowerCase().trim();

    if (searchValue === '') {
        filteredCommandData = [...allCommandData];
    } else {
        filteredCommandData = allCommandData.filter(item =>
            item.id.toLowerCase().includes(searchValue) ||
            item.name.toLowerCase().includes(searchValue) ||
            item.target.toLowerCase().includes(searchValue) ||
            item.commandType.toLowerCase().includes(searchValue) ||
            item.executor.toLowerCase().includes(searchValue)
        );
    }

    commandCurrentPage = 1;
    renderCommandTableFiltered();
}

// 渲染指令表格（基于过滤数据）
function renderCommandTableFiltered() {
    const tbody = document.getElementById('commandTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const pageSize = 10;
    const start = (commandCurrentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredCommandData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateCommandPaginationFiltered(pageSize);
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.target}</td>
                <td>${item.commandType}</td>
                <td>${item.time}</td>
                <td>${item.deadline}</td>
                <td><span class="status-badge ${item.statusClass}">${item.status}</span></td>
                <td>${item.executor}</td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewCommandDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editCommand('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteCommand('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateCommandPaginationFiltered(pageSize);
}

// 更新分页（基于过滤数据）
function updateCommandPaginationFiltered(pageSize) {
    const total = filteredCommandData.length;
    const totalPages = Math.ceil(total / pageSize) || 1;
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = total;
    }
    if (prevBtn) prevBtn.disabled = commandCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = commandCurrentPage === totalPages;

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';
        for (let i = 1; i <= totalPages; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === commandCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => {
                commandCurrentPage = i;
                renderCommandTableFiltered();
            };
            pageNumbersContainer.appendChild(pageBtn);
        }
    }
}

// 全选/取消全选
function toggleSelectAllCommand() {
    const selectAll = document.getElementById('selectAllCommand');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) {
        checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }
}

// 全选/取消全选 - 接收上报
function toggleSelectAllReceive() {
    const selectAll = document.getElementById('selectAllReceive');
    const checkboxes = document.querySelectorAll('.receive-checkbox');
    if (selectAll) {
        checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }
}

// 全选/取消全选 - 指令历史
function toggleSelectAllHistory() {
    const selectAll = document.getElementById('selectAllHistory');
    const checkboxes = document.querySelectorAll('#historyTableBody .row-checkbox');
    if (selectAll) {
        checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }
}

// 翻页
function changeCommandPage(direction) {
    const pageSize = 10;
    const totalPages = Math.ceil(filteredCommandData.length / pageSize) || 1;
    if (direction === 'prev' && commandCurrentPage > 1) {
        commandCurrentPage--;
    } else if (direction === 'next' && commandCurrentPage < totalPages) {
        commandCurrentPage++;
    }
    renderCommandTableFiltered();
}

// 显示指令模态框
function showCommandModal(type) {
    const modal = document.getElementById('commandModal');
    const title = document.getElementById('commandModalTitle');

    if (type === 'add') {
        title.textContent = '新建指令';
    } else if (type === 'edit') {
        title.textContent = '编辑指令';
    }

    document.getElementById('commandForm').reset();
    modal.style.display = 'block';
}

// 关闭指令模态框
function closeCommandModal() {
    document.getElementById('commandModal').style.display = 'none';
}

// 查看指令详情
function viewCommandDetail(id) {
    const item = allCommandData.find(c => c.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>指令编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>指令名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>目标省份</td>
                        <td>${item.target}</td>
                    </tr>
                    <tr>
                        <td>发布时间</td>
                        <td>${item.time}</td>
                    </tr>
                    <tr>
                        <td>截止时间</td>
                        <td>${item.deadline}</td>
                    </tr>
                    <tr>
                        <td>当前状态</td>
                        <td><span class="status-badge ${item.statusClass}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('commandDetailContent').innerHTML = content;
        document.getElementById('commandDetailModal').style.display = 'block';
    }
}

// 编辑指令
function editCommand(id) {
    showCommandModal('edit');
}

// 删除指令
function deleteCommand(id) {
    if (confirm('确定要删除该指令吗？')) {
        const index = allCommandData.findIndex(c => c.id === id);
        if (index > -1) {
            allCommandData.splice(index, 1);
            filteredCommandData = [...allCommandData];
            updateCommandStats();
            loadCommandData(commandCurrentPage);
            NotificationSystem.success('删除成功', '已成功删除！');
        }
    }
}

// 关闭指令详情模态框
function closeCommandDetailModal() {
    document.getElementById('commandDetailModal').style.display = 'none';
}

function closeReceiveDetailModal() {
    document.getElementById('receiveDetailModal').style.display = 'none';
}

function closeHistoryDetailModal() {
    document.getElementById('historyDetailModal').style.display = 'none';
}

// 搜索上报数据
function searchReceive() {
    const searchValue = document.getElementById('receiveSearch')?.value.toLowerCase().trim();

    if (searchValue === '') {
        filteredReceiveData = [...allReceiveData];
    } else {
        filteredReceiveData = allReceiveData.filter(item =>
            item.id.toLowerCase().includes(searchValue) ||
            item.province.toLowerCase().includes(searchValue) ||
            item.content.toLowerCase().includes(searchValue)
        );
    }

    receiveCurrentPage = 1;
    renderReceiveTable(receiveCurrentPage);
}

// 筛选上报类型
function filterReceive() {
    const type = document.getElementById('receiveTypeFilter')?.value;
    NotificationSystem.info('功能提示', '筛选上报类型：' + (type || '全部'));
}

// 保存指令
function saveCommand(action) {
    if (action === 'draft') {
        NotificationSystem.success('保存草稿', '指令已保存为草稿！');
    } else if (action === 'send') {
        NotificationSystem.success('下发成功', '指令已成功下发！');
    }
    closeCommandModal();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    generateAllCommandData();
    loadCommandData(1);
    updateCommandStats();

    // 初始化接收上报数据
    generateReceiveData();
    filteredReceiveData = [...allReceiveData];
    renderReceiveTable(1);
    updateReceiveStats();

    // 初始化指令历史数据
    generateHistoryData();
    filteredHistoryData = [...allHistoryData];
    renderHistoryTable(historyCurrentPage);

    bindTableEvents();
});

// 绑定表格事件
function bindTableEvents() {
    // 查看按钮
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', function() {
            const row = this.closest('tr');
            if (row) {
                const cells = row.querySelectorAll('td');
                if (cells.length > 1) {
                    const id = cells[2]?.textContent;
                    viewCommandDetail(id);
                }
            }
        });
    });

    // 编辑按钮
    document.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', function() {
            const row = this.closest('tr');
            if (row) {
                const cells = row.querySelectorAll('td');
                if (cells.length > 1) {
                    const id = cells[2]?.textContent;
                    showCommandModal('edit');
                }
            }
        });
    });

    // 删除按钮
    document.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const row = this.closest('tr');
            if (row) {
                const cells = row.querySelectorAll('td');
                if (cells.length > 1) {
                    const id = cells[2]?.textContent;
                    deleteCommand(id);
                }
            }
        });
    });
}

// 点击模态框外部关闭
window.onclick = function(event) {
    const commandModal = document.getElementById('commandModal');
    const commandDetailModal = document.getElementById('commandDetailModal');
    const receiveDetailModal = document.getElementById('receiveDetailModal');
    const historyDetailModal = document.getElementById('historyDetailModal');
    if (event.target === commandModal) {
        closeCommandModal();
    }
    if (event.target === commandDetailModal) {
        closeCommandDetailModal();
    }
    if (event.target === receiveDetailModal) {
        closeReceiveDetailModal();
    }
    if (event.target === historyDetailModal) {
        closeHistoryDetailModal();
    }
};

// ==================== 接收上报数据 ====================

// 存储所有接收上报数据
let allReceiveData = [];
window.allReceiveData = allReceiveData;
let receiveCurrentPage = 1;
let receiveTotalPages = 1;
let filteredReceiveData = [];

// 接收上报类型统计
const receiveTypeStats = {
    asset: { count: 45, label: '数据资产上报', class: 'asset' },
    leak: { count: 23, label: '泄露资产上报', class: 'leak' },
    event: { count: 67, label: '安全事件上报', class: 'event' },
    database: { count: 21, label: '信息库上报', class: 'database' }
};

// 生成接收上报模拟数据 - 固定数量
function generateReceiveData() {
    allReceiveData.length = 0;
    let id = 1;

    // 数据资产 (45条) - 固定
    const assetStatuses = [
        { status: '已处理', statusClass: 'status-active' },
        { status: '已处理', statusClass: 'status-active' },
        { status: '处理中', statusClass: 'status-pending' },
        { status: '已处理', statusClass: 'status-active' },
        { status: '已处理', statusClass: 'status-active' }
    ];

    for (let i = 0; i < 45; i++) {
        const provinces = ['北京', '上海', '广东', '浙江', '江苏', '四川', '湖北', '湖南'];
        const date = String(20 - Math.floor(i / 6)).padStart(2, '0');
        const hour = 9 + Math.floor(i % 8);
        const minute = (i * 7) % 60;
        const statusInfo = assetStatuses[i % 5];
        allReceiveData.push({
            id: 'REP202403' + String(id++).padStart(4, '0'),
            type: 'asset',
            typeLabel: '数据资产',
            province: provinces[i % provinces.length],
            content: '新增数据资产' + (50 + (i * 3) % 150) + '条，更新资产状态' + (30 + (i * 2) % 100) + '条',
            time: '2024-03-' + date + ' ' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00',
            status: statusInfo.status,
            statusClass: statusInfo.statusClass
        });
    }

    // 泄露资产 (23条) - 固定
    const leakStatuses = [
        { status: '已处理', statusClass: 'status-active' },
        { status: '处理中', statusClass: 'status-pending' },
        { status: '已处理', statusClass: 'status-active' },
        { status: '已处理', statusClass: 'status-active' }
    ];

    for (let i = 0; i < 23; i++) {
        const provinces = ['北京', '上海', '广东', '浙江', '江苏'];
        const date = String(20 - Math.floor(i / 4)).padStart(2, '0');
        const hour = 10 + Math.floor(i % 7);
        const minute = (i * 11) % 60;
        const statusInfo = leakStatuses[i % 4];
        allReceiveData.push({
            id: 'REP202403' + String(id++).padStart(4, '0'),
            type: 'leak',
            typeLabel: '泄露资产',
            province: provinces[i % provinces.length],
            content: '报告' + ((i % 3) + 1) + '起疑似数据泄露事件，涉及客户信息',
            time: '2024-03-' + date + ' ' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00',
            status: statusInfo.status,
            statusClass: statusInfo.statusClass
        });
    }

    // 安全事件 (67条) - 固定
    for (let i = 0; i < 67; i++) {
        const provinces = ['北京', '上海', '广东', '浙江', '江苏', '四川', '湖北'];
        const date = String(20 - Math.floor(i / 8)).padStart(2, '0');
        const hour = 9 + Math.floor(i % 9);
        const minute = (i * 13) % 60;
        const status = i % 5 === 0 ? '处理中' : '已处理';
        const statusClass = i % 5 === 0 ? 'status-pending' : 'status-active';
        allReceiveData.push({
            id: 'REP202403' + String(id++).padStart(4, '0'),
            type: 'event',
            typeLabel: '安全事件',
            province: provinces[i % provinces.length],
            content: '报告' + ((i % 5) + 1) + '起安全事件，已全部处理完成',
            time: '2024-03-' + date + ' ' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00',
            status: status,
            statusClass: statusClass
        });
    }

    // 信息库 (21条) - 固定，全部已处理
    for (let i = 0; i < 21; i++) {
        const provinces = ['北京', '上海', '广东', '浙江', '江苏'];
        const date = String(20 - Math.floor(i / 3)).padStart(2, '0');
        const hour = 9 + Math.floor(i % 8);
        const minute = (i * 17) % 60;
        allReceiveData.push({
            id: 'REP202403' + String(id++).padStart(4, '0'),
            type: 'database',
            typeLabel: '信息库',
            province: provinces[i % provinces.length],
            content: '更新企业信息库，新增' + ((i % 10) + 1) + '家企业备案信息',
            time: '2024-03-' + date + ' ' + String(hour).padStart(2, '0') + ':' + String(minute).padStart(2, '0') + ':00',
            status: '已处理',
            statusClass: 'status-active'
        });
    }
}

// 更新接收上报统计
function updateReceiveStats() {
    const assetCount = allReceiveData.filter(item => item.type === 'asset').length;
    const leakCount = allReceiveData.filter(item => item.type === 'leak').length;
    const eventCount = allReceiveData.filter(item => item.type === 'event').length;
    const databaseCount = allReceiveData.filter(item => item.type === 'database').length;

    const assetEl = document.getElementById('assetCount');
    const leakEl = document.getElementById('leakCount');
    const eventEl = document.getElementById('eventCount');
    const databaseEl = document.getElementById('databaseCount');

    if (assetEl) assetEl.textContent = assetCount;
    if (leakEl) leakEl.textContent = leakCount;
    if (eventEl) eventEl.textContent = eventCount;
    if (databaseEl) databaseEl.textContent = databaseCount;
}

// 渲染接收上报表格
function renderReceiveTable(page) {
    const tbody = document.getElementById('receiveTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const pageSize = 10;
    receiveTotalPages = Math.ceil(filteredReceiveData.length / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageData = filteredReceiveData.slice(startIndex, endIndex);

    pageData.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="receive-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td><span class="type-badge ${item.type}">${item.typeLabel}</span></td>
                <td>${item.province}</td>
                <td>${item.content}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${item.statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewReceiveDetail('${item.id}')">查看</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateReceivePagination();
}

// 更新接收上报分页
function updateReceivePagination() {
    const pageNumbersContainer = document.getElementById('receivePageNumbers');
    const totalPagesDisplay = document.getElementById('receiveTotalPagesDisplay');
    const prevBtn = document.getElementById('receivePrevBtn');
    const nextBtn = document.getElementById('receiveNextBtn');
    const pageRange = document.getElementById('receivePageRange');
    const pageSize = 10;
    const totalPages = receiveTotalPages;

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredReceiveData.length;
    }

    // 更新当前范围显示
    const startItem = (receiveCurrentPage - 1) * pageSize + 1;
    const endItem = Math.min(receiveCurrentPage * pageSize, filteredReceiveData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = receiveCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = receiveCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, receiveCurrentPage - 2);
    let endPage = Math.min(totalPages, receiveCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => loadReceiveData(1);
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        // 生成页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === receiveCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => loadReceiveData(i);
            pageNumbersContainer.appendChild(pageBtn);
        }

        // 如果总页数超过显示的页码数，添加省略号
        if (endPage < totalPages) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }
}

// 跳转输入框功能
function jumpToReceivePage() {
    const jumpInput = document.getElementById('receiveJumpToPage');
    const pageSize = 10;
    const totalPages = Math.ceil(filteredReceiveData.length / pageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    loadReceiveData(page);
    jumpInput.value = '';
}

// 加载接收上报数据
function loadReceiveData(page) {
    receiveCurrentPage = page;
    renderReceiveTable(page);
}

// 翻页
function changeReceivePage(direction) {
    if (direction === 'prev' && receiveCurrentPage > 1) {
        receiveCurrentPage--;
    } else if (direction === 'next' && receiveCurrentPage < receiveTotalPages) {
        receiveCurrentPage++;
    }
    loadReceiveData(receiveCurrentPage);
}

// 查看上报详情
function viewReceiveDetail(id) {
    const item = allReceiveData.find(r => r.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>上报ID</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>上报类型</td>
                        <td>${item.typeLabel}</td>
                    </tr>
                    <tr>
                        <td>来源省份</td>
                        <td>${item.province}</td>
                    </tr>
                    <tr>
                        <td>上报内容</td>
                        <td>${item.content}</td>
                    </tr>
                    <tr>
                        <td>上报时间</td>
                        <td>${item.time}</td>
                    </tr>
                    <tr>
                        <td>处理状态</td>
                        <td><span class="status-badge ${item.statusClass}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('receiveDetailContent').innerHTML = content;
        document.getElementById('receiveDetailModal').style.display = 'block';
    }
}

// ==================== 指令历史数据 ====================

// 存储指令历史数据
let allHistoryData = [];
window.allHistoryData = allHistoryData;
let historyCurrentPage = 1;
let historyTotalPages = 1;
let filteredHistoryData = [];

// 生成指令历史数据 - 固定25条独立数据
function generateHistoryData() {
    allHistoryData = [];
    window.allHistoryData = allHistoryData;

    const commandTypes = ['监测指令', '溯源指令', '配置指令', '检测指令', '通知指令', '统计指令'];
    const provinces = ['北京', '上海', '广东', '浙江', '江苏', '四川', '湖北', '湖南', '河南', '山东'];
    const results = ['执行成功', '执行成功', '执行成功', '执行成功', '执行成功', '部分成功', '已取消'];

    for (let i = 0; i < 25; i++) {
        const sendMonth = '2024-0' + (2 + Math.floor(i / 8));
        const sendDay = String(10 + Math.floor((i * 3) % 20)).padStart(2, '0');
        const completeMonth = '2024-0' + (2 + Math.floor(i / 8));
        const completeDay = String(15 + Math.floor((i * 5) % 15)).padStart(2, '0');
        const result = results[i % results.length];

        allHistoryData.push({
            id: 'CMD20240' + (20 - Math.floor(i / 10)) + String(i + 1).padStart(4, '0'),
            name: '历史巡检任务' + (i + 1),
            target: provinces[i % provinces.length],
            commandType: commandTypes[i % commandTypes.length],
            sendTime: sendMonth + '-' + sendDay + ' 10:00:00',
            completeTime: result === '已取消' ? '-' : completeMonth + '-' + completeDay + ' 18:00:00',
            result: result
        });
    }
}

// 渲染指令历史表格
function renderHistoryTable(page) {
    const tbody = document.getElementById('historyTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const pageSize = 10;
    historyTotalPages = Math.ceil(filteredHistoryData.length / pageSize) || 1;
    const startIndex = (page - 1) * pageSize;
    const endIndex = startIndex + pageSize;
    const pageData = filteredHistoryData.slice(startIndex, endIndex);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#999;">暂无历史记录</td></tr>';
        updateHistoryPagination();
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.target}</td>
                <td>${item.commandType}</td>
                <td>${item.sendTime}</td>
                <td>${item.completeTime}</td>
                <td>${item.result}</td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewHistoryDetail('${item.id}')">查看</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateHistoryPagination();
}

// 更新指令历史分页
function updateHistoryPagination() {
    const pageNumbersContainer = document.getElementById('historyPageNumbers');
    const totalPagesDisplay = document.getElementById('historyTotalPagesDisplay');
    const prevBtn = document.getElementById('historyPrevBtn');
    const nextBtn = document.getElementById('historyNextBtn');
    const pageRange = document.getElementById('historyPageRange');
    const pageSize = 10;
    const totalPages = historyTotalPages;

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredHistoryData.length;
    }

    // 更新当前范围显示
    const startItem = (historyCurrentPage - 1) * pageSize + 1;
    const endItem = Math.min(historyCurrentPage * pageSize, filteredHistoryData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = historyCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = historyCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, historyCurrentPage - 2);
    let endPage = Math.min(totalPages, historyCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => loadHistoryData(1);
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        // 生成页码按钮
        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === historyCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => loadHistoryData(i);
            pageNumbersContainer.appendChild(pageBtn);
        }

        // 如果总页数超过显示的页码数，添加省略号
        if (endPage < totalPages) {
            const ellipsis = document.createElement('span');
            ellipsis.className = 'page-ellipsis';
            ellipsis.textContent = '...';
            pageNumbersContainer.appendChild(ellipsis);
        }
    }
}

// 跳转输入框功能
function jumpToHistoryPage() {
    const jumpInput = document.getElementById('historyJumpToPage');
    const pageSize = 10;
    const totalPages = Math.ceil(filteredHistoryData.length / pageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    loadHistoryData(page);
    jumpInput.value = '';
}

// 加载指令历史数据
function loadHistoryData(page) {
    historyCurrentPage = page;
    renderHistoryTable(page);
}

// 翻页
function changeHistoryPage(direction) {
    if (direction === 'prev' && historyCurrentPage > 1) {
        historyCurrentPage--;
    } else if (direction === 'next' && historyCurrentPage < historyTotalPages) {
        historyCurrentPage++;
    }
    loadHistoryData(historyCurrentPage);
}

// 搜索历史指令
function searchHistory() {
    const searchValue = document.getElementById('historySearch')?.value.toLowerCase().trim();

    if (searchValue === '') {
        filteredHistoryData = [...allHistoryData];
    } else {
        filteredHistoryData = allHistoryData.filter(item =>
            item.id.toLowerCase().includes(searchValue) ||
            item.name.toLowerCase().includes(searchValue) ||
            item.target.toLowerCase().includes(searchValue) ||
            item.commandType.toLowerCase().includes(searchValue) ||
            item.result.toLowerCase().includes(searchValue)
        );
    }

    historyCurrentPage = 1;
    renderHistoryTable(historyCurrentPage);
}

// 筛选历史指令
function filterHistory() {
    const status = document.getElementById('historyStatusFilter')?.value;
    NotificationSystem.info('功能提示', '筛选状态：' + (status || '全部'));
}

// 查看历史详情
function viewHistoryDetail(id) {
    const item = allHistoryData.find(h => h.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>指令编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>指令名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>目标省份</td>
                        <td>${item.target}</td>
                    </tr>
                    <tr>
                        <td>指令类型</td>
                        <td>${item.commandType}</td>
                    </tr>
                    <tr>
                        <td>下发时间</td>
                        <td>${item.sendTime}</td>
                    </tr>
                    <tr>
                        <td>完成时间</td>
                        <td>${item.completeTime}</td>
                    </tr>
                    <tr>
                        <td>执行结果</td>
                        <td>${item.result}</td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('historyDetailContent').innerHTML = content;
        document.getElementById('historyDetailModal').style.display = 'block';
    }
}