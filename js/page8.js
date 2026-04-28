// 企业身份识别数据
const senderData = [];
const senderTypes = ['邮箱地址', '机器名', '登录名', 'URL'];
const senderEnterprises = ['某科技有限公司', '某工业集团', '某通信公司', '某数据公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司'];
const senderDomains = ['company.com', 'industrial.com', 'comm.com', 'enterprise.com', 'data.com', 'tech.com', 'finance.com', 'network.com', 'cloud.com', 'service.com'];
const senderMethods = ['手动添加', '自动识别'];
const senderStatuses = ['启用', '停用'];

for (let i = 1; i <= 178; i++) {
    const id = 'SND' + String(i).padStart(3, '0');
    const type = senderTypes[Math.floor(Math.random() * senderTypes.length)];
    const identifier = type === '邮箱地址' ? `user${i}@${senderDomains[Math.floor(Math.random() * senderDomains.length)]}` :
                       type === '机器名' ? `PC-WORKSTATION-${String(i).padStart(2, '0')}` :
                       type === '登录名' ? `user_${['admin', 'root', 'guest', 'operator'][Math.floor(Math.random() * 4)]}_${i}` :
                       `https://api${i}.${senderDomains[Math.floor(Math.random() * senderDomains.length)]}/data`;
    const enterprise = senderEnterprises[Math.floor(Math.random() * senderEnterprises.length)];
    const domain = senderDomains[Math.floor(Math.random() * senderDomains.length)];
    const method = senderMethods[Math.floor(Math.random() * senderMethods.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const time = `2024-03-${day} ${hour}:${minute}:00`;
    const status = senderStatuses[Math.floor(Math.random() * senderStatuses.length)];
    
    senderData.push({ id, type, identifier, enterprise, domain, method, time, status });
}
window.senderData = senderData;

const receiverData = [];
const receiverTypes = ['邮箱地址', 'URL'];
const receiverEnterprises = ['目标公司 A', '目标公司 B', '外部服务 C', '合作伙伴 D', '供应商 E', '客户 F', '代理商 G', '服务商 H'];
const receiverMethods = ['手动添加', '自动识别'];
const receiverStatuses = ['启用', '停用'];

for (let i = 1; i <= 50; i++) {
    const id = 'RCV' + String(i).padStart(3, '0');
    const type = receiverTypes[Math.floor(Math.random() * receiverTypes.length)];
    const identifier = type === '邮箱地址' ? `contact${i}@target${i}.com` :
                       `https://external-api${i}.com/upload`;
    const enterprise = receiverEnterprises[Math.floor(Math.random() * receiverEnterprises.length)];
    const method = receiverMethods[Math.floor(Math.random() * receiverMethods.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const time = `2024-03-${day} ${hour}:${minute}:00`;
    const status = receiverStatuses[Math.floor(Math.random() * receiverStatuses.length)];
    
    receiverData.push({ id, type, identifier, enterprise, method, time, status });
}
window.receiverData = receiverData;

// 分页功能实现
let currentPageRules = 1;
let currentPageRecords = 1;
const itemsPerPage = 5;

// 更新统计数据
function updateIdentityStats() {
    // 已识别企业数（唯一企业计数）
    const enterprises = new Set();
    senderData.forEach(item => enterprises.add(item.enterprise));
    receiverData.forEach(item => enterprises.add(item.enterprise));

    // 邮箱识别数（识别类型为邮箱地址的发送者 + 接收者）
    const emailSenderCount = senderData.filter(item => item.type === '邮箱地址').length;
    const emailReceiverCount = receiverData.filter(item => item.type === '邮箱地址').length;
    const emailCount = emailSenderCount + emailReceiverCount;

    // IP识别数（识别类型为机器名/IP相关 + URL类型视为IP关联）
    const ipSenderCount = senderData.filter(item => item.type === '机器名' || item.type === '登录名').length;
    const ipCount = ipSenderCount;

    // 识别规则总数 / 启用数 / 停用数
    const rulesCount = rulesData.length;
    const rulesEnabled = rulesData.filter(item => item.status === '已启用').length;
    const rulesDisabled = rulesData.filter(item => item.status === '已停用').length;

    // 识别记录总数 / 成功 / 失败
    const recordsCount = recordsData.length;
    const recordsSuccess = recordsData.filter(item => item.result === 'success').length;
    const recordsFail = recordsData.filter(item => item.result === 'fail').length;

    // 更新顶部统计卡片
    const topStatCards = document.querySelectorAll('.stats-cards:first-of-type .stat-card');
    if (topStatCards.length >= 4) {
        topStatCards[0].querySelector('.stat-value').textContent = enterprises.size;
        topStatCards[1].querySelector('.stat-value').textContent = recordsCount;
        topStatCards[2].querySelector('.stat-value').textContent = emailCount;
        topStatCards[3].querySelector('.stat-value').textContent = ipCount;
    }

    // 更新识别规则配置Tab内统计
    const rulesStatEl = id => document.getElementById(id);
    if (rulesStatEl('rulesTotalCount')) rulesStatEl('rulesTotalCount').textContent = rulesCount;
    if (rulesStatEl('rulesEnabledCount')) rulesStatEl('rulesEnabledCount').textContent = rulesEnabled;
    if (rulesStatEl('rulesDisabledCount')) rulesStatEl('rulesDisabledCount').textContent = rulesDisabled;

    // 更新识别记录Tab内统计
    if (rulesStatEl('recordsTotalCount')) rulesStatEl('recordsTotalCount').textContent = recordsCount;
    if (rulesStatEl('recordsSuccessCount')) rulesStatEl('recordsSuccessCount').textContent = recordsSuccess;
    if (rulesStatEl('recordsFailCount')) rulesStatEl('recordsFailCount').textContent = recordsFail;
}

function switchIdentityTab(tabName) {
    // 隐藏所有标签内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    document.querySelectorAll('.sub-tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // 取消所有标签按钮的激活状态
    document.querySelectorAll('.identity-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });

    // 显示选中的标签内容
    const targetTab = document.getElementById(tabName + 'Tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }

    // 激活对应的按钮
    document.querySelectorAll('.identity-tabs .tab-btn').forEach(btn => {
        if (btn.textContent.includes('发送者') && tabName === 'sender') btn.classList.add('active');
        if (btn.textContent.includes('接收者') && tabName === 'receiver') btn.classList.add('active');
        if (btn.textContent.includes('识别规则') && tabName === 'rules') btn.classList.add('active');
        if (btn.textContent.includes('识别记录') && tabName === 'records') btn.classList.add('active');
    });
}

    // 激活选中的标签按钮
    event.target.classList.add('active');
    
    // 清理现有分页
    cleanupPagination();
    
    // 根据当前标签初始化相应功能
    setTimeout(() => {
        if (tabName === 'rules') {
            initializeRulesTab();
        } else if (tabName === 'records') {
            initializeRecordsTab();
        }
    }, 50);

// 清理所有分页控件
function cleanupPagination() {
    // 清理规则分页
    const rulesTab = document.getElementById('rulesTab');
    if (rulesTab) {
        const paginationControls = rulesTab.querySelectorAll('.pagination-controls');
        paginationControls.forEach(control => control.remove());
    }
    
    // 清理记录分页
    const recordsTab = document.getElementById('recordsTab');
    if (recordsTab) {
        const paginationControls = recordsTab.querySelectorAll('.pagination-controls');
        paginationControls.forEach(control => control.remove());
    }
}

// 初始化规则标签
function initializeRulesTab() {
    currentPageRules = 1; // 重置到第一页
    updateIdentityStats(); // 更新统计卡片
    renderRulesTable(rulesData);
    createRulesPagination();
}

// 初始化记录标签
function initializeRecordsTab() {
    currentPageRecords = 1; // 重置到第一页
    updateIdentityStats(); // 更新统计卡片
    renderRecordsTable(recordsData);
    createRecordsPagination();
}

// 创建规则分页控件
function createRulesPagination() {
    const rulesTab = document.getElementById('rulesTab');
    if (!rulesTab) return;
    
    // 确保只添加一次
    const existingPagination = rulesTab.querySelector('.pagination-controls');
    if (existingPagination) {
        existingPagination.remove();
    }
    
    // 创建分页控件
    const paginationContainer = document.createElement('div');
    paginationContainer.className = 'pagination-controls';
    
    // 计算总页数
    const totalPages = Math.ceil(rulesData.length / itemsPerPage);
    
    paginationContainer.innerHTML = `
        <div class="pagination">
            <button class="page-btn prev-page" ${currentPageRules === 1 ? 'disabled' : ''}>上一页</button>
            <div class="page-numbers">
                ${generatePageNumbers(currentPageRules, totalPages)}
            </div>
            <span class="page-info">共 ${totalPages} 页</span>
            <button class="page-btn next-page" ${currentPageRules === totalPages ? 'disabled' : ''}>下一页</button>
        </div>
    `;
    
    // 在表格后插入分页控件
    const tableContainer = rulesTab.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.parentNode.insertBefore(paginationContainer, tableContainer.nextSibling);
    }
    
    // 绑定分页事件
    setTimeout(() => setupRulesPaginationEvents(), 100);
}

// 创建记录分页控件
function createRecordsPagination() {
    const recordsTab = document.getElementById('recordsTab');
    if (!recordsTab) return;
    
    // 确保只添加一次
    const existingPagination = recordsTab.querySelector('.pagination-controls');
    if (existingPagination) {
        existingPagination.remove();
    }
    
    // 创建分页控件
    const paginationContainer = document.createElement('div');
    paginationContainer.className = 'pagination-controls';
    
    // 计算总页数
    const totalPages = Math.ceil(recordsData.length / itemsPerPage);
    
    paginationContainer.innerHTML = `
        <div class="pagination">
            <button class="page-btn prev-page" ${currentPageRecords === 1 ? 'disabled' : ''}>上一页</button>
            <div class="page-numbers">
                ${generatePageNumbers(currentPageRecords, totalPages)}
            </div>
            <span class="page-info">共 ${totalPages} 页</span>
            <button class="page-btn next-page" ${currentPageRecords === totalPages ? 'disabled' : ''}>下一页</button>
        </div>
    `;
    
    // 在表格后插入分页控件
    const tableContainer = recordsTab.querySelector('.table-container');
    if (tableContainer) {
        tableContainer.parentNode.insertBefore(paginationContainer, tableContainer.nextSibling);
    }
    
    // 绑定分页事件
    setTimeout(() => setupRecordsPaginationEvents(), 100);
}

// 生成页码按钮
function generatePageNumbers(currentPage, totalPages) {
    let html = '';
    
    // 计算显示的页码范围
    let startPage = Math.max(1, currentPage - 1);
    let endPage = Math.min(totalPages, currentPage + 1);
    
    // 如果总页数超过3页且当前页在开头或结尾，调整范围
    if (totalPages > 3) {
        if (currentPage <= 2) {
            endPage = 3;
        } else if (currentPage >= totalPages - 1) {
            startPage = totalPages - 2;
        }
    }
    
    // 生成页码按钮
    for (let i = startPage; i <= endPage; i++) {
        html += `<button class="page-number ${i === currentPage ? 'active' : ''}">${i}</button>`;
    }
    
    return html;
}

// 设置规则分页事件
function setupRulesPaginationEvents() {
    const rulesTab = document.getElementById('rulesTab');
    if (!rulesTab) return;
    
    const pagination = rulesTab.querySelector('.pagination');
    if (!pagination) return;
    
    // 上一页按钮
    const prevBtn = pagination.querySelector('.prev-page');
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPageRules > 1) {
                switchRulesPage(currentPageRules - 1);
            }
        });
    }
    
    // 下一页按钮
    const nextBtn = pagination.querySelector('.next-page');
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            const totalPages = Math.ceil(rulesData.length / itemsPerPage);
            if (currentPageRules < totalPages) {
                switchRulesPage(currentPageRules + 1);
            }
        });
    }
    
    // 页码按钮
    const pageNumbers = pagination.querySelectorAll('.page-number');
    pageNumbers.forEach((button, index) => {
        button.addEventListener('click', function() {
            const pageNumber = parseInt(this.textContent);
            switchRulesPage(pageNumber);
        });
    });
}

// 设置记录分页事件
function setupRecordsPaginationEvents() {
    const recordsTab = document.getElementById('recordsTab');
    if (!recordsTab) return;
    
    const pagination = recordsTab.querySelector('.pagination');
    if (!pagination) return;
    
    // 上一页按钮
    const prevBtn = pagination.querySelector('.prev-page');
    if (prevBtn) {
        prevBtn.addEventListener('click', function() {
            if (currentPageRecords > 1) {
                switchRecordsPage(currentPageRecords - 1);
            }
        });
    }
    
    // 下一页按钮
    const nextBtn = pagination.querySelector('.next-page');
    if (nextBtn) {
        nextBtn.addEventListener('click', function() {
            const totalPages = Math.ceil(recordsData.length / itemsPerPage);
            if (currentPageRecords < totalPages) {
                switchRecordsPage(currentPageRecords + 1);
            }
        });
    }
    
    // 页码按钮
    const pageNumbers = pagination.querySelectorAll('.page-number');
    pageNumbers.forEach((button, index) => {
        button.addEventListener('click', function() {
            const pageNumber = parseInt(this.textContent);
            switchRecordsPage(pageNumber);
        });
    });
}

function searchSender() {
    const searchValue = document.getElementById('senderSearch')?.value.toLowerCase();
    if (searchValue === '') {
        renderSenderTable(senderData);
    } else {
        const filtered = senderData.filter(item =>
            item.identifier.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue)
        );
        renderSenderTable(filtered);
    }
}

function renderSenderTable(data) {
    const tbody = document.getElementById('senderTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    data.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.type}</td>
                <td>${item.identifier}</td>
                <td>${item.enterprise}</td>
                <td>${item.domain}</td>
                <td>${item.method}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewSenderDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editSender('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteSender('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function editSender(id) {
    showSenderModal('edit');

    const item = senderData.find(s => s.id === id);
    if (item) {
        document.getElementById('senderType').value = item.type;
        document.getElementById('senderIdentifier').value = item.identifier;
        document.getElementById('senderEnterprise').value = item.enterprise;
        document.getElementById('senderDomain').value = item.domain;
        document.getElementById('senderMethod').value = item.method;
        document.getElementById('senderStatus').value = item.status === '启用' ? '已启用' : '已停用';
        document.getElementById('senderId').value = item.id;
    }
}

function deleteSender(id) {
    if (confirm('确定要删除该识别规则吗？')) {
        const index = senderData.findIndex(item => item.id === id);
        if (index > -1) {
            senderData.splice(index, 1);
            renderSenderTable(senderData);
            updateIdentityStats();
            NotificationSystem.success('删除成功', '已成功删除！');
        }
    }
}

function searchReceiver() {
    const searchValue = document.getElementById('receiverSearch')?.value.toLowerCase();
    if (searchValue === '') {
        renderReceiverTable(receiverData);
    } else {
        const filtered = receiverData.filter(item =>
            item.identifier.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue)
        );
        renderReceiverTable(filtered);
    }
}

function renderReceiverTable(data) {
    const tbody = document.getElementById('receiverTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    data.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.type}</td>
                <td>${item.identifier}</td>
                <td>${item.enterprise}</td>
                <td>${item.method}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewReceiverDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editReceiver('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteReceiver('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function editReceiver(id) {
    showReceiverModal('edit');

    const item = receiverData.find(r => r.id === id);
    if (item) {
        document.getElementById('receiverType').value = item.type;
        document.getElementById('receiverIdentifier').value = item.identifier;
        document.getElementById('receiverEnterprise').value = item.enterprise;
        document.getElementById('receiverMethod').value = item.method;
        document.getElementById('receiverStatus').value = item.status === '启用' ? '已启用' : '已停用';
        document.getElementById('receiverId').value = item.id;
    }
}

function deleteReceiver(id) {
    if (confirm('确定要删除该识别规则吗？')) {
        const index = receiverData.findIndex(item => item.id === id);
        if (index > -1) {
            receiverData.splice(index, 1);
            renderReceiverTable(receiverData);
            updateIdentityStats();
            NotificationSystem.success('删除成功', '已成功删除！');
        }
    }
}

function showSenderModal(type) {
    const modal = document.getElementById('senderModal');
    const title = document.getElementById('senderModalTitle');
    const form = document.getElementById('senderForm');

    if (type === 'edit') {
        title.textContent = '编辑发送者识别规则';
        addHiddenField(form, 'senderId');
    } else {
        title.textContent = '新增发送者识别规则';
        removeHiddenField(form, 'senderId');
    }

    document.getElementById('senderForm').reset();
    modal.style.display = 'block';
}

function saveSender() {
    const type = document.getElementById('senderType').value;
    const identifier = document.getElementById('senderIdentifier').value;
    const enterprise = document.getElementById('senderEnterprise').value;
    const domain = document.getElementById('senderDomain').value;
    const method = document.getElementById('senderMethod').value;
    const status = document.getElementById('senderStatus').value;

    if (!type || !identifier || !enterprise || !domain || !method) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const title = document.getElementById('senderModalTitle').textContent;
    if (title === '编辑发送者识别规则') {
        const id = document.getElementById('senderId').value;
        const index = senderData.findIndex(item => item.id === id);
        if (index > -1) {
            senderData[index] = { id, type, identifier, enterprise, domain, method, time: senderData[index].time, status };
            renderSenderTable(senderData);
            closeSenderModal();
            NotificationSystem.success('编辑成功', '已成功编辑！');
            return;
        }
    }

    const newItem = {
        id: 'SND' + String(senderData.length + 1).padStart(3, '0'),
        type,
        identifier,
        enterprise,
        domain,
        method,
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        status: status === '已启用' ? '启用' : '停用'
    };
    senderData.unshift(newItem);
    renderSenderTable(senderData);
    updateIdentityStats();
    closeSenderModal();
    NotificationSystem.success('保存成功', '已成功保存！');
}

function closeSenderModal() {
    document.getElementById('senderModal').style.display = 'none';
}

// 发送者识别详情
function viewSenderDetail(id) {
    const item = senderData.find(s => s.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>规则编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>识别类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>识别标识</td>
                        <td><code>${item.identifier}</code></td>
                    </tr>
                    <tr>
                        <td>关联企业</td>
                        <td>${item.enterprise}</td>
                    </tr>
                    <tr>
                        <td>域名/机器名</td>
                        <td>${item.domain}</td>
                    </tr>
                    <tr>
                        <td>识别方式</td>
                        <td>${item.method}</td>
                    </tr>
                    <tr>
                        <td>添加时间</td>
                        <td>${item.time}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('senderDetailContent').innerHTML = content;
        document.getElementById('senderDetailModal').style.display = 'block';
    }
}

function closeSenderDetailModal() {
    document.getElementById('senderDetailModal').style.display = 'none';
}

function closeReceiverModal() {
    document.getElementById('receiverModal').style.display = 'none';
}

// 接收者识别详情
function viewReceiverDetail(id) {
    const item = receiverData.find(r => r.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>规则编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>识别类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>识别标识</td>
                        <td><code>${item.identifier}</code></td>
                    </tr>
                    <tr>
                        <td>关联企业</td>
                        <td>${item.enterprise}</td>
                    </tr>
                    <tr>
                        <td>识别方式</td>
                        <td>${item.method}</td>
                    </tr>
                    <tr>
                        <td>添加时间</td>
                        <td>${item.time}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('receiverDetailContent').innerHTML = content;
        document.getElementById('receiverDetailModal').style.display = 'block';
    }
}

function closeReceiverDetailModal() {
    document.getElementById('receiverDetailModal').style.display = 'none';
}

function closeRulesModal() {
    document.getElementById('rulesModal').style.display = 'none';
}

// 识别规则详情
function viewRulesDetail(id) {
    const item = rulesData.find(r => r.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>规则编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>规则名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>规则类型</td>
                        <td><span class="type-badge ${item.type}">${item.typeName}</span></td>
                    </tr>
                    <tr>
                        <td>匹配模式</td>
                        <td><code>${item.pattern}</code></td>
                    </tr>
                    <tr>
                        <td>优先级</td>
                        <td>${item.priority}</td>
                    </tr>
                    <tr>
                        <td>适用目标</td>
                        <td>${item.target}</td>
                    </tr>
                    <tr>
                        <td>创建时间</td>
                        <td>${item.createTime}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('rulesDetailContent').innerHTML = content;
        document.getElementById('rulesDetailModal').style.display = 'block';
    }
}

function closeRulesDetailModal() {
    document.getElementById('rulesDetailModal').style.display = 'none';
}

function showReceiverModal(type) {
    const modal = document.getElementById('receiverModal');
    const title = document.getElementById('receiverModalTitle');
    const form = document.getElementById('receiverForm');

    if (type === 'edit') {
        title.textContent = '编辑接收者识别规则';
        addHiddenField(form, 'receiverId');
    } else {
        title.textContent = '新增接收者识别规则';
        removeHiddenField(form, 'receiverId');
    }

    document.getElementById('receiverForm').reset();
    modal.style.display = 'block';
}

function saveReceiver() {
    const type = document.getElementById('receiverType').value;
    const identifier = document.getElementById('receiverIdentifier').value;
    const enterprise = document.getElementById('receiverEnterprise').value;
    const method = document.getElementById('receiverMethod').value;
    const status = document.getElementById('receiverStatus').value;

    if (!type || !identifier || !enterprise || !method) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const title = document.getElementById('receiverModalTitle').textContent;
    if (title === '编辑接收者识别规则') {
        const id = document.getElementById('receiverId').value;
        const index = receiverData.findIndex(item => item.id === id);
        if (index > -1) {
            receiverData[index] = { id, type, identifier, enterprise, method, time: receiverData[index].time, status };
            renderReceiverTable(receiverData);
            closeReceiverModal();
            NotificationSystem.success('编辑成功', '已成功编辑！');
            return;
        }
    }

    const newItem = {
        id: 'RCV' + String(receiverData.length + 1).padStart(3, '0'),
        type,
        identifier,
        enterprise,
        method,
        time: new Date().toLocaleString('zh-CN', { hour12: false }),
        status: status === '已启用' ? '启用' : '停用'
    };
    receiverData.unshift(newItem);
    renderReceiverTable(receiverData);
    updateIdentityStats();
    closeReceiverModal();
    NotificationSystem.success('保存成功', '已成功保存！');
}

function closeReceiverModal() {
    document.getElementById('receiverModal').style.display = 'none';
}

function addHiddenField(form, id) {
    let field = document.getElementById(id);
    if (!field) {
        field = document.createElement('input');
        field.type = 'hidden';
        field.id = id;
        form.insertBefore(field, form.firstChild);
    }
}

function removeHiddenField(form, id) {
    const field = document.getElementById(id);
    if (field) {
        field.remove();
    }
}

// 开关切换事件
document.querySelectorAll('.switch input[type="checkbox"]').forEach(checkbox => {
    checkbox.addEventListener('change', function() {
        const status = this.checked ? '已启用' : '已停用';
        const statusText = this.closest('.method-status')?.querySelector('.status-text');
        if (statusText) {
            statusText.textContent = status;
        }
        console.log('识别方法状态已更新：', status);
    });
});

// 初始化表格
document.addEventListener('DOMContentLoaded', function() {
    renderSenderTable(senderData);
    renderReceiverTable(receiverData);
    renderRulesTable(rulesData);
    renderRecordsTable(recordsData);
    updateIdentityStats();
    
    // 默认初始化规则分页
    setTimeout(() => {
        initializeRulesTab();
    }, 100);
});

// 分页功能函数
function switchRulesPage(pageNumber) {
    currentPageRules = pageNumber;
    updateRulesPaginationUI();
    paginateRulesData();
}

function switchRecordsPage(pageNumber) {
    currentPageRecords = pageNumber;
    updateRecordsPaginationUI();
    paginateRecordsData();
}

function updateRulesPaginationUI() {
    const rulesTab = document.getElementById('rulesTab');
    if (!rulesTab) return;
    
    const pagination = rulesTab.querySelector('.pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(rulesData.length / itemsPerPage);
    const prevButton = pagination.querySelector('.prev-page');
    const nextButton = pagination.querySelector('.next-page');
    
    // 更新按钮状态
    if (prevButton) prevButton.disabled = currentPageRules === 1;
    if (nextButton) nextButton.disabled = currentPageRules === totalPages;
    
    // 更新页码按钮
    const pageNumbers = pagination.querySelectorAll('.page-number');
    pageNumbers.forEach((button) => {
        const pageNum = parseInt(button.textContent);
        button.classList.toggle('active', pageNum === currentPageRules);
    });
}

function updateRecordsPaginationUI() {
    const recordsTab = document.getElementById('recordsTab');
    if (!recordsTab) return;
    
    const pagination = recordsTab.querySelector('.pagination');
    if (!pagination) return;
    
    const totalPages = Math.ceil(recordsData.length / itemsPerPage);
    const prevButton = pagination.querySelector('.prev-page');
    const nextButton = pagination.querySelector('.next-page');
    
    // 更新按钮状态
    if (prevButton) prevButton.disabled = currentPageRecords === 1;
    if (nextButton) nextButton.disabled = currentPageRecords === totalPages;
    
    // 更新页码按钮
    const pageNumbers = pagination.querySelectorAll('.page-number');
    pageNumbers.forEach((button) => {
        const pageNum = parseInt(button.textContent);
        button.classList.toggle('active', pageNum === currentPageRecords);
    });
}

function paginateRulesData() {
    const startIndex = (currentPageRules - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = rulesData.slice(startIndex, endIndex);
    renderRulesTable(paginatedData);
}

function paginateRecordsData() {
    const startIndex = (currentPageRecords - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const paginatedData = recordsData.slice(startIndex, endIndex);
    renderRecordsTable(paginatedData);
}

// 识别规则配置相关函数
const rulesData = [
    { id: 'RULE001', name: '企业邮箱识别规则', type: 'email', typeName: '邮箱规则', pattern: '@company.com', priority: '高', target: '发送者', createTime: '2024-03-15 10:00:00', status: '已启用' },
    { id: 'RULE002', name: '内网IP段识别', type: 'ip', typeName: 'IP规则', pattern: '192.168.*', priority: '高', target: '发送者', createTime: '2024-03-15 11:30:00', status: '已启用' },
    { id: 'RULE003', name: '官方域名识别', type: 'domain', typeName: '域名规则', pattern: '*.gov.cn', priority: '中', target: '接收者', createTime: '2024-03-16 09:15:00', status: '已启用' },
    { id: 'RULE004', name: 'API接口URL识别', type: 'url', typeName: 'URL规则', pattern: '/api/*', priority: '中', target: '发送者', createTime: '2024-03-16 14:20:00', status: '已启用' },
    { id: 'RULE005', name: '外部邮箱过滤', type: 'email', typeName: '邮箱规则', pattern: '*@gmail.com', priority: '低', target: '接收者', createTime: '2024-03-17 10:45:00', status: '已停用' }
];
window.rulesData = rulesData;

function searchRules() {
    const searchValue = document.getElementById('rulesSearch')?.value.toLowerCase();
    if (searchValue === '') {
        initializeRulesTab(); // 重置并显示所有数据
    } else {
        const filtered = rulesData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.pattern.toLowerCase().includes(searchValue)
        );
        renderRulesTable(filtered);
        // 更新分页以匹配过滤后的数据
        updateRulesPaginationUI();
    }
}

function filterRules() {
    const typeFilter = document.getElementById('rulesTypeFilter')?.value;
    let filtered = rulesData;

    if (typeFilter) {
        filtered = filtered.filter(item => item.type === typeFilter);
    }

    renderRulesTable(filtered);
    // 更新分页以匹配过滤后的数据
    updateRulesPaginationUI();
}

function renderRulesTable(data) {
    const tbody = document.getElementById('rulesTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    
    // 如果没有数据，显示无数据提示
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align: center; padding: 20px;">暂无数据</td></tr>';
        return;
    }

    data.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td><span class="type-badge ${item.type}">${item.typeName}</span></td>
                <td>${item.pattern}</td>
                <td>${item.priority}</td>
                <td>${item.target}</td>
                <td>${item.createTime}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewRulesDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editRules('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteRules('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function editRules(id) {
    showRulesModal('edit');

    const item = rulesData.find(r => r.id === id);
    if (item) {
        document.getElementById('rulesName').value = item.name;
        document.getElementById('rulesType').value = item.type;
        document.getElementById('rulesPattern').value = item.pattern;
        document.getElementById('rulesPriority').value = item.priority;
        document.getElementById('rulesTarget').value = item.target;
        document.getElementById('rulesStatus').value = item.status;
        addHiddenField(document.getElementById('rulesForm'), 'rulesId');
        document.getElementById('rulesId').value = item.id;
    }
}

function deleteRules(id) {
    if (confirm('确定要删除该识别规则吗？')) {
        const index = rulesData.findIndex(item => item.id === id);
        if (index > -1) {
            rulesData.splice(index, 1);
            renderRulesTable(rulesData);
            updateIdentityStats();
            NotificationSystem.success('删除成功', '已成功删除！');
        }
    }
}

function showRulesModal(type) {
    const modal = document.getElementById('rulesModal');
    const title = document.getElementById('rulesModalTitle');
    const form = document.getElementById('rulesForm');

    if (type === 'edit') {
        title.textContent = '编辑识别规则';
    } else {
        title.textContent = '新增识别规则';
        removeHiddenField(form, 'rulesId');
        document.getElementById('rulesForm').reset();
    }

    modal.style.display = 'block';
}

function closeRulesModal() {
    document.getElementById('rulesModal').style.display = 'none';
}

function saveRules() {
    const name = document.getElementById('rulesName').value;
    const type = document.getElementById('rulesType').value;
    const pattern = document.getElementById('rulesPattern').value;
    const priority = document.getElementById('rulesPriority').value;
    const target = document.getElementById('rulesTarget').value;
    const status = document.getElementById('rulesStatus').value;

    if (!name || !type || !pattern || !priority || !target) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const title = document.getElementById('rulesModalTitle').textContent;
    if (title === '编辑识别规则') {
        const id = document.getElementById('rulesId').value;
        const index = rulesData.findIndex(item => item.id === id);
        if (index > -1) {
            const typeNames = { email: '邮箱规则', ip: 'IP规则', domain: '域名规则', url: 'URL规则' };
            rulesData[index] = {
                id,
                name,
                type,
                typeName: typeNames[type],
                pattern,
                priority,
                target,
                createTime: rulesData[index].createTime,
                status
            };
            renderRulesTable(rulesData);
            closeRulesModal();
            NotificationSystem.success('编辑成功', '已成功编辑！');
            return;
        }
    }

    const typeNames = { email: '邮箱规则', ip: 'IP规则', domain: '域名规则', url: 'URL规则' };
    const newItem = {
        id: 'RULE' + String(rulesData.length + 1).padStart(3, '0'),
        name,
        type,
        typeName: typeNames[type],
        pattern,
        priority,
        target,
        createTime: new Date().toLocaleString('zh-CN', { hour12: false }),
        status
    };
    rulesData.unshift(newItem);
    renderRulesTable(rulesData);
    updateIdentityStats();
    closeRulesModal();
    NotificationSystem.success('保存成功', '已成功保存！');
}

function exportRules() {
    const data = getSelectedRows(window.rulesData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.typeName, item.pattern, item.priority, item.target, item.createTime, item.status]),
        ['规则编号', '规则名称', '规则类型', '匹配模式', '优先级', '适用目标', '创建时间', '状态'],
        [{wch:14},{wch:20},{wch:12},{wch:15},{wch:8},{wch:10},{wch:18},{wch:10}],
        '识别规则', '识别规则配置'
    );
}

function exportRecords() {
    const data = getSelectedRows(window.recordsData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.typeName, item.identifier, item.enterprise, item.rule, item.time, item.resultName]),
        ['记录ID', '识别类型', '识别标识', '识别企业', '使用规则', '识别时间', '识别结果'],
        [{wch:16},{wch:12},{wch:25},{wch:15},{wch:16},{wch:18},{wch:10}],
        '识别记录', '识别记录'
    );
}

function exportSender() {
    const data = getSelectedRows(window.senderData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.type, item.identifier, item.enterprise, item.domain, item.method, item.time, item.status]),
        ['ID', '类型', '标识', '企业', '域名', '识别方式', '时间', '状态'],
        [{wch:10},{wch:12},{wch:25},{wch:15},{wch:15},{wch:12},{wch:18},{wch:10}],
        '发送者识别', '发送者识别'
    );
}

function exportReceiver() {
    const data = getSelectedRows(window.receiverData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.type, item.identifier, item.enterprise, item.method, item.time, item.status]),
        ['ID', '类型', '标识', '企业', '识别方式', '时间', '状态'],
        [{wch:10},{wch:12},{wch:25},{wch:15},{wch:12},{wch:18},{wch:10}],
        '接收者识别', '接收者识别'
    );
}

function toggleSelectAll(type) {
    const idMap = { sender: 'selectAllSender', receiver: 'selectAllReceiver', rules: 'selectAllRules', records: 'selectAllRecords' };
    const selectAll = document.getElementById(idMap[type]);
    if (selectAll) {
        const checkboxes = document.querySelectorAll('.row-checkbox');
        checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }
}
const recordsData = [
    { id: 'REC20240320001', type: 'sender', typeName: '发送者识别', identifier: 'admin@tech.com', enterprise: '某科技有限公司', rule: '企业邮箱识别规则', time: '2024-03-20 15:30:00', result: 'success', resultName: '成功' },
    { id: 'REC20240320002', type: 'receiver', typeName: '接收者识别', identifier: 'contact@target.com', enterprise: '目标公司B', rule: '邮箱地址识别', time: '2024-03-20 14:15:00', result: 'success', resultName: '成功' },
    { id: 'REC20240320003', type: 'sender', typeName: '发送者识别', identifier: '192.168.1.100', enterprise: '某工业集团', rule: '内网IP段识别', time: '2024-03-20 13:45:00', result: 'fail', resultName: '失败' },
    { id: 'REC20240320004', type: 'receiver', typeName: '接收者识别', identifier: 'https://api.service.com', enterprise: '外部服务C', rule: 'URL识别', time: '2024-03-20 12:30:00', result: 'success', resultName: '成功' },
    { id: 'REC20240320005', type: 'sender', typeName: '发送者识别', identifier: 'PC-USER-001', enterprise: '某通信公司', rule: '机器名识别', time: '2024-03-20 11:20:00', result: 'success', resultName: '成功' },
    { id: 'REC20240320006', type: 'receiver', typeName: '接收者识别', identifier: 'user@unknown.com', enterprise: '未知企业', rule: '-', time: '2024-03-20 10:15:00', result: 'fail', resultName: '失败' }
];
window.recordsData = recordsData;

function searchRecords() {
    const searchValue = document.getElementById('recordsSearch')?.value.toLowerCase();
    if (searchValue === '') {
        initializeRecordsTab(); // 重置并显示所有数据
    } else {
        const filtered = recordsData.filter(item =>
            item.identifier.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue)
        );
        renderRecordsTable(filtered);
        // 更新分页以匹配过滤后的数据
        updateRecordsPaginationUI();
    }
}

function filterRecords() {
    const typeFilter = document.getElementById('recordsTypeFilter')?.value;
    const resultFilter = document.getElementById('recordsResultFilter')?.value;
    let filtered = recordsData;

    if (typeFilter) {
        filtered = filtered.filter(item => item.type === typeFilter);
    }

    if (resultFilter) {
        filtered = filtered.filter(item => item.result === resultFilter);
    }

    renderRecordsTable(filtered);
    // 更新分页以匹配过滤后的数据
    updateRecordsPaginationUI();
}

function renderRecordsTable(data) {
    const tbody = document.getElementById('recordsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    
    // 如果没有数据，显示无数据提示
    if (data.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align: center; padding: 20px;">暂无数据</td></tr>';
        return;
    }

    data.forEach(item => {
        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.typeName}</td>
                <td>${item.identifier}</td>
                <td>${item.enterprise}</td>
                <td>${item.rule}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${item.result === 'success' ? 'status-active' : 'status-inactive'}">${item.resultName}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewRecord('${item.id}')">查看</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });
}

function viewRecord(id) {
    const item = recordsData.find(r => r.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>记录ID</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>识别类型</td>
                        <td>${item.typeName}</td>
                    </tr>
                    <tr>
                        <td>识别标识</td>
                        <td>${item.identifier}</td>
                    </tr>
                    <tr>
                        <td>识别企业</td>
                        <td>${item.enterprise}</td>
                    </tr>
                    <tr>
                        <td>使用规则</td>
                        <td>${item.rule}</td>
                    </tr>
                    <tr>
                        <td>识别时间</td>
                        <td>${item.time}</td>
                    </tr>
                    <tr>
                        <td>识别结果</td>
                        <td><span class="status-badge ${item.result === 'success' ? 'status-active' : 'status-inactive'}">${item.resultName}</span></td>
                    </tr>
                </table>
            </div>
        `;

        document.getElementById('recordDetailContent').innerHTML = content;
        document.getElementById('recordDetailModal').style.display = 'block';
    }
}

function closeRecordDetailModal() {
    document.getElementById('recordDetailModal').style.display = 'none';
}

window.onclick = function(event) {
    const senderModal = document.getElementById('senderModal');
    const senderDetailModal = document.getElementById('senderDetailModal');
    const receiverModal = document.getElementById('receiverModal');
    const receiverDetailModal = document.getElementById('receiverDetailModal');
    const rulesModal = document.getElementById('rulesModal');
    const rulesDetailModal = document.getElementById('rulesDetailModal');
    const recordDetailModal = document.getElementById('recordDetailModal');

    if (event.target === senderModal) {
        closeSenderModal();
    }
    if (event.target === senderDetailModal) {
        closeSenderDetailModal();
    }
    if (event.target === receiverModal) {
        closeReceiverModal();
    }
    if (event.target === receiverDetailModal) {
        closeReceiverDetailModal();
    }
    if (event.target === rulesModal) {
        closeRulesModal();
    }
    if (event.target === rulesDetailModal) {
        closeRulesDetailModal();
    }
    if (event.target === recordDetailModal) {
        closeRecordDetailModal();
    }
}