// 敏感文件检测数据
const sensitiveFileData = [];
const sensitiveFileNames = ['客户信息表.xlsx', '员工密码.txt', '财务报表.pdf', '数据库备份.sql', '合同文件.docx', '个人身份证照片.jpg', 'API 密钥配置.ini', '项目代码备份.zip', '工资表.xlsx', '测试数据.csv', '用户行为日志.log', '系统配置文件.conf', '商业计划书.pptx', '研发数据报告.docx', '网络拓扑图.vsd'];
const sensitiveFileTypes = ['Excel', '文本文件', 'PDF', 'SQL 文件', 'Word 文档', '图片', '配置文件', '压缩包', 'CSV', '日志文件', 'PPT 文档', 'Visio 文件'];
const sensitiveFileSizes = ['0.5KB', '1KB', '2KB', '5KB', '10KB', '50KB', '100KB', '500KB', '1MB', '2.5MB', '5MB', '10MB', '25MB', '50MB', '100MB'];
const sensitiveFilePaths = ['/data/customer/2024/', '/config/', '/finance/quarterly/', '/backup/', '/contracts/', '/uploads/', '/config/api/', '/projects/backups/', '/hr/payroll/', '/test/data/', '/logs/', '/system/', '/documents/', '/research/'];
const sensitiveFileLevels = ['高风险', '中风险', '低风险'];
const sensitiveFileStatuses = ['未处理', '已处理', '处理中'];

for (let i = 1; i <= 163; i++) {
    const id = 'SEN' + String(i).padStart(3, '0');
    const name = sensitiveFileNames[Math.floor(Math.random() * sensitiveFileNames.length)] + (i <= 30 ? '' : ('_' + i));
    const type = sensitiveFileTypes[Math.floor(Math.random() * sensitiveFileTypes.length)];
    const size = sensitiveFileSizes[Math.floor(Math.random() * sensitiveFileSizes.length)];
    const path = sensitiveFilePaths[Math.floor(Math.random() * sensitiveFilePaths.length)] + (i <= 50 ? '' : i);
    const level = sensitiveFileLevels[Math.floor(Math.random() * sensitiveFileLevels.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const scanTime = `2024-03-${day} ${hour}:${minute}:00`;
    const status = sensitiveFileStatuses[Math.floor(Math.random() * sensitiveFileStatuses.length)];
    
    sensitiveFileData.push({ id, name, type, size, path, level, scanTime, status });
}
window.sensitiveFileData = sensitiveFileData;

let currentPage = 1;
const pageSize = 10;
let filteredSensitiveData = [...sensitiveFileData];
let currentDecisionTab = 'sensitive';

// 更新统计数据
function updateSensitiveStats() {
    const scannedEl = document.getElementById('totalScanned');
    const sensitiveEl = document.getElementById('sensitiveCount');
    const highRiskEl = document.getElementById('highRiskCount');
    const processedEl = document.getElementById('processedCount');

    // 基于筛选后的数据统计
    if (scannedEl) scannedEl.textContent = filteredSensitiveData.length.toLocaleString();
    if (sensitiveEl) sensitiveEl.textContent = filteredSensitiveData.length;
    if (highRiskEl) highRiskEl.textContent = filteredSensitiveData.filter(item => item.level === '高风险').length;
    if (processedEl) processedEl.textContent = filteredSensitiveData.filter(item => item.status === '已处理').length;
}

// 渲染敏感文件表格
function renderSensitiveTable() {
    const tbody = document.getElementById('sensitiveTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredSensitiveData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">
                    暂无数据
                </td>
            </tr>
        `;
        return;
    }

    pageData.forEach(item => {
        let levelClass = '';
        let statusClass = '';

        switch(item.level) {
            case '高风险': levelClass = 'risk-high'; break;
            case '中风险': levelClass = 'risk-medium'; break;
            case '低风险': levelClass = 'risk-low'; break;
        }

        switch(item.status) {
            case '已处理': statusClass = 'status-active'; break;
            case '处理中': statusClass = 'status-pending'; break;
            case '未处理': statusClass = 'status-inactive'; break;
        }

        const row = `
            <tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.size}</td>
                <td><span class="risk-level ${levelClass}">${item.level}</span></td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>${item.scanTime}</td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewSensitiveDetail('${item.id}')">查看</button>
                    <button class="btn-sm ${item.status === '已处理' ? 'btn-delete' : 'btn-primary'}"
                            onclick="${item.status === '已处理' ? 'deleteSensitiveFile' : 'processSensitiveFile'}('${item.id}')">
                        ${item.status === '已处理' ? '删除' : '处理'}
                    </button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateSensitivePagination();
}

// 更新分页
function updateSensitivePagination() {
    const totalPages = Math.ceil(filteredSensitiveData.length / pageSize) || 1;
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageRange = document.getElementById('pageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredSensitiveData.length;
    }

    // 更新当前范围显示
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, filteredSensitiveData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, currentPage + 2);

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
            firstBtn.onclick = () => goToPage(1);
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
            pageBtn.className = `page-number ${i === currentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToPage(i);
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

// 搜索敏感文件
function searchSensitiveFile() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchValue === '') {
        filteredSensitiveData = [...sensitiveFileData];
    } else {
        filteredSensitiveData = sensitiveFileData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.path.toLowerCase().includes(searchValue) ||
            item.level.toLowerCase().includes(searchValue) ||
            item.status.toLowerCase().includes(searchValue)
        );
    }

    currentPage = 1;
    renderSensitiveTable();
    updateSensitivePagination();
    updateSensitiveStats();
}

// 过滤敏感文件
function filterSensitiveFile() {
    const levelFilter = document.getElementById('levelFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    // 先根据搜索过滤
    let tempData = searchValue === ''
        ? [...sensitiveFileData]
        : sensitiveFileData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.path.toLowerCase().includes(searchValue)
        );

    // 再根据风险等级过滤
    if (levelFilter) {
        tempData = tempData.filter(item => item.level === levelFilter);
    }

    // 最后根据状态过滤
    if (statusFilter) {
        tempData = tempData.filter(item => item.status === statusFilter);
    }

    filteredSensitiveData = tempData;
    currentPage = 1;
    renderSensitiveTable();
    updateSensitivePagination();
    updateSensitiveStats();
}

// 翻页
function changePage(direction) {
    const totalPages = Math.ceil(filteredSensitiveData.length / pageSize);
    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    }
    updateSensitivePagination();
    renderSensitiveTable();
}

// 跳转到指定页
function goToPage(page) {
    const totalPages = Math.ceil(filteredSensitiveData.length / pageSize);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        updateSensitivePagination();
        renderSensitiveTable();
    }
}

// 跳转输入框功能
function jumpToPage() {
    const jumpInput = document.getElementById('jumpToPage');
    const totalPages = Math.ceil(filteredSensitiveData.length / pageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToPage(page);
    jumpInput.value = '';
}

// 更新分页按钮状态
function updatePageButtons() {
    const totalPages = Math.ceil(filteredSensitiveData.length / pageSize);
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');

    if (prevBtn) prevBtn.disabled = currentPage === 1;
    if (nextBtn) nextBtn.disabled = currentPage === totalPages;
}

// 导出敏感文件报告
function exportSensitiveFile() {
    const data = getSelectedRows(window.sensitiveFileData || [], 'row-checkbox');
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.size, item.path, item.scanTime, item.level, item.status]),
        ['文件ID', '文件名', '文件类型', '文件大小', '路径', '检测时间', '风险等级', '处理状态'],
        [{wch:12},{wch:25},{wch:10},{wch:10},{wch:25},{wch:18},{wch:10},{wch:10}],
        '敏感文件', '敏感文件检测'
    );
}

function toggleSelectAllSensitive() {
    const selectAll = document.getElementById('selectAllSensitive');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 查看敏感文件详情
function viewSensitiveDetail(id) {
    const item = sensitiveFileData.find(s => s.id === id);
    if (item) {
        const content = `
            <div class="detail-section">
                <h4>文件信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>文件编号</td>
                        <td>${item.id}</td>
                    </tr>
                    <tr>
                        <td>文件名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>文件类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>文件大小</td>
                        <td>${item.size}</td>
                    </tr>
                    <tr>
                        <td>文件路径</td>
                        <td>${item.path}</td>
                    </tr>
                    <tr>
                        <td>风险等级</td>
                        <td><span class="risk-level ${item.level === '高风险' ? 'risk-high' : (item.level === '中风险' ? 'risk-medium' : 'risk-low')}">${item.level}</span></td>
                    </tr>
                    <tr>
                        <td>扫描时间</td>
                        <td>${item.scanTime}</td>
                    </tr>
                    <tr>
                        <td>处理状态</td>
                        <td><span class="status-badge ${item.status === '已处理' ? 'status-active' : (item.status === '处理中' ? 'status-pending' : 'status-inactive')}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('sensitiveDetailContent').innerHTML = content;
        document.getElementById('sensitiveDetailModal').style.display = 'block';
    }
}

// 处理敏感文件
function processSensitiveFile(id) {
    if (confirm('确定要处理该敏感文件吗？')) {
        const index = sensitiveFileData.findIndex(item => item.id === id);
        if (index > -1) {
            sensitiveFileData[index].status = '处理中';
            filteredSensitiveData = [...sensitiveFileData];
            renderSensitiveTable();
            updateSensitiveStats();
            NotificationSystem.success('处理成功', '文件已标记为处理中！');
        }
    }
}

// 删除敏感文件
function deleteSensitiveFile(id) {
    if (confirm('确定要删除该记录吗？')) {
        const index = sensitiveFileData.findIndex(item => item.id === id);
        if (index > -1) {
            sensitiveFileData.splice(index, 1);
            filteredSensitiveData = [...sensitiveFileData];
            renderSensitiveTable();
            updateSensitiveStats();
            NotificationSystem.success('删除成功', '记录已成功删除！');
        }
    }
}

// 显示扫描模态框
function showScanModal() {
    const modal = document.getElementById('scanModal');
    document.getElementById('scanForm').reset();
    modal.style.display = 'block';
}

// 关闭扫描模态框
function closeScanModal() {
    document.getElementById('scanModal').style.display = 'none';
}

// 关闭敏感文件详情模态框
function closeSensitiveDetailModal() {
    document.getElementById('sensitiveDetailModal').style.display = 'none';
}

// 创建扫描任务
function createScanTask() {
    const name = document.getElementById('scanName').value;
    const type = document.getElementById('scanType').value;
    const path = document.getElementById('scanPath').value;
    const schedule = document.getElementById('scanSchedule').value;

    if (!name || !type || !path) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    // 模拟创建扫描任务
    const newTask = {
        id: 'SCAN' + String(Date.now()).slice(-6),
        name: name,
        type: type,
        path: path,
        schedule: schedule,
        status: '待执行'
    };

    NotificationSystem.success('创建成功', '扫描任务已成功创建！');
    closeScanModal();
}

// 监管决策Tab切换
function switchDecisionTab(tabName) {
    currentDecisionTab = tabName;
    // 更新主标签按钮状态
    document.querySelectorAll('.decision-tabs .tab-btn').forEach(btn => {
        if ((btn.textContent.includes('敏感文件') && tabName === 'sensitive') ||
            (btn.textContent.includes('企业身份') && tabName === 'enterprise')) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
    // 隐藏所有主标签内容
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
    });
    // 隐藏所有子标签内容
    document.querySelectorAll('.sub-tab-content').forEach(content => {
        content.classList.remove('active');
    });
    // 显示选中的主标签
    const targetTab = document.getElementById(tabName + 'Tab');
    if (targetTab) {
        targetTab.classList.add('active');
        // 企业身份标签默认显示发送者识别子标签
        if (tabName === 'enterprise') {
            const senderTab = document.getElementById('senderTab');
            if (senderTab) senderTab.classList.add('active');
            document.querySelectorAll('.identity-tabs .tab-btn').forEach(btn => {
                btn.classList.remove('active');
                if (btn.textContent.includes('发送者')) btn.classList.add('active');
            });
        }
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    renderSensitiveTable();
    updateSensitiveStats();
    renderSenderTable();
    updateEnterpriseStats();
});

// 绑定表格事件
function bindSensitiveTableEvents() {
    // 查看按钮事件
    document.querySelectorAll('.btn-view').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id') || this.getAttribute('onclick').match(/'([^']+)'/)[1];
            viewSensitiveDetail(id);
        });
    });

    // 处理/删除按钮事件
    document.querySelectorAll('.btn-primary, .btn-delete').forEach(btn => {
        btn.addEventListener('click', function() {
            const id = this.getAttribute('data-id') || this.getAttribute('onclick').match(/'([^']+)'/)[1];
            if (this.textContent === '处理') {
                processSensitiveFile(id);
            } else if (this.textContent === '删除') {
                deleteSensitiveFile(id);
            }
        });
    });
}

// 初始绑定
bindSensitiveTableEvents();

window.onclick = function(event) {
    const scanModal = document.getElementById('scanModal');
    const sensitiveDetailModal = document.getElementById('sensitiveDetailModal');
    if (event.target === scanModal) {
        closeScanModal();
    }
    if (event.target === sensitiveDetailModal) {
        closeSensitiveDetailModal();
    }
}

// 企业身份识别数据
const senderData = [];
const senderTypes = ['IP地址', '邮箱地址', '机器名', '企业名称', 'URL'];
const senderDomains = ['company.com', 'tech.com', 'industrial.com', 'gov.cn', 'edu.cn', 'org.cn', 'net.cn', 'finance.com', 'bank.com', 'insurance.com'];
const senderEnterprises = ['某科技有限公司', '某工业集团', '某银行股份有限公司', '某保险公司', '某高校', '某政府部门', '某医疗机构', '某能源集团', '某通信公司', '某物流企业'];
const senderMethods = ['手动添加', '自动识别', '批量导入', 'API同步'];

for (let i = 1; i <= 175; i++) {
    const id = 'SND' + String(i).padStart(3, '0');
    const type = senderTypes[Math.floor(Math.random() * senderTypes.length)];
    let identifier;
    if (type === 'IP地址') identifier = `192.168.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
    else if (type === '邮箱地址') identifier = `${['admin', 'user', 'service', 'api', 'mail'][Math.floor(Math.random() * 5)]}@${senderDomains[Math.floor(Math.random() * senderDomains.length)]}`;
    else if (type === '机器名') identifier = `PC-${['WORKSTATION', 'SERVER', 'DEVELOPER', 'TEST', 'PROD'][Math.floor(Math.random() * 5)]}-${String(i).padStart(2, '0')}`;
    else if (type === 'URL') identifier = `https://${senderDomains[Math.floor(Math.random() * senderDomains.length)]}/${['api', 'admin', 'portal', 'service'][Math.floor(Math.random() * 4)]}`;
    else identifier = senderEnterprises[Math.floor(Math.random() * senderEnterprises.length)];
    const enterprise = senderEnterprises[Math.floor(Math.random() * senderEnterprises.length)];
    const domain = senderDomains[Math.floor(Math.random() * senderDomains.length)];
    const method = senderMethods[Math.floor(Math.random() * senderMethods.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 12) + 8).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const addTime = `2024-03-${day} ${hour}:${minute}:00`;
    const status = Math.random() > 0.15 ? '启用' : '停用';

    senderData.push({ id, type, identifier, enterprise, domain, method, addTime, status });
}

const receiverData = [];
for (let i = 1; i <= 168; i++) {
    const id = 'RCV' + String(i).padStart(3, '0');
    const type = ['邮箱地址', 'URL', 'IP地址'][Math.floor(Math.random() * 3)];
    let identifier;
    if (type === '邮箱地址') identifier = `${['contact', 'info', 'support', 'sales', 'hr'][Math.floor(Math.random() * 5)]}@${['target.com', 'external.org', 'partner.net', 'client.co'][Math.floor(Math.random() * 4)]}`;
    else if (type === 'URL') identifier = `https://${['external.com', 'partner.org', 'thirdparty.net'][Math.floor(Math.random() * 3)]}/api`;
    else identifier = `10.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}`;
    const enterprise = ['目标公司A', '目标公司B', '合作伙伴C', '外部机构D', '第三方E'][Math.floor(Math.random() * 5)];
    const method = ['手动添加', '自动识别'][Math.floor(Math.random() * 2)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 12) + 8).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const addTime = `2024-03-${day} ${hour}:${minute}:00`;
    const status = Math.random() > 0.12 ? '启用' : '停用';

    receiverData.push({ id, type, identifier, enterprise, method, addTime, status });
}

const rulesData = [];
const ruleTypes = ['email', 'ip', 'domain', 'url'];
const ruleTypeNames = { email: '邮箱规则', ip: 'IP规则', domain: '域名规则', url: 'URL规则' };
const rulePatterns = ['@company.com', '@tech.com', '@gov.cn', '192.168.*', '10.0.*', '*.industrial.com', '*.gov.cn', '/api/*', '/admin/*', '*finance*'];
const ruleTargets = ['发送者', '接收者', '全部'];

for (let i = 1; i <= 185; i++) {
    const id = 'RULE' + String(i).padStart(3, '0');
    const names = ['企业邮箱识别', '内网IP段识别', '政府域名识别', '金融域名识别', 'API接口识别', '管理后台识别', '合作伙伴域名', '外发邮件监控', '敏感数据传输识别', '异常访问检测'];
    const name = names[Math.floor(Math.random() * names.length)] + (i <= 20 ? '' : ('-' + i));
    const type = ruleTypes[Math.floor(Math.random() * ruleTypes.length)];
    const pattern = rulePatterns[Math.floor(Math.random() * rulePatterns.length)];
    const priority = ['高', '中', '低'][Math.floor(Math.random() * 3)];
    const target = ruleTargets[Math.floor(Math.random() * ruleTargets.length)];
    const day = String(Math.floor(Math.random() * 20) + 1).padStart(2, '0');
    const createTime = `2024-03-${day} ${String(Math.floor(Math.random() * 12) + 8).padStart(2, '0')}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}:00`;
    const status = Math.random() > 0.1 ? '启用' : '停用';

    rulesData.push({ id, name, type, typeName: ruleTypeNames[type], pattern, priority, target, createTime, status });
}

const recordsData = [];
const recordTypes = ['发送者识别', '接收者识别'];
const recordResults = ['成功', '失败', '待确认'];

for (let i = 1; i <= 192; i++) {
    const id = 'REC202403' + String(i).padStart(5, '0');
    const type = recordTypes[Math.floor(Math.random() * recordTypes.length)];
    const identifiers = type === '发送者识别' ? senderData : receiverData;
    const sourceItem = identifiers[Math.floor(Math.random() * identifiers.length)];
    const identifier = sourceItem ? sourceItem.identifier : 'unknown@domain.com';
    const enterprise = sourceItem ? sourceItem.enterprise : '未知企业';
    const rule = rulesData[Math.floor(Math.random() * rulesData.length)];
    const ruleName = rule ? rule.name : '默认识别规则';
    const day = String(Math.floor(Math.random() * 21) + 8).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 14) + 8).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const second = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const identifyTime = `2024-03-${day} ${hour}:${minute}:${second}`;
    const result = recordResults[Math.floor(Math.random() * recordResults.length)];

    recordsData.push({ id, type, identifier, enterprise, rule: ruleName, identifyTime, result });
}

window.senderData = senderData;
window.receiverData = receiverData;
window.rulesData = rulesData;
window.recordsData = recordsData;

let currentIdentityTab = 'sender';
let senderCurrentPage = 1;
let receiverCurrentPage = 1;
let rulesCurrentPage = 1;
let recordsCurrentPage = 1;
const subPageSize = 10;
let filteredSenderData = [...senderData];
let filteredReceiverData = [...receiverData];
let filteredRulesData = [...rulesData];
let filteredRecordsData = [...recordsData];

function switchIdentityTab(tabName) {
    currentIdentityTab = tabName;
    document.querySelectorAll('.identity-tabs .tab-btn').forEach(btn => {
        btn.classList.remove('active');
        if ((btn.textContent.includes('发送者') && tabName === 'sender') ||
            (btn.textContent.includes('接收者') && tabName === 'receiver') ||
            (btn.textContent.includes('规则配置') && tabName === 'rules') ||
            (btn.textContent.includes('记录') && tabName === 'records')) {
            btn.classList.add('active');
        }
    });

    document.querySelectorAll('.sub-tab-content').forEach(content => {
        content.classList.remove('active');
    });

    const targetTab = document.getElementById(tabName + 'Tab');
    if (targetTab) {
        targetTab.classList.add('active');
    }

    if (tabName === 'sender') renderSenderTable();
    else if (tabName === 'receiver') renderReceiverTable();
    else if (tabName === 'rules') renderRulesTable();
    else if (tabName === 'records') renderRecordsTable();

    updateEnterpriseStats();
}

function updateEnterpriseStats() {
    const statEnterprisesEl = document.getElementById('statEnterprises');
    const statTotalRecordsEl = document.getElementById('statTotalRecords');
    const statEmailCountEl = document.getElementById('statEmailCount');
    const statIpCountEl = document.getElementById('statIpCount');

    if (statEnterprisesEl) statEnterprisesEl.textContent = new Set(senderData.map(s => s.enterprise)).size;
    if (statTotalRecordsEl) statTotalRecordsEl.textContent = recordsData.length;
    if (statEmailCountEl) statEmailCountEl.textContent = senderData.filter(s => s.type === '邮箱地址').length + receiverData.filter(r => r.type === '邮箱地址').length;
    if (statIpCountEl) statIpCountEl.textContent = senderData.filter(s => s.type === 'IP地址').length + receiverData.filter(r => r.type === 'IP地址').length;
}

function renderSenderTable() {
    const tbody = document.getElementById('senderTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const start = (senderCurrentPage - 1) * subPageSize;
    const end = start + subPageSize;
    const pageData = filteredSenderData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateSenderPagination();
        return;
    }

    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.type}</td>
            <td>${item.identifier}</td>
            <td>${item.enterprise}</td>
            <td>${item.domain || '-'}</td>
            <td>${item.method}</td>
            <td>${item.addTime}</td>
            <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewSenderDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editSender('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteSender('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    updateSenderPagination();
}

function renderReceiverTable() {
    const tbody = document.getElementById('receiverTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const start = (receiverCurrentPage - 1) * subPageSize;
    const end = start + subPageSize;
    const pageData = filteredReceiverData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateReceiverPagination();
        return;
    }

    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.type}</td>
            <td>${item.identifier}</td>
            <td>${item.enterprise}</td>
            <td>${item.method}</td>
            <td>${item.addTime}</td>
            <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewReceiverDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editReceiver('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteReceiver('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    updateReceiverPagination();
}

function renderRulesTable() {
    const tbody = document.getElementById('rulesTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const start = (rulesCurrentPage - 1) * subPageSize;
    const end = start + subPageSize;
    const pageData = filteredRulesData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="10" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateRulesPagination();
        return;
    }

    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.id}</td>
            <td>${item.name}</td>
            <td><span class="type-badge ${item.type}">${item.typeName}</span></td>
            <td>${item.pattern}</td>
            <td>${item.priority}</td>
            <td>${item.target}</td>
            <td>${item.createTime}</td>
            <td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewRulesDetail('${item.id}')">查看</button>
                <button class="btn-sm btn-edit" onclick="editRules('${item.id}')">编辑</button>
                <button class="btn-sm btn-delete" onclick="deleteRules('${item.id}')">删除</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    updateRulesPagination();
}

function renderRecordsTable() {
    const tbody = document.getElementById('recordsTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';
    const start = (recordsCurrentPage - 1) * subPageSize;
    const end = start + subPageSize;
    const pageData = filteredRecordsData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" style="text-align:center;padding:20px;color:#999;">暂无数据</td></tr>';
        updateRecordsPagination();
        return;
    }

    pageData.forEach(item => {
        const row = `<tr>
            <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
            <td>${item.id}</td>
            <td>${item.type}</td>
            <td>${item.identifier}</td>
            <td>${item.enterprise}</td>
            <td>${item.rule}</td>
            <td>${item.identifyTime}</td>
            <td><span class="status-badge ${item.result === '成功' ? 'status-active' : item.result === '失败' ? 'status-inactive' : 'status-pending'}">${item.result}</span></td>
            <td>
                <button class="btn-sm btn-view" onclick="viewRecordDetail('${item.id}')">查看</button>
            </td>
        </tr>`;
        tbody.innerHTML += row;
    });

    updateRecordsPagination();
}

function updateSenderPagination() {
    const totalPages = Math.ceil(filteredSenderData.length / subPageSize) || 1;
    const pageNumbersContainer = document.getElementById('senderPageNumbers');
    const totalPagesDisplay = document.getElementById('senderTotalPagesDisplay');
    const prevBtn = document.getElementById('senderPrevBtn');
    const nextBtn = document.getElementById('senderNextBtn');
    const pageRange = document.getElementById('senderPageRange');

    if (totalPagesDisplay) totalPagesDisplay.textContent = filteredSenderData.length;

    const startItem = (senderCurrentPage - 1) * subPageSize + 1;
    const endItem = Math.min(senderCurrentPage * subPageSize, filteredSenderData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;

    if (prevBtn) prevBtn.disabled = senderCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = senderCurrentPage === totalPages;

    let startPage = Math.max(1, senderCurrentPage - 2);
    let endPage = Math.min(totalPages, senderCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => { senderCurrentPage = 1; renderSenderTable(); };
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === senderCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => { senderCurrentPage = i; renderSenderTable(); };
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

function changeSenderPage(direction) {
    const totalPages = Math.ceil(filteredSenderData.length / subPageSize);
    if (direction === 'prev' && senderCurrentPage > 1) senderCurrentPage--;
    else if (direction === 'next' && senderCurrentPage < totalPages) senderCurrentPage++;
    renderSenderTable();
}

function jumpToSenderPage() {
    const input = document.getElementById('senderJumpToPage');
    if (!input) return;
    const page = parseInt(input.value);
    const totalPages = Math.ceil(filteredSenderData.length / subPageSize);
    if (page >= 1 && page <= totalPages) { senderCurrentPage = page; renderSenderTable(); }
    input.value = '';
}

function updateReceiverPagination() {
    const totalPages = Math.ceil(filteredReceiverData.length / subPageSize) || 1;
    const pageNumbersContainer = document.getElementById('receiverPageNumbers');
    const totalPagesDisplay = document.getElementById('receiverTotalPagesDisplay');
    const prevBtn = document.getElementById('receiverPrevBtn');
    const nextBtn = document.getElementById('receiverNextBtn');
    const pageRange = document.getElementById('receiverPageRange');

    if (totalPagesDisplay) totalPagesDisplay.textContent = filteredReceiverData.length;

    const startItem = (receiverCurrentPage - 1) * subPageSize + 1;
    const endItem = Math.min(receiverCurrentPage * subPageSize, filteredReceiverData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;

    if (prevBtn) prevBtn.disabled = receiverCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = receiverCurrentPage === totalPages;

    let startPage = Math.max(1, receiverCurrentPage - 2);
    let endPage = Math.min(totalPages, receiverCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => { receiverCurrentPage = 1; renderReceiverTable(); };
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === receiverCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => { receiverCurrentPage = i; renderReceiverTable(); };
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

function changeReceiverPage(direction) {
    const totalPages = Math.ceil(filteredReceiverData.length / subPageSize);
    if (direction === 'prev' && receiverCurrentPage > 1) receiverCurrentPage--;
    else if (direction === 'next' && receiverCurrentPage < totalPages) receiverCurrentPage++;
    renderReceiverTable();
}

function jumpToReceiverPage() {
    const input = document.getElementById('receiverJumpToPage');
    if (!input) return;
    const page = parseInt(input.value);
    const totalPages = Math.ceil(filteredReceiverData.length / subPageSize);
    if (page >= 1 && page <= totalPages) { receiverCurrentPage = page; renderReceiverTable(); }
    input.value = '';
}

function updateRulesPagination() {
    const totalPages = Math.ceil(filteredRulesData.length / subPageSize) || 1;
    const pageNumbersContainer = document.getElementById('rulesPageNumbers');
    const totalPagesDisplay = document.getElementById('rulesTotalPagesDisplay');
    const prevBtn = document.getElementById('rulesPrevBtn');
    const nextBtn = document.getElementById('rulesNextBtn');
    const pageRange = document.getElementById('rulesPageRange');

    if (totalPagesDisplay) totalPagesDisplay.textContent = filteredRulesData.length;

    const startItem = (rulesCurrentPage - 1) * subPageSize + 1;
    const endItem = Math.min(rulesCurrentPage * subPageSize, filteredRulesData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;

    if (prevBtn) prevBtn.disabled = rulesCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = rulesCurrentPage === totalPages;

    let startPage = Math.max(1, rulesCurrentPage - 2);
    let endPage = Math.min(totalPages, rulesCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => { rulesCurrentPage = 1; renderRulesTable(); };
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === rulesCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => { rulesCurrentPage = i; renderRulesTable(); };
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

function changeRulesPage(direction) {
    const totalPages = Math.ceil(filteredRulesData.length / subPageSize);
    if (direction === 'prev' && rulesCurrentPage > 1) rulesCurrentPage--;
    else if (direction === 'next' && rulesCurrentPage < totalPages) rulesCurrentPage++;
    renderRulesTable();
}

function jumpToRulesPage() {
    const input = document.getElementById('rulesJumpToPage');
    if (!input) return;
    const page = parseInt(input.value);
    const totalPages = Math.ceil(filteredRulesData.length / subPageSize);
    if (page >= 1 && page <= totalPages) { rulesCurrentPage = page; renderRulesTable(); }
    input.value = '';
}

function updateRecordsPagination() {
    const totalPages = Math.ceil(filteredRecordsData.length / subPageSize) || 1;
    const pageNumbersContainer = document.getElementById('recordsPageNumbers');
    const totalPagesDisplay = document.getElementById('recordsTotalPagesDisplay');
    const prevBtn = document.getElementById('recordsPrevBtn');
    const nextBtn = document.getElementById('recordsNextBtn');
    const pageRange = document.getElementById('recordsPageRange');

    if (totalPagesDisplay) totalPagesDisplay.textContent = filteredRecordsData.length;

    const startItem = (recordsCurrentPage - 1) * subPageSize + 1;
    const endItem = Math.min(recordsCurrentPage * subPageSize, filteredRecordsData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;

    if (prevBtn) prevBtn.disabled = recordsCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = recordsCurrentPage === totalPages;

    let startPage = Math.max(1, recordsCurrentPage - 2);
    let endPage = Math.min(totalPages, recordsCurrentPage + 2);

    if (endPage - startPage < 4) {
        if (startPage === 1) {
            endPage = Math.min(totalPages, 5);
        } else {
            startPage = Math.max(1, endPage - 4);
        }
    }

    if (pageNumbersContainer) {
        pageNumbersContainer.innerHTML = '';

        if (startPage > 1) {
            const firstBtn = document.createElement('button');
            firstBtn.className = 'page-number';
            firstBtn.textContent = '1';
            firstBtn.onclick = () => { recordsCurrentPage = 1; renderRecordsTable(); };
            pageNumbersContainer.appendChild(firstBtn);

            if (startPage > 2) {
                const firstEllipsis = document.createElement('span');
                firstEllipsis.className = 'page-ellipsis';
                firstEllipsis.textContent = '...';
                pageNumbersContainer.appendChild(firstEllipsis);
            }
        }

        for (let i = startPage; i <= endPage; i++) {
            const pageBtn = document.createElement('button');
            pageBtn.className = `page-number ${i === recordsCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => { recordsCurrentPage = i; renderRecordsTable(); };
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

function changeRecordsPage(direction) {
    const totalPages = Math.ceil(filteredRecordsData.length / subPageSize);
    if (direction === 'prev' && recordsCurrentPage > 1) recordsCurrentPage--;
    else if (direction === 'next' && recordsCurrentPage < totalPages) recordsCurrentPage++;
    renderRecordsTable();
}

function jumpToRecordsPage() {
    const input = document.getElementById('recordsJumpToPage');
    if (!input) return;
    const page = parseInt(input.value);
    const totalPages = Math.ceil(filteredRecordsData.length / subPageSize);
    if (page >= 1 && page <= totalPages) { recordsCurrentPage = page; renderRecordsTable(); }
    input.value = '';
}

function viewSenderDetail(id) {
    const item = senderData.find(s => s.id === id);
    if (item) {
        const content = `<table class="detail-table">
            <tr><td>规则ID</td><td>${item.id}</td></tr>
            <tr><td>识别类型</td><td>${item.type}</td></tr>
            <tr><td>识别标识</td><td>${item.identifier}</td></tr>
            <tr><td>关联企业</td><td>${item.enterprise}</td></tr>
            <tr><td>域名/机器名</td><td>${item.domain || '-'}</td></tr>
            <tr><td>识别方式</td><td>${item.method}</td></tr>
            <tr><td>添加时间</td><td>${item.addTime}</td></tr>
            <tr><td>状态</td><td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td></tr>
        </table>`;
        document.getElementById('senderDetailContent').innerHTML = content;
        document.getElementById('senderDetailModal').style.display = 'block';
    }
}

function editSender(id) {
    showSenderModal('edit');
    const item = senderData.find(s => s.id === id);
    if (item) {
        document.getElementById('senderType').value = item.type;
        document.getElementById('senderIdentifier').value = item.identifier;
        document.getElementById('senderEnterprise').value = item.enterprise;
        document.getElementById('senderMethod').value = item.method;
        document.getElementById('senderStatus').value = item.status;
        document.getElementById('senderId').value = item.id;
    }
}

function deleteSender(id) {
    if (confirm('确定要删除该发送者识别规则吗？')) {
        const index = senderData.findIndex(item => item.id === id);
        if (index > -1) {
            senderData.splice(index, 1);
            filteredSenderData = [...senderData];
            renderSenderTable();
            NotificationSystem.success('删除成功', '已删除：' + id);
        }
    }
}

function viewReceiverDetail(id) {
    const item = receiverData.find(s => s.id === id);
    if (item) {
        const content = `<table class="detail-table">
            <tr><td>规则ID</td><td>${item.id}</td></tr>
            <tr><td>识别类型</td><td>${item.type}</td></tr>
            <tr><td>识别标识</td><td>${item.identifier}</td></tr>
            <tr><td>关联企业</td><td>${item.enterprise}</td></tr>
            <tr><td>识别方式</td><td>${item.method}</td></tr>
            <tr><td>添加时间</td><td>${item.addTime}</td></tr>
            <tr><td>状态</td><td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td></tr>
        </table>`;
        document.getElementById('receiverDetailContent').innerHTML = content;
        document.getElementById('receiverDetailModal').style.display = 'block';
    }
}

function editReceiver(id) {
    showReceiverModal('edit');
    const item = receiverData.find(s => s.id === id);
    if (item) {
        document.getElementById('receiverType').value = item.type;
        document.getElementById('receiverIdentifier').value = item.identifier;
        document.getElementById('receiverEnterprise').value = item.enterprise;
        document.getElementById('receiverMethod').value = item.method;
        document.getElementById('receiverStatus').value = item.status;
        document.getElementById('receiverId').value = item.id;
    }
}

function deleteReceiver(id) {
    if (confirm('确定要删除该接收者识别规则吗？')) {
        const index = receiverData.findIndex(item => item.id === id);
        if (index > -1) {
            receiverData.splice(index, 1);
            filteredReceiverData = [...receiverData];
            renderReceiverTable();
            NotificationSystem.success('删除成功', '已删除：' + id);
        }
    }
}

function viewRulesDetail(id) {
    const item = rulesData.find(s => s.id === id);
    if (item) {
        const content = `<table class="detail-table">
            <tr><td>规则编号</td><td>${item.id}</td></tr>
            <tr><td>规则名称</td><td>${item.name}</td></tr>
            <tr><td>规则类型</td><td>${item.typeName}</td></tr>
            <tr><td>匹配模式</td><td>${item.pattern}</td></tr>
            <tr><td>优先级</td><td>${item.priority}</td></tr>
            <tr><td>识别对象</td><td>${item.target}</td></tr>
            <tr><td>创建时间</td><td>${item.createTime}</td></tr>
            <tr><td>状态</td><td><span class="status-badge ${item.status === '启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td></tr>
        </table>`;
        document.getElementById('rulesDetailContent').innerHTML = content;
        document.getElementById('rulesDetailModal').style.display = 'block';
    }
}

function editRules(id) {
    showRulesModal('edit');
    const item = rulesData.find(s => s.id === id);
    if (item) {
        document.getElementById('rulesName').value = item.name;
        document.getElementById('rulesType').value = item.type;
        document.getElementById('rulesPattern').value = item.pattern;
        document.getElementById('rulesPriority').value = item.priority;
        document.getElementById('rulesTarget').value = item.target;
        document.getElementById('rulesStatus').value = item.status;
        document.getElementById('rulesId').value = item.id;
    }
}

function deleteRules(id) {
    if (confirm('确定要删除该识别规则吗？')) {
        const index = rulesData.findIndex(item => item.id === id);
        if (index > -1) {
            rulesData.splice(index, 1);
            filteredRulesData = [...rulesData];
            renderRulesTable();
            NotificationSystem.success('删除成功', '已删除：' + id);
        }
    }
}

function viewRecordDetail(id) {
    const item = recordsData.find(s => s.id === id);
    if (item) {
        const content = `<table class="detail-table">
            <tr><td>记录ID</td><td>${item.id}</td></tr>
            <tr><td>识别类型</td><td>${item.type}</td></tr>
            <tr><td>识别标识</td><td>${item.identifier}</td></tr>
            <tr><td>识别企业</td><td>${item.enterprise}</td></tr>
            <tr><td>识别规则</td><td>${item.rule}</td></tr>
            <tr><td>识别时间</td><td>${item.identifyTime}</td></tr>
            <tr><td>识别结果</td><td><span class="status-badge ${item.result === '成功' ? 'status-active' : item.result === '失败' ? 'status-inactive' : 'status-pending'}">${item.result}</span></td></tr>
        </table>`;
        document.getElementById('recordDetailContent').innerHTML = content;
        document.getElementById('recordDetailModal').style.display = 'block';
    }
}

function showSenderModal(type) {
    const modal = document.getElementById('senderModal');
    const title = document.getElementById('senderModalTitle');
    if (type === 'edit') title.textContent = '编辑发送者识别规则';
    else { title.textContent = '新增发送者识别规则'; document.getElementById('senderForm').reset(); document.getElementById('senderId').value = ''; }
    modal.style.display = 'block';
}

function closeSenderModal() { document.getElementById('senderModal').style.display = 'none'; }

function saveSender() {
    const id = document.getElementById('senderId').value;
    const type = document.getElementById('senderType').value;
    const identifier = document.getElementById('senderIdentifier').value.trim();
    const enterprise = document.getElementById('senderEnterprise').value.trim();
    const method = document.getElementById('senderMethod').value;
    const status = document.getElementById('senderStatus').value;

    if (!type || !identifier || !enterprise || !method) { NotificationSystem.warning('提示', '请填写完整信息'); return; }

    if (id) {
        const item = senderData.find(s => s.id === id);
        if (item) { item.type = type; item.identifier = identifier; item.enterprise = enterprise; item.method = method; item.status = status; filteredSenderData = [...senderData]; renderSenderTable(); NotificationSystem.success('编辑成功', '已更新：' + id); }
    } else {
        const newId = 'SND' + String(senderData.length + 1).padStart(3, '0');
        senderData.unshift({ id: newId, type, identifier, enterprise, domain: '', method, addTime: new Date().toLocaleString(), status });
        filteredSenderData = [...senderData]; renderSenderTable(); NotificationSystem.success('保存成功', '新增：' + newId);
    }
    closeSenderModal();
}

function showReceiverModal(type) {
    const modal = document.getElementById('receiverModal');
    const title = document.getElementById('receiverModalTitle');
    if (type === 'edit') title.textContent = '编辑接收者识别规则';
    else { title.textContent = '新增接收者识别规则'; document.getElementById('receiverForm').reset(); document.getElementById('receiverId').value = ''; }
    modal.style.display = 'block';
}

function closeReceiverModal() { document.getElementById('receiverModal').style.display = 'none'; }

function saveReceiver() {
    const id = document.getElementById('receiverId').value;
    const type = document.getElementById('receiverType').value;
    const identifier = document.getElementById('receiverIdentifier').value.trim();
    const enterprise = document.getElementById('receiverEnterprise').value.trim();
    const method = document.getElementById('receiverMethod').value;
    const status = document.getElementById('receiverStatus').value;

    if (!type || !identifier || !enterprise || !method) { NotificationSystem.warning('提示', '请填写完整信息'); return; }

    if (id) {
        const item = receiverData.find(s => s.id === id);
        if (item) { item.type = type; item.identifier = identifier; item.enterprise = enterprise; item.method = method; item.status = status; filteredReceiverData = [...receiverData]; renderReceiverTable(); NotificationSystem.success('编辑成功', '已更新：' + id); }
    } else {
        const newId = 'RCV' + String(receiverData.length + 1).padStart(3, '0');
        receiverData.unshift({ id: newId, type, identifier, enterprise, method, addTime: new Date().toLocaleString(), status });
        filteredReceiverData = [...receiverData]; renderReceiverTable(); NotificationSystem.success('保存成功', '新增：' + newId);
    }
    closeReceiverModal();
}

function showRulesModal(type) {
    const modal = document.getElementById('rulesModal');
    const title = document.getElementById('rulesModalTitle');
    if (type === 'edit') title.textContent = '编辑识别规则';
    else { title.textContent = '新增识别规则'; document.getElementById('rulesForm').reset(); document.getElementById('rulesId').value = ''; }
    modal.style.display = 'block';
}

function closeRulesModal() { document.getElementById('rulesModal').style.display = 'none'; }

function saveRules() {
    const id = document.getElementById('rulesId').value;
    const name = document.getElementById('rulesName').value.trim();
    const type = document.getElementById('rulesType').value;
    const pattern = document.getElementById('rulesPattern').value.trim();
    const priority = document.getElementById('rulesPriority').value;
    const target = document.getElementById('rulesTarget').value;
    const status = document.getElementById('rulesStatus').value;

    if (!name || !type || !pattern || !priority || !target) { NotificationSystem.warning('提示', '请填写完整信息'); return; }

    const typeNames = { email: '邮箱规则', ip: 'IP规则', domain: '域名规则', url: 'URL规则' };

    if (id) {
        const item = rulesData.find(s => s.id === id);
        if (item) { item.name = name; item.type = type; item.typeName = typeNames[type]; item.pattern = pattern; item.priority = priority; item.target = target; item.status = status; filteredRulesData = [...rulesData]; renderRulesTable(); NotificationSystem.success('编辑成功', '已更新：' + id); }
    } else {
        const newId = 'RULE' + String(rulesData.length + 1).padStart(3, '0');
        rulesData.unshift({ id: newId, name, type, typeName: typeNames[type], pattern, priority, target, createTime: new Date().toLocaleString(), status });
        filteredRulesData = [...rulesData]; renderRulesTable(); NotificationSystem.success('保存成功', '新增：' + newId);
    }
    closeRulesModal();
}

function closeSenderDetailModal() { document.getElementById('senderDetailModal').style.display = 'none'; }
function closeReceiverDetailModal() { document.getElementById('receiverDetailModal').style.display = 'none'; }
function closeRulesDetailModal() { document.getElementById('rulesDetailModal').style.display = 'none'; }
function closeRecordDetailModal() { document.getElementById('recordDetailModal').style.display = 'none'; }

function searchSender() {
    const keyword = document.getElementById('senderSearch').value.toLowerCase();
    filteredSenderData = senderData.filter(item =>
        item.type.toLowerCase().includes(keyword) ||
        item.identifier.toLowerCase().includes(keyword) ||
        item.enterprise.toLowerCase().includes(keyword)
    );
    senderCurrentPage = 1;
    renderSenderTable();
}

function searchReceiver() {
    const keyword = document.getElementById('receiverSearch').value.toLowerCase();
    filteredReceiverData = receiverData.filter(item =>
        item.type.toLowerCase().includes(keyword) ||
        item.identifier.toLowerCase().includes(keyword) ||
        item.enterprise.toLowerCase().includes(keyword)
    );
    receiverCurrentPage = 1;
    renderReceiverTable();
}

function searchRules() {
    const keyword = document.getElementById('rulesSearch').value.toLowerCase();
    filteredRulesData = rulesData.filter(item =>
        item.name.toLowerCase().includes(keyword) ||
        item.pattern.toLowerCase().includes(keyword)
    );
    rulesCurrentPage = 1;
    renderRulesTable();
}

function searchRecords() {
    const keyword = document.getElementById('recordsSearch').value.toLowerCase();
    filteredRecordsData = recordsData.filter(item =>
        item.identifier.toLowerCase().includes(keyword) ||
        item.enterprise.toLowerCase().includes(keyword)
    );
    recordsCurrentPage = 1;
    renderRecordsTable();
}

document.addEventListener('DOMContentLoaded', function() {
    renderSensitiveTable();
    updateSensitiveStats();
});