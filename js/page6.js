// 数据库审计黑白名单数据
const blacklistData = [];
const blacklistNames = ['禁止访问 IP 列表', '禁止访问的域名', '允许访问的 IP 列表', '敏感 IP', '白名单 SQL', '限制访问的账号', '高危操作命令', '安全访问规则'];
const blacklistTypes = ['黑名单', '白名单'];
const blacklistCategories = ['IP 地址', 'SQL 语句', '账号', '域名', '命令'];
const blacklistSources = ['系统自动', '手动添加'];
const blacklistStatuses = ['启用', '停用'];

for (let i = 1; i <= 195; i++) {
    const id = (i <= 100 ? 'BL' : 'WL') + String(i).padStart(3, '0');
    const name = blacklistNames[Math.floor(Math.random() * blacklistNames.length)] + (i <= 20 ? '' : i);
    const type = blacklistTypes[Math.floor(Math.random() * blacklistTypes.length)];
    const category = blacklistCategories[Math.floor(Math.random() * blacklistCategories.length)];
    const value = category === 'IP 地址' ? `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}` : 
                  category === 'SQL 语句' ? ['SELECT * FROM users', 'DROP TABLE', 'UPDATE config', 'DELETE FROM logs'][Math.floor(Math.random() * 4)] :
                  category === '账号' ? ['admin', 'user_' + i, 'root', 'backup'][Math.floor(Math.random() * 4)] :
                  category === '域名' ? ['example' + i + '.com', 'test.com', 'api.com'][Math.floor(Math.random() * 3)] :
                  ['DROP', 'DELETE', 'UPDATE'][Math.floor(Math.random() * 3)];
    const source = blacklistSources[Math.floor(Math.random() * blacklistSources.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const createTime = `2024-03-${day} ${hour}:${minute}:00`;
    const status = blacklistStatuses[Math.floor(Math.random() * blacklistStatuses.length)];
    
    blacklistData.push({ id, name, type, category, value, source, createTime, status });
}

// 数据库审计变量数据
const variableData = [];
const varNames = [':user_id', '@param_name', '$1, $2', ':session_id', '@user_name', '$3, $4'];
const varDatabases = ['Oracle', 'MySQL', 'PostgreSQL'];
const varTypes = ['绑定变量', '参数变量', '位置参数'];
const varValues = ['数值范围检查', 'SQL 注入检测', '格式验证', '类型检查', '长度验证'];
const varStatuses = ['启用', '停用'];

for (let i = 1; i <= 50; i++) {
    const id = 'VAR' + String(i).padStart(3, '0');
    const name = varNames[Math.floor(Math.random() * varNames.length)];
    const database = varDatabases[Math.floor(Math.random() * varDatabases.length)];
    const type = varTypes[Math.floor(Math.random() * varTypes.length)];
    const value = varValues[Math.floor(Math.random() * varValues.length)];
    const status = varStatuses[Math.floor(Math.random() * varStatuses.length)];
    
    variableData.push({ id, name, database, type, value, status });
}

// 数据库审计字段数据
const fieldData = [];
const fieldNames = ['身份证号码', '手机号码', '银行卡号', '邮箱地址', '统一社会信用代码', 'IP 地址', 'URL 地址'];
const fieldPatterns = {
    '身份证号码': '[1-9][0-9]{5}(19|20)[0-9]{2}(0[1-9]|1[0-2])(0[1-9]|[12][0-9]|3[01])[0-9]{3}[0-9Xx]',
    '手机号码': '1[3-9][0-9]{9}',
    '银行卡号': '[0-9]{16,19}',
    '邮箱地址': '[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}',
    '统一社会信用代码': '[0-9A-Z]{18}',
    'IP 地址': '\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}\\.\\d{1,3}',
    'URL 地址': 'https?://[\\w.-]+'
};
const fieldDescriptions = {
    '身份证号码': '提取 18 位身份证号码',
    '手机号码': '提取中国大陆手机号码',
    '银行卡号': '提取 16-19 位银行卡号',
    '邮箱地址': '提取邮箱地址',
    '统一社会信用代码': '提取统一社会信用代码',
    'IP 地址': '提取 IP 地址',
    'URL 地址': '提取 URL 地址'
};

for (let i = 1; i <= 180; i++) {
    const id = 'FLD' + String(i).padStart(3, '0');
    const name = fieldNames[Math.floor(Math.random() * fieldNames.length)];
    const pattern = fieldPatterns[name];
    const description = fieldDescriptions[name];
    const tables = ['user_info', 'customer_data', 'payment_info', 'employee_info', 'order_details', 'account_records', 'contact_list', 'transaction_log'];
    const databases = ['user_db', 'customer_db', 'finance_db', 'hr_db', 'order_db', 'payment_db', 'crm_db', 'log_db'];
    const levels = ['高危', '中危', '低危'];
    const levelClasses = { '高危': 'level-high', '中危': 'level-medium', '低危': 'level-low' };
    const table = tables[Math.floor(Math.random() * tables.length)];
    const database = databases[Math.floor(Math.random() * databases.length)];
    const level = levels[Math.floor(Math.random() * levels.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const createTime = `2024-03-${day}`;

    fieldData.push({ id, name, table, database, pattern, description, level, levelClass: levelClasses[level], createTime });
}

// 数据库审计日志数据
const auditLogData = [];
const auditTypes = ['SELECT', 'INSERT', 'UPDATE', 'DELETE', 'DROP', 'CREATE', 'ALTER', 'TRUNCATE'];
const auditUsers = ['admin', 'app_user', 'finance', 'analyst', 'system', 'viewer', 'hr', 'app', 'manager', 'developer'];
const auditIps = ['192.168.1.100', '10.0.0.50', '192.168.1.101', '192.168.1.200', '127.0.0.1', '10.0.0.100', '192.168.1.150', '10.0.0.200', '203.0.113.50', '192.168.1.250'];
const auditDatabases = ['customer_db', 'order_db', 'payment_db', 'user_db', 'log_db', 'product_db', 'employee_db', 'system_db', 'config_db', 'sales_db'];
const auditDetails = ['查询所有用户信息', '新增订单记录', '更新支付状态', '查询用户凭据', '清理过期日志', '查看库存信息', '查询薪资信息', '新增用户反馈', '尝试删除表结构', '批量修改支付金额', '导出销售数据', '创建新管理员账户', '修改系统配置', '删除临时数据', '生成报表数据'];
const auditResults = ['成功', '拦截', '警告'];

for (let i = 1; i <= 195; i++) {
    const id = 'AUD' + String(i).padStart(3, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const second = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-03-${day} ${hour}:${minute}:${second}`;
    const type = auditTypes[Math.floor(Math.random() * auditTypes.length)];
    const user = auditUsers[Math.floor(Math.random() * auditUsers.length)];
    const ip = auditIps[Math.floor(Math.random() * auditIps.length)];
    const database = auditDatabases[Math.floor(Math.random() * auditDatabases.length)];
    const details = auditDetails[Math.floor(Math.random() * auditDetails.length)];
    const resultRand = Math.random();
    const result = resultRand < 0.7 ? '成功' : resultRand < 0.85 ? '拦截' : '警告';
    
    auditLogData.push({ id, time, type, user, ip, database, details, result });
}
window.blacklistData = blacklistData;
window.variableData = variableData;
window.fieldData = fieldData;
window.auditLogData = auditLogData;

let currentAuditTab = 'blacklist';
let currentPage = 1;
const pageSize = 10;
let filteredAuditData = [...auditLogData];
let auditCurrentPage = 1;
const auditPageSize = 10;

// 黑白名单分页变量
let blacklistCurrentPage = 1;
const blacklistPageSize = 10;
let filteredBlacklistData = [...blacklistData];

// 变量策略分页变量
let variableCurrentPage = 1;
const variablePageSize = 10;
let filteredVariableData = [...variableData];

// 关注字段值提取分页变量
let fieldCurrentPage = 1;
const fieldPageSize = 10;
let filteredFieldData = [...fieldData];

function switchAuditTab(tabName) {
    currentAuditTab = tabName;
    document.querySelectorAll('.audit-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');

    document.querySelectorAll('#blacklistTab, #variableTab, #fieldTab, #auditlogTab').forEach(tab => {
        tab.classList.remove('active');
    });

    const targetTab = document.getElementById(tabName + 'Tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }

    if (tabName === 'blacklist') {
        renderBlacklistTable();
    } else if (tabName === 'variable') {
        renderVariableTable();
    } else if (tabName === 'field') {
        renderFieldTable();
    } else if (tabName === 'auditlog') {
        renderAuditLogTable();
    }
}

function renderBlacklistTable() {
    const tbody = document.getElementById('blacklistTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (blacklistCurrentPage - 1) * blacklistPageSize;
    const end = start + blacklistPageSize;
    const pageData = filteredBlacklistData.slice(start, end);
    
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        return;
    }
    
    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.type}</td>
            <td>${item.category}</td>
            <td>${item.value}</td>
            <td>${item.source}</td>
            <td>${item.createTime}</td>
            <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewBlacklistDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editBlacklist('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteBlacklist('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
    
    updateBlacklistPagination();
}

// 更新黑白名单分页
function updateBlacklistPagination() {
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize) || 1;
    const pageNumbersContainer = document.getElementById('blacklistPageNumbers');
    const totalPagesDisplay = document.getElementById('blacklistTotalPagesDisplay');
    const prevBtn = document.getElementById('blacklistPrevBtn');
    const nextBtn = document.getElementById('blacklistNextBtn');
    const pageRange = document.getElementById('blacklistPageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredBlacklistData.length;
    }

    // 更新当前范围显示
    const startItem = (blacklistCurrentPage - 1) * blacklistPageSize + 1;
    const endItem = Math.min(blacklistCurrentPage * blacklistPageSize, filteredBlacklistData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = blacklistCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = blacklistCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, blacklistCurrentPage - 2);
    let endPage = Math.min(totalPages, blacklistCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    // 清空分页按钮容器
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToBlacklistPage(1);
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
            pageBtn.className = `page-number ${i === blacklistCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToBlacklistPage(i);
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

function changeBlacklistPage(direction) {
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize);
    if (direction === 'prev' && blacklistCurrentPage > 1) {
        blacklistCurrentPage--;
    } else if (direction === 'next' && blacklistCurrentPage < totalPages) {
        blacklistCurrentPage++;
    }
    renderBlacklistTable();
}

function goToBlacklistPage(page) {
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize);
    if (page >= 1 && page <= totalPages) {
        blacklistCurrentPage = page;
        renderBlacklistTable();
    }
}

function jumpToBlacklistPage() {
    const jumpInput = document.getElementById('blacklistJumpToPage');
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToBlacklistPage(page);
    jumpInput.value = '';
}

function renderVariableTable() {
    const tbody = document.getElementById('variableTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (variableCurrentPage - 1) * variablePageSize;
    const end = start + variablePageSize;
    const pageData = filteredVariableData.slice(start, end);
    
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        return;
    }
    
    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td>${item.database}</td>
            <td>${item.type}</td>
            <td>${item.value}</td>
            <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewVariableDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editVariable('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteVariable('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
    
    updateVariablePagination();
}

// 更新变量策略分页
function updateVariablePagination() {
    const totalPages = Math.ceil(filteredVariableData.length / variablePageSize) || 1;
    const pageNumbersContainer = document.getElementById('variablePageNumbers');
    const totalPagesDisplay = document.getElementById('variableTotalPagesDisplay');
    const prevBtn = document.getElementById('variablePrevBtn');
    const nextBtn = document.getElementById('variableNextBtn');
    const pageRange = document.getElementById('variablePageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredVariableData.length;
    }

    // 更新当前范围显示
    const startItem = (variableCurrentPage - 1) * variablePageSize + 1;
    const endItem = Math.min(variableCurrentPage * variablePageSize, filteredVariableData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = variableCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = variableCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, variableCurrentPage - 2);
    let endPage = Math.min(totalPages, variableCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    // 清空分页按钮容器
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToVariablePage(1);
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
            pageBtn.className = `page-number ${i === variableCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToVariablePage(i);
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

function changeVariablePage(direction) {
    const totalPages = Math.ceil(filteredVariableData.length / variablePageSize);
    if (direction === 'prev' && variableCurrentPage > 1) {
        variableCurrentPage--;
    } else if (direction === 'next' && variableCurrentPage < totalPages) {
        variableCurrentPage++;
    }
    renderVariableTable();
}

function goToVariablePage(page) {
    const totalPages = Math.ceil(filteredVariableData.length / variablePageSize);
    if (page >= 1 && page <= totalPages) {
        variableCurrentPage = page;
        renderVariableTable();
    }
}

function jumpToVariablePage() {
    const jumpInput = document.getElementById('variableJumpToPage');
    const totalPages = Math.ceil(filteredVariableData.length / variablePageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToVariablePage(page);
    jumpInput.value = '';
}

function renderFieldTable() {
    const tbody = document.getElementById('fieldTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (fieldCurrentPage - 1) * fieldPageSize;
    const end = start + fieldPageSize;
    const pageData = filteredFieldData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        return;
    }

    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.name}</td>
            <td>${item.table}</td>
            <td>${item.database}</td>
            <td>${item.pattern}</td>
            <td><span class="level-badge ${item.levelClass}">${item.level}</span></td>
            <td>${item.createTime}</td>
            <td>
                <button class="btn-sm btn-view" onclick="viewFieldDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editField('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteField('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    updateFieldPagination();
}

// 更新关注字段值提取分页
function updateFieldPagination() {
    const totalPages = Math.ceil(filteredFieldData.length / fieldPageSize) || 1;
    const pageNumbersContainer = document.getElementById('fieldPageNumbers');
    const totalPagesDisplay = document.getElementById('fieldTotalPagesDisplay');
    const prevBtn = document.getElementById('fieldPrevBtn');
    const nextBtn = document.getElementById('fieldNextBtn');
    const pageRange = document.getElementById('fieldPageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredFieldData.length;
    }

    // 更新当前范围显示
    const startItem = (fieldCurrentPage - 1) * fieldPageSize + 1;
    const endItem = Math.min(fieldCurrentPage * fieldPageSize, filteredFieldData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = fieldCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = fieldCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, fieldCurrentPage - 2);
    let endPage = Math.min(totalPages, fieldCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    // 清空分页按钮容器
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToFieldPage(1);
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
            pageBtn.className = `page-number ${i === fieldCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToFieldPage(i);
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

function changeFieldPage(direction) {
    const totalPages = Math.ceil(filteredFieldData.length / fieldPageSize);
    if (direction === 'prev' && fieldCurrentPage > 1) {
        fieldCurrentPage--;
    } else if (direction === 'next' && fieldCurrentPage < totalPages) {
        fieldCurrentPage++;
    }
    renderFieldTable();
}

function goToFieldPage(page) {
    const totalPages = Math.ceil(filteredFieldData.length / fieldPageSize);
    if (page >= 1 && page <= totalPages) {
        fieldCurrentPage = page;
        renderFieldTable();
    }
}

function jumpToFieldPage() {
    const jumpInput = document.getElementById('fieldJumpToPage');
    const totalPages = Math.ceil(filteredFieldData.length / fieldPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToFieldPage(page);
    jumpInput.value = '';
}

function renderAuditLogTable() {
    const tbody = document.getElementById('auditTableBody');
    if (!tbody) return;
    tbody.innerHTML = '';
    const start = (auditCurrentPage - 1) * auditPageSize;
    const end = start + auditPageSize;
    const pageData = filteredAuditData.slice(start, end);
    
    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateAuditPagination();
        return;
    }
    
    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.id}</td>
            <td>${item.time}</td>
            <td>${item.type}</td>
            <td>${item.user}</td>
            <td>${item.ip}</td>
            <td>${item.database}</td>
            <td>${item.details}</td>
            <td><span class="status-badge ${item.result === '成功' ? 'status-active' : item.result === '拦截' ? 'status-pending' : 'status-inactive'}">${item.result}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewAuditLogDetail('${item.id}')">查看</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });
    
    updateAuditPagination();
}

function searchBlacklist() {
    NotificationSystem.info('搜索功能', '黑白名单搜索功能已触发');
}

function searchVariable() {
    NotificationSystem.info('搜索功能', '变量策略搜索功能已触发');
}

function searchField() {
    NotificationSystem.info('搜索功能', '关注字段搜索功能已触发');
}

function searchAuditLog() {
    NotificationSystem.info('搜索功能', '审计日志搜索功能已触发');
}

function showBlacklistModal(type) {
    const modal = document.getElementById('blacklistModal');
    const title = document.getElementById('blacklistModalTitle');
    if (type === 'edit') {
        title.textContent = '编辑黑白名单规则';
    } else {
        title.textContent = '新增黑白名单规则';
        document.getElementById('blacklistForm').reset();
        document.getElementById('blacklistId').value = '';
    }
    modal.style.display = 'block';
}

function showVariableModal(type) {
    const modal = document.getElementById('variableModal');
    const title = document.getElementById('variableModalTitle');
    if (type === 'edit') {
        title.textContent = '编辑变量规则';
    } else {
        title.textContent = '新增变量规则';
        document.getElementById('variableForm').reset();
        document.getElementById('variableId').value = '';
    }
    modal.style.display = 'block';
}

function showFieldModal(type) {
    const modal = document.getElementById('fieldModal');
    const title = document.getElementById('fieldModalTitle');
    if (type === 'edit') {
        title.textContent = '编辑字段规则';
    } else {
        title.textContent = '新增字段规则';
        document.getElementById('fieldForm').reset();
        document.getElementById('fieldId').value = '';
    }
    modal.style.display = 'block';
}

function closeBlacklistModal() {
    document.getElementById('blacklistModal').style.display = 'none';
}

function saveBlacklist() {
    const id = document.getElementById('blacklistId').value;
    const name = document.getElementById('blacklistName').value.trim();
    const type = document.getElementById('blacklistType').value;
    const category = document.getElementById('blacklistCategory').value;
    const value = document.getElementById('blacklistValue').value.trim();
    const status = document.getElementById('blacklistStatus').value;

    if (!name || !type || !category || !value) {
        NotificationSystem.warning('提示', '请填写完整信息');
        return;
    }

    if (id) {
        const item = blacklistData.find(s => s.id === id);
        if (item) {
            item.name = name;
            item.type = type;
            item.category = category;
            item.value = value;
            item.status = status;
            filteredBlacklistData = [...blacklistData];
            renderBlacklistTable();
            NotificationSystem.success('编辑成功', '已更新规则：' + id);
        }
    } else {
        const newId = 'BL' + String(blacklistData.length + 1).padStart(3, '0');
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const hour = String(now.getHours()).padStart(2, '0');
        const minute = String(now.getMinutes()).padStart(2, '0');
        const createTime = `2024-03-${day} ${hour}:${minute}:00`;

        blacklistData.unshift({
            id: newId,
            name: name,
            type: type,
            category: category,
            value: value,
            source: '手动添加',
            createTime: createTime,
            status: status
        });
        filteredBlacklistData = [...blacklistData];
        renderBlacklistTable();
        NotificationSystem.success('保存成功', '新增规则：' + newId);
    }

    closeBlacklistModal();
}

function closeVariableModal() {
    document.getElementById('variableModal').style.display = 'none';
}

function saveVariable() {
    const id = document.getElementById('variableId').value;
    const name = document.getElementById('variableName').value.trim();
    const type = document.getElementById('variableType').value;
    const value = document.getElementById('variableValue').value.trim();

    if (!name || !type || !value) {
        NotificationSystem.warning('提示', '请填写完整信息');
        return;
    }

    if (id) {
        const item = variableData.find(s => s.id === id);
        if (item) {
            item.name = name;
            item.type = type;
            item.value = value;
            filteredVariableData = [...variableData];
            renderVariableTable();
            NotificationSystem.success('编辑成功', '已更新规则：' + id);
        }
    } else {
        const newId = 'VAR' + String(variableData.length + 1).padStart(3, '0');

        variableData.unshift({
            id: newId,
            name: name,
            database: 'MySQL',
            type: type,
            value: value,
            status: '启用'
        });
        filteredVariableData = [...variableData];
        renderVariableTable();
        NotificationSystem.success('保存成功', '新增规则：' + newId);
    }

    closeVariableModal();
}

function closeFieldModal() {
    document.getElementById('fieldModal').style.display = 'none';
}

function saveField() {
    const id = document.getElementById('fieldId').value;
    const name = document.getElementById('fieldName').value.trim();
    const pattern = document.getElementById('fieldPattern').value.trim();
    const description = document.getElementById('fieldDescription').value.trim();

    if (!name || !pattern || !description) {
        NotificationSystem.warning('提示', '请填写完整信息');
        return;
    }

    if (id) {
        const item = fieldData.find(s => s.id === id);
        if (item) {
            item.name = name;
            item.pattern = pattern;
            item.description = description;
            filteredFieldData = [...fieldData];
            renderFieldTable();
            NotificationSystem.success('编辑成功', '已更新规则：' + id);
        }
    } else {
        const newId = 'FLD' + String(fieldData.length + 1).padStart(3, '0');
        const tables = ['user_info', 'customer_data', 'payment_info'];
        const databases = ['user_db', 'customer_db', 'finance_db'];
        const levels = ['高危', '中危', '低危'];
        const levelClasses = { '高危': 'level-high', '中危': 'level-medium', '低危': 'level-low' };
        const now = new Date();
        const day = String(now.getDate()).padStart(2, '0');
        const createTime = `2024-03-${day}`;

        fieldData.unshift({
            id: newId,
            name: name,
            table: tables[Math.floor(Math.random() * tables.length)],
            database: databases[Math.floor(Math.random() * databases.length)],
            pattern: pattern,
            description: description,
            level: levels[Math.floor(Math.random() * levels.length)],
            levelClass: levelClasses[levels[Math.floor(Math.random() * levels.length)]],
            createTime: createTime
        });
        filteredFieldData = [...fieldData];
        renderFieldTable();
        NotificationSystem.success('保存成功', '新增规则：' + newId);
    }

    closeFieldModal();
}

function viewBlacklistDetail(id) {
    const item = blacklistData.find(r => r.id === id);
    if (item) {
        const content = `
            <table class="detail-table">
                <tr><td>规则ID</td><td>${item.id}</td></tr>
                <tr><td>规则名称</td><td>${item.name}</td></tr>
                <tr><td>类型</td><td>${item.type}</td></tr>
                <tr><td>类别</td><td>${item.category}</td></tr>
                <tr><td>值</td><td>${item.value}</td></tr>
                <tr><td>来源</td><td>${item.source}</td></tr>
                <tr><td>创建时间</td><td>${item.createTime}</td></tr>
                <tr><td>状态</td><td>${item.status}</td></tr>
            </table>
        `;
        document.getElementById('blacklistDetailContent').innerHTML = content;
        document.getElementById('blacklistDetailModal').style.display = 'block';
    }
}

function viewVariableDetail(id) {
    const item = variableData.find(r => r.id === id);
    if (item) {
        const content = `
            <table class="detail-table">
                <tr><td>变量ID</td><td>${item.id}</td></tr>
                <tr><td>变量名称</td><td>${item.name}</td></tr>
                <tr><td>数据库类型</td><td>${item.database}</td></tr>
                <tr><td>变量类型</td><td>${item.type}</td></tr>
                <tr><td>检测规则</td><td>${item.value}</td></tr>
                <tr><td>状态</td><td>${item.status}</td></tr>
            </table>
        `;
        document.getElementById('variableDetailContent').innerHTML = content;
        document.getElementById('variableDetailModal').style.display = 'block';
    }
}

function viewFieldDetail(id) {
    const item = fieldData.find(r => r.id === id);
    if (item) {
        const content = `
            <table class="detail-table">
                <tr><td>字段ID</td><td>${item.id}</td></tr>
                <tr><td>字段名称</td><td>${item.name}</td></tr>
                <tr><td>所属表</td><td>${item.table}</td></tr>
                <tr><td>数据库</td><td>${item.database}</td></tr>
                <tr><td>提取规则</td><td>${item.pattern}</td></tr>
                <tr><td>描述</td><td>${item.description}</td></tr>
                <tr><td>敏感级别</td><td><span class="level-badge ${item.levelClass}">${item.level}</span></td></tr>
                <tr><td>创建时间</td><td>${item.createTime}</td></tr>
            </table>
        `;
        document.getElementById('fieldDetailContent').innerHTML = content;
        document.getElementById('fieldDetailModal').style.display = 'block';
    }
}

function editBlacklist(id) {
    showBlacklistModal('edit');
    const item = blacklistData.find(s => s.id === id);
    if (item) {
        document.getElementById('blacklistName').value = item.name;
        document.getElementById('blacklistType').value = item.type;
        document.getElementById('blacklistCategory').value = item.category;
        document.getElementById('blacklistValue').value = item.value;
        document.getElementById('blacklistStatus').value = item.status;
        document.getElementById('blacklistId').value = item.id;
    }
}

function editVariable(id) {
    showVariableModal('edit');
    const item = variableData.find(s => s.id === id);
    if (item) {
        document.getElementById('variableName').value = item.name;
        document.getElementById('variableType').value = item.type;
        document.getElementById('variableValue').value = item.value;
        document.getElementById('variableId').value = item.id;
    }
}

function editField(id) {
    showFieldModal('edit');
    const item = fieldData.find(s => s.id === id);
    if (item) {
        document.getElementById('fieldName').value = item.name;
        document.getElementById('fieldPattern').value = item.pattern;
        document.getElementById('fieldDescription').value = item.description;
        document.getElementById('fieldId').value = item.id;
    }
}

function deleteBlacklist(id) {
    if (confirm('确定要删除该规则吗？')) {
        const index = blacklistData.findIndex(item => item.id === id);
        if (index > -1) {
            blacklistData.splice(index, 1);
            filteredBlacklistData = [...blacklistData];
            renderBlacklistTable();
            NotificationSystem.success('删除成功', '已删除规则：' + id);
        }
    }
}

function deleteVariable(id) {
    if (confirm('确定要删除该规则吗？')) {
        const index = variableData.findIndex(item => item.id === id);
        if (index > -1) {
            variableData.splice(index, 1);
            filteredVariableData = [...variableData];
            renderVariableTable();
            NotificationSystem.success('删除成功', '已删除规则：' + id);
        }
    }
}

function deleteField(id) {
    if (confirm('确定要删除该规则吗？')) {
        const index = fieldData.findIndex(item => item.id === id);
        if (index > -1) {
            fieldData.splice(index, 1);
            filteredFieldData = [...fieldData];
            renderFieldTable();
            NotificationSystem.success('删除成功', '已删除规则：' + id);
        }
    }
}

function exportBlacklist() {
    NotificationSystem.success('导出', '导出黑白名单数据');
}

function exportVariable() {
    NotificationSystem.success('导出', '导出变量数据');
}

function exportField() {
    NotificationSystem.success('导出', '导出字段数据');
}

function exportAuditLog() {
    NotificationSystem.success('导出', '导出审计日志数据');
}

function toggleSelectAllPage6(type) {
    // 全选功能
}

function changeAuditPage(direction) {
    const total = Math.ceil(filteredAuditData.length / auditPageSize);
    if (direction === 'prev' && auditCurrentPage > 1) {
        auditCurrentPage--;
    } else if (direction === 'next' && auditCurrentPage < total) {
        auditCurrentPage++;
    }
    renderAuditLogTable();
}

// 更新分页
function updateAuditPagination() {
    const totalPages = Math.ceil(filteredAuditData.length / auditPageSize) || 1;
    const pageNumbersContainer = document.getElementById('auditPageNumbers');
    const totalPagesDisplay = document.getElementById('auditTotalPagesDisplay');
    const prevBtn = document.getElementById('auditPrevBtn');
    const nextBtn = document.getElementById('auditNextBtn');
    const pageRange = document.getElementById('auditPageRange');

    // 更新总条数显示
    totalPagesDisplay.textContent = filteredAuditData.length;

    // 更新当前范围显示
    const startItem = (auditCurrentPage - 1) * auditPageSize + 1;
    const endItem = Math.min(auditCurrentPage * auditPageSize, filteredAuditData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = auditCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = auditCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, auditCurrentPage - 2);
    let endPage = Math.min(totalPages, auditCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    // 清空分页按钮容器
    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        // 如果从第 2 页开始，显示第一页按钮和省略号
        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => goToAuditPage(1);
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
            pageBtn.className = `page-number ${i === auditCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToAuditPage(i);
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

// 跳转到指定页
function goToAuditPage(page) {
    const totalPages = Math.ceil(filteredAuditData.length / auditPageSize);
    if (page >= 1 && page <= totalPages) {
        auditCurrentPage = page;
        renderAuditLogTable();
    }
}

// 跳转输入框功能
function jumpToAuditPage() {
    const jumpInput = document.getElementById('auditJumpToPage');
    const totalPages = Math.ceil(filteredAuditData.length / auditPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToAuditPage(page);
    jumpInput.value = '';
}

function closeBlacklistDetailModal() {
    document.getElementById('blacklistDetailModal').style.display = 'none';
}

function closeVariableDetailModal() {
    document.getElementById('variableDetailModal').style.display = 'none';
}

function closeFieldDetailModal() {
    document.getElementById('fieldDetailModal').style.display = 'none';
}

function viewAuditLogDetail(id) {
    const item = auditLogData.find(r => r.id === id);
    if (item) {
        const content = `
            <table class="detail-table">
                <tr><td>记录ID</td><td>${item.id}</td></tr>
                <tr><td>操作时间</td><td>${item.time}</td></tr>
                <tr><td>操作类型</td><td>${item.type}</td></tr>
                <tr><td>操作用户</td><td>${item.user}</td></tr>
                <tr><td>IP地址</td><td>${item.ip}</td></tr>
                <tr><td>数据库</td><td>${item.database}</td></tr>
                <tr><td>操作内容</td><td>${item.details}</td></tr>
                <tr><td>操作结果</td><td><span class="status-badge ${item.result === '成功' ? 'status-active' : item.result === '拦截' ? 'status-pending' : 'status-inactive'}">${item.result}</span></td></tr>
            </table>
        `;
        document.getElementById('auditLogDetailContent').innerHTML = content;
        document.getElementById('auditLogDetailModal').style.display = 'block';
    }
}

function deleteAuditLog(id) {
    if (confirm('确定要删除该审计日志记录吗？')) {
        const index = auditLogData.findIndex(item => item.id === id);
        if (index > -1) {
            auditLogData.splice(index, 1);
            filteredAuditData = [...auditLogData];
            renderAuditLogTable();
            NotificationSystem.success('删除成功', '已删除审计日志：' + id);
        }
    }
}

function closeAuditLogDetailModal() {
    document.getElementById('auditLogDetailModal').style.display = 'none';
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    renderBlacklistTable();
    renderVariableTable();
    renderFieldTable();
    renderAuditLogTable();
});
