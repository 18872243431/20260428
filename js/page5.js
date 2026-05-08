// 策略管理数据
const strategyData = [];
const strategyNames = ['客户信息保护策略', '身份证号识别策略', '手机号码识别策略', '银行卡号识别策略', '邮箱地址识别策略', '密码安全策略', '访问控制策略', '数据加密策略', '日志审计策略', '备份恢复策略', '网络安全策略', '应用安全策略'];
const strategyTypes = ['内容识别策略', '访问控制策略', '加密策略', '审计策略', '安全策略'];
const strategyStatuses = ['已启用', '已停用'];
const strategyDescriptions = ['识别和加密客户敏感信息', '识别文档中的身份证号码', '识别文档中的手机号码', '识别文档中的银行卡号', '识别文档中的邮箱地址', '确保密码符合安全要求', '控制用户访问权限', '对敏感数据进行加密', '记录和审计系统操作', '定期备份和恢复数据', '保护网络安全', '保护应用程序安全'];

for (let i = 1; i <= 172; i++) {
    const id = 'POL' + String(i).padStart(3, '0');
    const name = strategyNames[Math.floor(Math.random() * strategyNames.length)] + (i <= 20 ? '' : i);
    const type = strategyTypes[Math.floor(Math.random() * strategyTypes.length)];
    const status = strategyStatuses[Math.floor(Math.random() * strategyStatuses.length)];
    const description = strategyDescriptions[Math.floor(Math.random() * strategyDescriptions.length)];
    
    strategyData.push({ id, name, type, status, description });
}
window.strategyData = strategyData;

let currentPage = 1;
const pageSize = 10;
let filteredStrategyData = [...strategyData];

// 更新统计数据
function updateStrategyStats() {
    const totalCount = strategyData.length;
    const enabled = strategyData.filter(item => item.status === '已启用').length;
    const disabled = strategyData.filter(item => item.status === '已停用').length;

    document.getElementById('strategyTotalCount').textContent = totalCount;
    document.getElementById('strategyEnabledCount').textContent = enabled;
    document.getElementById('strategyDisabledCount').textContent = disabled;
}

// 渲染策略表格
function renderStrategyTable() {
    const tbody = document.getElementById('strategyTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (currentPage - 1) * pageSize;
    const end = start + pageSize;
    const pageData = filteredStrategyData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">
                    暂无数据
                </td>
            </tr>
        `;
    } else {
        pageData.forEach(item => {
            const row = `
                <tr>
                    <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.type}</td>
                    <td>
                        <span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span>
                    </td>
                    <td>${item.description || '-'}</td>
                    <td>
                        <button class="btn-sm btn-view" onclick="viewStrategyDetail('${item.id}')">查看</button>
                        <button class="btn-sm btn-edit" onclick="editStrategy('${item.id}')">编辑</button>
                        <button class="btn-sm btn-delete" onclick="deleteStrategy('${item.id}')">删除</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    updateStrategyPagination();
}

// 更新分页
function updateStrategyPagination() {
    const totalPages = Math.ceil(filteredStrategyData.length / pageSize) || 1;
    const pageNumbersContainer = document.getElementById('pageNumbers');
    const totalPagesDisplay = document.getElementById('totalPagesDisplay');
    const prevBtn = document.getElementById('prevBtn');
    const nextBtn = document.getElementById('nextBtn');
    const pageRange = document.getElementById('pageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredStrategyData.length;
    }

    // 更新当前范围显示
    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, filteredStrategyData.length);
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

// 导出策略数据
function exportStrategy() {
    const data = getSelectedRows(window.strategyData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.status, item.description]),
        ['策略ID', '策略名称', '策略类型', '状态', '描述'],
        [{wch:12},{wch:20},{wch:16},{wch:10},{wch:25}],
        '策略管理', '策略管理'
    );
}

function toggleSelectAllStrategy() {
    const selectAll = document.getElementById('selectAllStrategy');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

// 搜索策略
function searchStrategy() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchValue === '') {
        filteredStrategyData = [...strategyData];
    } else {
        filteredStrategyData = strategyData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.status.toLowerCase().includes(searchValue)
        );
    }

    currentPage = 1;
    renderStrategyTable();
}

// 翻页
function changePage(direction) {
    const totalPages = Math.ceil(filteredStrategyData.length / pageSize);
    if (direction === 'prev' && currentPage > 1) {
        currentPage--;
    } else if (direction === 'next' && currentPage < totalPages) {
        currentPage++;
    }
    updatePageButtons();
    renderStrategyTable();
}

// 跳转到指定页
function goToPage(page) {
    const totalPages = Math.ceil(filteredStrategyData.length / pageSize);
    if (page >= 1 && page <= totalPages) {
        currentPage = page;
        updateStrategyPagination();
        renderStrategyTable();
    }
}

// 跳转输入框功能
function jumpToPage() {
    const jumpInput = document.getElementById('jumpToPage');
    const totalPages = Math.ceil(filteredStrategyData.length / pageSize);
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
    const pageButtons = document.querySelectorAll('.page-number');
    pageButtons.forEach(btn => {
        const pageNum = parseInt(btn.textContent);
        if (pageNum === currentPage) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

// 全选/取消全选
function toggleSelectAll() {
    const selectAll = document.getElementById('selectAll');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) {
        checkboxes.forEach(cb => cb.checked = selectAll.checked);
    }
}

// 显示策略模态框
function showStrategyModal(type) {
    const modal = document.getElementById('strategyModal');
    const title = document.getElementById('strategyModalTitle');
    const form = document.getElementById('strategyForm');

    if (type === 'edit') {
        title.textContent = '编辑策略规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('strategyId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'strategyId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增策略规则';
        // 移除 ID 字段
        const idField = document.getElementById('strategyId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('strategyForm').reset();
    modal.style.display = 'block';
}

// 关闭策略模态框
function closeStrategyModal() {
    document.getElementById('strategyModal').style.display = 'none';
}

// 保存策略
function saveStrategy() {
    const name = document.getElementById('strategyName').value;
    const type = document.getElementById('strategyType').value;
    const status = document.getElementById('strategyStatus').value;
    const description = document.getElementById('strategyDescription').value;

    if (!name || !type || !status) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const modal = document.getElementById('strategyModal');
    const modalTitle = document.getElementById('strategyModalTitle');

    if (modalTitle.textContent === '编辑策略规则') {
        // 编辑模式
        const id = document.getElementById('strategyId').value;
        const index = strategyData.findIndex(item => item.id === id);
        if (index > -1) {
            strategyData[index] = {
                id: id,
                name: name,
                type: type,
                status: status,
                description: description
            };
            filteredStrategyData = [...strategyData];
            renderStrategyTable();
            updateStrategyStats();
            closeStrategyModal();
            NotificationSystem.success('编辑成功', '策略已成功编辑！');
            return;
        }
    }

    // 新增模式
    const newStrategy = {
        id: 'POL' + String(strategyData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        status: status,
        description: description
    };

    strategyData.unshift(newStrategy);
    filteredStrategyData = [...strategyData];
    updateStrategyStats();
    renderStrategyTable();
    closeStrategyModal();
    NotificationSystem.success('保存成功', '策略已成功保存！');
}

// 查看策略详情
function viewStrategyDetail(id) {
    const item = strategyData.find(s => s.id === id);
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
                        <td>检测类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                    <tr>
                        <td>描述</td>
                        <td>${item.description}</td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('strategyDetailContent').innerHTML = content;
        document.getElementById('strategyDetailModal').style.display = 'block';
    }
}

function closeStrategyDetailModal() {
    document.getElementById('strategyDetailModal').style.display = 'none';
}

// 编辑策略
function editStrategy(id) {
    showStrategyModal('edit');
    const item = strategyData.find(s => s.id === id);
    if (item) {
        document.getElementById('strategyName').value = item.name;
        document.getElementById('strategyType').value = item.type;
        document.getElementById('strategyStatus').value = item.status;
        document.getElementById('strategyDescription').value = item.description;
        document.getElementById('strategyId').value = item.id;
    }
}

// 删除策略
function deleteStrategy(id) {
    if (confirm('确定要删除该策略吗？')) {
        const index = strategyData.findIndex(item => item.id === id);
        if (index > -1) {
            strategyData.splice(index, 1);
            filteredStrategyData = [...strategyData];
            updateStrategyStats();
            renderStrategyTable();
            closeStrategyDetailModal();
            NotificationSystem.success('删除成功', '策略已成功删除！');
            alert('删除成功！');
        }
    }
}

// 切换标签页
function switchTab(tabName) {
    // 隐藏所有标签内容
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // 显示选中的标签
    document.getElementById(tabName + 'Tab').classList.add('active');

    // 更新标签按钮状态
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
}

// ==================== 身份检测策略数据 ====================
const identityData = [];
const identityNames = ['按 IP 地址识别发送者', '按 IP 地址区分接收者', '按电子邮件地址区分发送者', '按名称区分发送者', '按电子邮件地址区分接收者', '按 URL 区分接收者', '支持通配符识别', '支持反向检测', '基于 MAC 地址识别', '基于端口识别', '基于协议识别', '基于时间识别', '基于地理位置识别', '基于行为识别', '基于角色识别'];
const identityTypes = ['发送者识别', '接收者识别'];
const identityMethods = ['IP 地址匹配', '邮箱地址匹配', '域名/机器名/登录名', 'URL 匹配', '通配符匹配', '反向匹配', 'MAC 地址匹配', '端口匹配', '协议匹配'];
const identityStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 158; i++) {
    const id = 'ID' + String(i).padStart(3, '0');
    const name = identityNames[Math.floor(Math.random() * identityNames.length)] + (i <= 15 ? '' : i);
    const type = identityTypes[Math.floor(Math.random() * identityTypes.length)];
    const method = identityMethods[Math.floor(Math.random() * identityMethods.length)];
    const status = identityStatuses[Math.floor(Math.random() * identityStatuses.length)];
    
    identityData.push({ id, name, type, method, status });
}

let identityCurrentPage = 1;
const identityPageSize = 10;
let filteredIdentityData = [...identityData];

function updateIdentityStats() {
    const totalCount = identityData.length;
    const enabled = identityData.filter(item => item.status === '已启用').length;
    const disabled = identityData.filter(item => item.status === '已停用').length;

    document.getElementById('identityTotalCount').textContent = totalCount;
    document.getElementById('identityEnabledCount').textContent = enabled;
    document.getElementById('identityDisabledCount').textContent = disabled;
}

function renderIdentityTable() {
    const tbody = document.getElementById('identityTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (identityCurrentPage - 1) * identityPageSize;
    const end = start + identityPageSize;
    const pageData = filteredIdentityData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.method}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewIdentityDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editIdentity('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteIdentity('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateIdentityPagination();
}

function updateIdentityPagination() {
    const totalPages = Math.ceil(filteredIdentityData.length / identityPageSize) || 1;
    const pageNumbersContainer = document.getElementById('identityPageNumbers');
    const totalPagesDisplay = document.getElementById('identityTotalPagesDisplay');
    const prevBtn = document.getElementById('identityPrevBtn');
    const nextBtn = document.getElementById('identityNextBtn');
    const pageRange = document.getElementById('identityPageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredIdentityData.length;
    }

    // 更新当前范围显示
    const startItem = (identityCurrentPage - 1) * identityPageSize + 1;
    const endItem = Math.min(identityCurrentPage * identityPageSize, filteredIdentityData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = identityCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = identityCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, identityCurrentPage - 2);
    let endPage = Math.min(totalPages, identityCurrentPage + 2);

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
            firstBtn.onclick = () => goToIdentityPage(1);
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
            pageBtn.className = `page-number ${i === identityCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToIdentityPage(i);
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

function goToIdentityPage(page) {
    const totalPages = Math.ceil(filteredIdentityData.length / identityPageSize);
    if (page >= 1 && page <= totalPages) {
        identityCurrentPage = page;
        renderIdentityTable();
    }
}

function changeIdentityPage(direction) {
    const totalPages = Math.ceil(filteredIdentityData.length / identityPageSize);
    if (direction === 'prev' && identityCurrentPage > 1) {
        identityCurrentPage--;
    } else if (direction === 'next' && identityCurrentPage < totalPages) {
        identityCurrentPage++;
    }
    renderIdentityTable();
}

function jumpToIdentityPage() {
    const jumpInput = document.getElementById('identityJumpToPage');
    const totalPages = Math.ceil(filteredIdentityData.length / identityPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    identityCurrentPage = page;
    if (jumpInput) jumpInput.value = '';
    renderIdentityTable();
}

function searchIdentity() {
    const searchValue = document.getElementById('identitySearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredIdentityData = [...identityData];
    } else {
        filteredIdentityData = identityData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.method.toLowerCase().includes(searchValue)
        );
    }
    identityCurrentPage = 1;
    renderIdentityTable();
}

function showIdentityModal(type) {
    const modal = document.getElementById('identityModal');
    const title = document.getElementById('identityModalTitle');
    const form = document.getElementById('identityForm');

    if (type === 'edit') {
        title.textContent = '编辑身份检测规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('identityId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'identityId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增身份检测规则';
        // 移除 ID 字段
        const idField = document.getElementById('identityId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('identityForm').reset();
    modal.style.display = 'block';
}

function closeIdentityModal() {
    document.getElementById('identityModal').style.display = 'none';
}

function saveIdentity() {
    const name = document.getElementById('identityName').value;
    const type = document.getElementById('identityType').value;
    const method = document.getElementById('identityMethod').value;
    const status = document.getElementById('identityStatus').value;

    if (!name || !type || !method || !status) {
        alert('请填写所有必填项！');
        return;
    }

    const modal = document.getElementById('identityModal');
    const modalTitle = document.getElementById('identityModalTitle');

    if (modalTitle.textContent === '编辑身份检测规则') {
        // 编辑模式
        const id = document.getElementById('identityId').value;
        const index = identityData.findIndex(item => item.id === id);
        if (index > -1) {
            identityData[index] = {
                id: id,
                name: name,
                type: type,
                method: method,
                status: status
            };
            filteredIdentityData = [...identityData];
            renderIdentityTable();
            updateIdentityStats();
            closeIdentityModal();
            alert('编辑成功！');
            return;
        }
    }

    // 新增模式
    const newIdentity = {
        id: 'ID' + String(identityData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        method: method,
        status: status
    };

    identityData.unshift(newIdentity);
    filteredIdentityData = [...identityData];
    updateIdentityStats();
    renderIdentityTable();
    closeIdentityModal();
    alert('保存成功！');
}

function viewIdentityDetail(id) {
    const item = identityData.find(s => s.id === id);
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
                        <td>检测类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>检测方法</td>
                        <td>${item.method}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('identityDetailContent').innerHTML = content;
        document.getElementById('identityDetailModal').style.display = 'block';
    }
}

function closeIdentityDetailModal() {
    document.getElementById('identityDetailModal').style.display = 'none';
}

function editIdentity(id) {
    showIdentityModal('edit');
    const item = identityData.find(s => s.id === id);
    if (item) {
        document.getElementById('identityName').value = item.name;
        document.getElementById('identityType').value = item.type;
        document.getElementById('identityMethod').value = item.method;
        document.getElementById('identityStatus').value = item.status;
        document.getElementById('identityId').value = item.id;
    }
}

function deleteIdentity(id) {
    if (confirm('确定要删除该身份规则吗？')) {
        const index = identityData.findIndex(item => item.id === id);
        if (index > -1) {
            identityData.splice(index, 1);
            filteredIdentityData = [...identityData];
            updateIdentityStats();
            renderIdentityTable();
            alert('删除成功！');
        }
    }
}

// ==================== 文件类型检测数据 ====================
const filetypeData = [];
const filetypeTypes = ['Word 文档', 'Excel 表格', 'PowerPoint 演示', 'PDF 文档', '文本文件', '压缩文件', '图片文件', '视频文件', '音频文件', '可执行文件', '代码文件', '数据库文件', '镜像文件', '字体文件', '邮件文件'];
const filetypeExtensions = ['.doc, .docx', '.xls, .xlsx', '.ppt, .pptx', '.pdf', '.txt, .csv', '.zip, .rar, .7z', '.jpg, .png, .gif', '.mp4, .avi, .mkv', '.mp3, .wav', '.exe, .msi', '.java, .py, .js', '.db, .sql', '.iso, .img', '.ttf, .otf', '.eml, .msg'];
const filetypeSizeLimits = ['50MB', '50MB', '100MB', '100MB', '10MB', '500MB', '50MB', '2GB', '100MB', '100MB', '20MB', '200MB', '4GB', '10MB', '25MB'];
const filetypeStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 165; i++) {
    const id = 'FT' + String(i).padStart(3, '0');
    const type = filetypeTypes[Math.floor(Math.random() * filetypeTypes.length)];
    const extension = filetypeExtensions[Math.floor(Math.random() * filetypeExtensions.length)];
    const sizeLimit = filetypeSizeLimits[Math.floor(Math.random() * filetypeSizeLimits.length)];
    const status = filetypeStatuses[Math.floor(Math.random() * filetypeStatuses.length)];
    
    filetypeData.push({ id, type, extension, sizeLimit, status });
}

let filetypeCurrentPage = 1;
const filetypePageSize = 10;
let filteredFiletypeData = [...filetypeData];

function updateFiletypeStats() {
    const totalCount = filetypeData.length;
    const typeCount = filetypeData.length;

    document.getElementById('filetypeTotalCount').textContent = totalCount;
    document.getElementById('filetypeTypeCount').textContent = typeCount;
}

function renderFiletypeTable() {
    const tbody = document.getElementById('filetypeTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (filetypeCurrentPage - 1) * filetypePageSize;
    const end = start + filetypePageSize;
    const pageData = filteredFiletypeData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.type}</td>
                <td>${item.extension}</td>
                <td>${item.sizeLimit}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewFiletypeDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editFiletype('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteFiletype('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateFiletypePagination();
}

function updateFiletypePagination() {
    const totalPages = Math.ceil(filteredFiletypeData.length / filetypePageSize) || 1;
    const pageNumbersContainer = document.getElementById('filetypePageNumbers');
    const totalPagesDisplay = document.getElementById('filetypeTotalPagesDisplay');
    const prevBtn = document.getElementById('filetypePrevBtn');
    const nextBtn = document.getElementById('filetypeNextBtn');
    const pageRange = document.getElementById('filetypePageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredFiletypeData.length;
    }

    // 更新当前范围显示
    const startItem = (filetypeCurrentPage - 1) * filetypePageSize + 1;
    const endItem = Math.min(filetypeCurrentPage * filetypePageSize, filteredFiletypeData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = filetypeCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = filetypeCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, filetypeCurrentPage - 2);
    let endPage = Math.min(totalPages, filetypeCurrentPage + 2);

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
            firstBtn.onclick = () => goToFiletypePage(1);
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
            pageBtn.className = `page-number ${i === filetypeCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToFiletypePage(i);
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

function goToFiletypePage(page) {
    const totalPages = Math.ceil(filteredFiletypeData.length / filetypePageSize);
    if (page >= 1 && page <= totalPages) {
        filetypeCurrentPage = page;
        renderFiletypeTable();
    }
}

function changeFiletypePage(direction) {
    const totalPages = Math.ceil(filteredFiletypeData.length / filetypePageSize);
    if (direction === 'prev' && filetypeCurrentPage > 1) {
        filetypeCurrentPage--;
    } else if (direction === 'next' && filetypeCurrentPage < totalPages) {
        filetypeCurrentPage++;
    }
    renderFiletypeTable();
}

function jumpToFiletypePage() {
    const jumpInput = document.getElementById('filetypeJumpToPage');
    const totalPages = Math.ceil(filteredFiletypeData.length / filetypePageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    filetypeCurrentPage = page;
    if (jumpInput) jumpInput.value = '';
    renderFiletypeTable();
}

function searchFiletype() {
    const searchValue = document.getElementById('filetypeSearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredFiletypeData = [...filetypeData];
    } else {
        filteredFiletypeData = filetypeData.filter(item =>
            item.type.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.extension.toLowerCase().includes(searchValue)
        );
    }
    filetypeCurrentPage = 1;
    renderFiletypeTable();
}

function showFiletypeModal(type) {
    const modal = document.getElementById('filetypeModal');
    const title = document.getElementById('filetypeModalTitle');
    const form = document.getElementById('filetypeForm');

    if (type === 'edit') {
        title.textContent = '编辑文件类型规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('filetypeId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'filetypeId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增文件类型规则';
        // 移除 ID 字段
        const idField = document.getElementById('filetypeId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('filetypeForm').reset();
    modal.style.display = 'block';
}

function closeFiletypeModal() {
    document.getElementById('filetypeModal').style.display = 'none';
}

function saveFiletype() {
    const type = document.getElementById('filetypeName').value;
    const extension = document.getElementById('filetypeExtension').value;
    const sizeLimit = document.getElementById('filetypeSizeLimit').value;
    const status = document.getElementById('filetypeStatus').value;

    if (!type || !extension || !sizeLimit || !status) {
        alert('请填写所有必填项！');
        return;
    }

    const modal = document.getElementById('filetypeModal');
    const modalTitle = document.getElementById('filetypeModalTitle');

    if (modalTitle.textContent === '编辑文件类型规则') {
        // 编辑模式
        const id = document.getElementById('filetypeId').value;
        const index = filetypeData.findIndex(item => item.id === id);
        if (index > -1) {
            filetypeData[index] = {
                id: id,
                type: type,
                extension: extension,
                sizeLimit: sizeLimit,
                status: status
            };
            filteredFiletypeData = [...filetypeData];
            renderFiletypeTable();
            updateFiletypeStats();
            closeFiletypeModal();
            alert('编辑成功！');
            return;
        }
    }

    // 新增模式
    const newFiletype = {
        id: 'FT' + String(filetypeData.length + 1).padStart(3, '0'),
        type: type,
        extension: extension,
        sizeLimit: sizeLimit,
        status: status
    };

    filetypeData.unshift(newFiletype);
    filteredFiletypeData = [...filetypeData];
    updateFiletypeStats();
    renderFiletypeTable();
    closeFiletypeModal();
    alert('保存成功！');
}

function viewFiletypeDetail(id) {
    const item = filetypeData.find(s => s.id === id);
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
                        <td>文件类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>扩展名</td>
                        <td>${item.extension}</td>
                    </tr>
                    <tr>
                        <td>大小限制</td>
                        <td>${item.sizeLimit}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('filetypeDetailContent').innerHTML = content;
        document.getElementById('filetypeDetailModal').style.display = 'block';
    }
}

function closeFiletypeDetailModal() {
    document.getElementById('filetypeDetailModal').style.display = 'none';
}

function editFiletype(id) {
    showFiletypeModal('edit');
    const item = filetypeData.find(s => s.id === id);
    if (item) {
        document.getElementById('filetypeName').value = item.type;
        document.getElementById('filetypeExtension').value = item.extension;
        document.getElementById('filetypeSizeLimit').value = item.sizeLimit;
        document.getElementById('filetypeStatus').value = item.status;
        document.getElementById('filetypeId').value = item.id;
    }
}

function deleteFiletype(id) {
    if (confirm('确定要删除该文件类型吗？')) {
        const index = filetypeData.findIndex(item => item.id === id);
        if (index > -1) {
            filetypeData.splice(index, 1);
            filteredFiletypeData = [...filetypeData];
            updateFiletypeStats();
            renderFiletypeTable();
            alert('删除成功！');
        }
    }
}

// ==================== 例外检测策略数据 ====================
const exceptionData = [];
const exceptionNames = ['内部 IP 访问例外', '管理员账户例外', '特定文件例外', '工作时间例外', '内网通信例外', '测试环境例外', '特定用户组例外', '协议例外', '特定应用例外', '安全软件例外', '备份系统例外', '监控设备例外', '开发环境例外', '测试账号例外', '临时访问例外'];
const exceptionTypes = ['IP 例外', '账户例外', '文件例外', '时间例外', '网络例外', '环境例外', '用户组例外', '协议例外', '应用例外', '设备例外'];
const exceptionConditions = ['192.168.0.0/16', 'admin@company.com', '*.tmp, *.log', '09:00-18:00', '10.0.0.0/8', 'test.company.com', 'developers, testers', 'HTTP, FTP', 'backup.exe', '172.16.0.0/12', '*.bak, *.tmp', '00:00-06:00', '192.168.1.0/24', 'guest, visitor', 'SMTP, POP3'];
const exceptionStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 171; i++) {
    const id = 'EX' + String(i).padStart(3, '0');
    const name = exceptionNames[Math.floor(Math.random() * exceptionNames.length)] + (i <= 15 ? '' : i);
    const type = exceptionTypes[Math.floor(Math.random() * exceptionTypes.length)];
    const condition = exceptionConditions[Math.floor(Math.random() * exceptionConditions.length)];
    const status = exceptionStatuses[Math.floor(Math.random() * exceptionStatuses.length)];
    
    exceptionData.push({ id, name, type, condition, status });
}

let exceptionCurrentPage = 1;
const exceptionPageSize = 10;
let filteredExceptionData = [...exceptionData];

function updateExceptionStats() {
    const totalCount = exceptionData.length;
    const ruleCount = exceptionData.length;

    document.getElementById('exceptionTotalCount').textContent = totalCount;
    document.getElementById('exceptionRuleCount').textContent = ruleCount;
}

function renderExceptionTable() {
    const tbody = document.getElementById('exceptionTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (exceptionCurrentPage - 1) * exceptionPageSize;
    const end = start + exceptionPageSize;
    const pageData = filteredExceptionData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.condition}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewExceptionDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editException('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteException('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateExceptionPagination();
}

function updateExceptionPagination() {
    const totalPages = Math.ceil(filteredExceptionData.length / exceptionPageSize) || 1;
    const pageNumbersContainer = document.getElementById('exceptionPageNumbers');
    const totalPagesDisplay = document.getElementById('exceptionTotalPagesDisplay');
    const prevBtn = document.getElementById('exceptionPrevBtn');
    const nextBtn = document.getElementById('exceptionNextBtn');
    const pageRange = document.getElementById('exceptionPageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredExceptionData.length;
    }

    // 更新当前范围显示
    const startItem = (exceptionCurrentPage - 1) * exceptionPageSize + 1;
    const endItem = Math.min(exceptionCurrentPage * exceptionPageSize, filteredExceptionData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = exceptionCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = exceptionCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, exceptionCurrentPage - 2);
    let endPage = Math.min(totalPages, exceptionCurrentPage + 2);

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
            firstBtn.onclick = () => goToExceptionPage(1);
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
            pageBtn.className = `page-number ${i === exceptionCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToExceptionPage(i);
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

function goToExceptionPage(page) {
    const totalPages = Math.ceil(filteredExceptionData.length / exceptionPageSize);
    if (page >= 1 && page <= totalPages) {
        exceptionCurrentPage = page;
        renderExceptionTable();
    }
}

function changeExceptionPage(direction) {
    const totalPages = Math.ceil(filteredExceptionData.length / exceptionPageSize);
    if (direction === 'prev' && exceptionCurrentPage > 1) {
        exceptionCurrentPage--;
    } else if (direction === 'next' && exceptionCurrentPage < totalPages) {
        exceptionCurrentPage++;
    }
    renderExceptionTable();
}

function jumpToExceptionPage() {
    const jumpInput = document.getElementById('exceptionJumpToPage');
    const totalPages = Math.ceil(filteredExceptionData.length / exceptionPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    exceptionCurrentPage = page;
    if (jumpInput) jumpInput.value = '';
    renderExceptionTable();
}

function searchException() {
    const searchValue = document.getElementById('exceptionSearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredExceptionData = [...exceptionData];
    } else {
        filteredExceptionData = exceptionData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.condition.toLowerCase().includes(searchValue)
        );
    }
    exceptionCurrentPage = 1;
    renderExceptionTable();
}

function showExceptionModal(type) {
    const modal = document.getElementById('exceptionModal');
    const title = document.getElementById('exceptionModalTitle');
    const form = document.getElementById('exceptionForm');

    if (type === 'edit') {
        title.textContent = '编辑例外策略';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('exceptionId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'exceptionId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增例外策略';
        // 移除 ID 字段
        const idField = document.getElementById('exceptionId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('exceptionForm').reset();
    modal.style.display = 'block';
}

function closeExceptionModal() {
    document.getElementById('exceptionModal').style.display = 'none';
}

function saveException() {
    const name = document.getElementById('exceptionName').value;
    const type = document.getElementById('exceptionType').value;
    const condition = document.getElementById('exceptionCondition').value;
    const status = document.getElementById('exceptionStatus').value;

    if (!name || !type || !condition || !status) {
        alert('请填写所有必填项！');
        return;
    }

    const modal = document.getElementById('exceptionModal');
    const modalTitle = document.getElementById('exceptionModalTitle');

    if (modalTitle.textContent === '编辑例外策略') {
        // 编辑模式
        const id = document.getElementById('exceptionId').value;
        const index = exceptionData.findIndex(item => item.id === id);
        if (index > -1) {
            exceptionData[index] = {
                id: id,
                name: name,
                type: type,
                condition: condition,
                status: status
            };
            filteredExceptionData = [...exceptionData];
            renderExceptionTable();
            updateExceptionStats();
            closeExceptionModal();
            alert('编辑成功！');
            return;
        }
    }

    // 新增模式
    const newException = {
        id: 'EX' + String(exceptionData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        condition: condition,
        status: status
    };

    exceptionData.unshift(newException);
    filteredExceptionData = [...exceptionData];
    updateExceptionStats();
    renderExceptionTable();
    closeExceptionModal();
    alert('保存成功！');
}

function viewExceptionDetail(id) {
    const item = exceptionData.find(s => s.id === id);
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
                        <td>策略名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>例外类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>例外条件</td>
                        <td>${item.condition}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('exceptionDetailContent').innerHTML = content;
        document.getElementById('exceptionDetailModal').style.display = 'block';
    }
}

function closeExceptionDetailModal() {
    document.getElementById('exceptionDetailModal').style.display = 'none';
}

function editException(id) {
    showExceptionModal('edit');
    const item = exceptionData.find(s => s.id === id);
    if (item) {
        document.getElementById('exceptionName').value = item.name;
        document.getElementById('exceptionType').value = item.type;
        document.getElementById('exceptionCondition').value = item.condition;
        document.getElementById('exceptionStatus').value = item.status;
        document.getElementById('exceptionId').value = item.id;
    }
}

function deleteException(id) {
    if (confirm('确定要删除该例外策略吗？')) {
        const index = exceptionData.findIndex(item => item.id === id);
        if (index > -1) {
            exceptionData.splice(index, 1);
            filteredExceptionData = [...exceptionData];
            updateExceptionStats();
            renderExceptionTable();
            alert('删除成功！');
        }
    }
}

// ==================== 复合检测策略数据 ====================
const compositeData = [];
const compositeNames = ['高敏感数据传输检测', '异常访问行为检测', '多条件文件泄露检测', '复合风险识别规则', '多层身份验证检测', '时间与地点复合检测', '数据流量异常检测', '文件属性与内容检测', '用户行为分析检测', '网络安全态势感知', '数据泄露风险评估', '敏感信息外发检测', '违规操作监控检测', '系统安全基线检测', '应用安全风险检测'];
const compositeLogics = ['AND', 'OR'];
const compositeStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 183; i++) {
    const id = 'CP' + String(i).padStart(3, '0');
    const name = compositeNames[Math.floor(Math.random() * compositeNames.length)] + (i <= 15 ? '' : i);
    const conditions = Math.floor(Math.random() * 5) + 2;
    const logic = compositeLogics[Math.floor(Math.random() * compositeLogics.length)];
    const status = compositeStatuses[Math.floor(Math.random() * compositeStatuses.length)];
    
    compositeData.push({ id, name, conditions, logic, status });
}

let compositeCurrentPage = 1;
const compositePageSize = 10;
let filteredCompositeData = [...compositeData];

function updateCompositeStats() {
    const totalCount = compositeData.length;
    const avgConditions = (compositeData.reduce((sum, item) => sum + item.conditions, 0) / compositeData.length).toFixed(1);

    document.getElementById('compositeTotalCount').textContent = totalCount;
    document.getElementById('compositeConditionCount').textContent = avgConditions;
}

function renderCompositeTable() {
    const tbody = document.getElementById('compositeTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (compositeCurrentPage - 1) * compositePageSize;
    const end = start + compositePageSize;
    const pageData = filteredCompositeData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.conditions}</td>
                <td>${item.logic}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewCompositeDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editComposite('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteComposite('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateCompositePagination();
}

function updateCompositePagination() {
    const totalPages = Math.ceil(filteredCompositeData.length / compositePageSize) || 1;
    const pageNumbersContainer = document.getElementById('compositePageNumbers');
    const totalPagesDisplay = document.getElementById('compositeTotalPagesDisplay');
    const prevBtn = document.getElementById('compositePrevBtn');
    const nextBtn = document.getElementById('compositeNextBtn');
    const pageRange = document.getElementById('compositePageRange');

    // 更新总条数显示
    if (totalPagesDisplay) {
        totalPagesDisplay.textContent = filteredCompositeData.length;
    }

    // 更新当前范围显示
    const startItem = (compositeCurrentPage - 1) * compositePageSize + 1;
    const endItem = Math.min(compositeCurrentPage * compositePageSize, filteredCompositeData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    if (prevBtn) prevBtn.disabled = compositeCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = compositeCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, compositeCurrentPage - 2);
    let endPage = Math.min(totalPages, compositeCurrentPage + 2);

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
            firstBtn.onclick = () => goToCompositePage(1);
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
            pageBtn.className = `page-number ${i === compositeCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToCompositePage(i);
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

function goToCompositePage(page) {
    const totalPages = Math.ceil(filteredCompositeData.length / compositePageSize);
    if (page >= 1 && page <= totalPages) {
        compositeCurrentPage = page;
        renderCompositeTable();
    }
}

function changeCompositePage(direction) {
    const totalPages = Math.ceil(filteredCompositeData.length / compositePageSize);
    if (direction === 'prev' && compositeCurrentPage > 1) {
        compositeCurrentPage--;
    } else if (direction === 'next' && compositeCurrentPage < totalPages) {
        compositeCurrentPage++;
    }
    renderCompositeTable();
}

function jumpToCompositePage() {
    const jumpInput = document.getElementById('compositeJumpToPage');
    const totalPages = Math.ceil(filteredCompositeData.length / compositePageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    compositeCurrentPage = page;
    if (jumpInput) jumpInput.value = '';
    renderCompositeTable();
}

function searchComposite() {
    const searchValue = document.getElementById('compositeSearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredCompositeData = [...compositeData];
    } else {
        filteredCompositeData = compositeData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.logic.toLowerCase().includes(searchValue)
        );
    }
    compositeCurrentPage = 1;
    renderCompositeTable();
}

// 复合检测策略的临时条件存储
let tempConditionDetails = [];

function showCompositeModal(type) {
    const modal = document.getElementById('compositeModal');
    const title = document.getElementById('compositeModalTitle');
    const form = document.getElementById('compositeForm');
    
    // 清空临时条件
    tempConditionDetails = [];
    document.getElementById('conditionInputs').innerHTML = '';

    if (type === 'edit') {
        title.textContent = '编辑复合检测规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('compositeId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'compositeId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增复合检测规则';
        // 移除 ID 字段
        const idField = document.getElementById('compositeId');
        if (idField) {
            idField.remove();
        }
        // 新增时默认添加一个条件输入框
        addConditionInput();
    }

    document.getElementById('compositeForm').reset();
    modal.style.display = 'block';
}

function closeCompositeModal() {
    document.getElementById('compositeModal').style.display = 'none';
    tempConditionDetails = [];
    document.getElementById('conditionInputs').innerHTML = '';
}

function addConditionInput(condition = null) {
    const container = document.getElementById('conditionInputs');
    const index = container.children.length;
    
    const conditionDiv = document.createElement('div');
    conditionDiv.className = 'condition-input-group';
    conditionDiv.style.marginTop = '15px';
    conditionDiv.style.padding = '15px';
    conditionDiv.style.border = '1px solid #ddd';
    conditionDiv.style.borderRadius = '5px';
    conditionDiv.style.backgroundColor = '#f9f9f9';
    
    conditionDiv.innerHTML = `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
            <strong>条件 ${index + 1}</strong>
            <button type="button" class="btn-sm btn-delete" onclick="removeConditionInput(${index})">删除</button>
        </div>
        <div class="form-group">
            <label>条件类型 *</label>
            <input type="text" class="condition-type" placeholder="例如：内容识别、文件类型、访问频率等" value="${condition ? condition.type : ''}" required>
        </div>
        <div class="form-group">
            <label>条件描述 *</label>
            <input type="text" class="condition-value" placeholder="例如：包含身份证号、银行卡号等敏感信息" value="${condition ? condition.value : ''}" required>
        </div>
    `;
    
    container.appendChild(conditionDiv);
    
    // 添加条件到临时存储
    if (condition) {
        tempConditionDetails.push(condition);
    }
}

function removeConditionInput(index) {
    const container = document.getElementById('conditionInputs');
    if (container.children[index]) {
        container.children[index].remove();
        // 重新编号
        Array.from(container.children).forEach((child, i) => {
            child.querySelector('strong').textContent = `条件 ${i + 1}`;
            child.querySelector('.btn-delete').onclick = () => removeConditionInput(i);
        });
    }
}

function saveComposite() {
    const name = document.getElementById('compositeName').value;
    const conditions = document.getElementById('compositeConditions').value;
    const logic = document.getElementById('compositeLogic').value;
    const status = document.getElementById('compositeStatus').value;
    
    if (!name || !conditions || !logic || !status) {
        alert('请填写所有必填项！');
        return;
    }
    
    // 收集条件详情
    const conditionInputs = document.querySelectorAll('.condition-input-group');
    const conditionDetails = [];
    conditionInputs.forEach((input, index) => {
        const type = input.querySelector('.condition-type').value;
        const value = input.querySelector('.condition-value').value;
        if (type && value) {
            conditionDetails.push({ type, value });
        }
    });
    
    // 验证条件数量
    if (conditionDetails.length === 0) {
        alert('请至少添加一个检测条件！');
        return;
    }
    
    const modal = document.getElementById('compositeModal');
    const modalTitle = document.getElementById('compositeModalTitle');
    
    if (modalTitle.textContent === '编辑复合检测规则') {
        // 编辑模式
        const id = document.getElementById('compositeId').value;
        const index = compositeData.findIndex(item => item.id === id);
        if (index > -1) {
            compositeData[index] = {
                id: id,
                name: name,
                conditions: conditionDetails.length,
                logic: logic,
                status: status,
                conditionDetails: conditionDetails
            };
            filteredCompositeData = [...compositeData];
            renderCompositeTable();
            updateCompositeStats();
            closeCompositeModal();
            alert('编辑成功！');
            return;
        }
    }
    
    // 新增模式
    const newComposite = {
        id: 'CP' + String(compositeData.length + 1).padStart(3, '0'),
        name: name,
        conditions: conditionDetails.length,
        logic: logic,
        status: status,
        conditionDetails: conditionDetails
    };
    
    compositeData.unshift(newComposite);
    filteredCompositeData = [...compositeData];
    updateCompositeStats();
    renderCompositeTable();
    closeCompositeModal();
    alert('保存成功！');
}

function viewCompositeDetail(id) {
    const item = compositeData.find(s => s.id === id);
    if (item) {
        let conditionHtml = '';
        if (item.conditionDetails && item.conditionDetails.length > 0) {
            item.conditionDetails.forEach((condition, index) => {
                conditionHtml += `
                    <tr>
                        <td>${index + 1}</td>
                        <td>${condition.type}</td>
                        <td>${condition.value}</td>
                    </tr>
                `;
            });
        } else {
            conditionHtml = '<tr><td colspan="3" style="text-align: center; padding: 20px; color: rgba(0, 0, 0, 0.45);">暂无条件详情</td></tr>';
        }
        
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
                        <td>条件数量</td>
                        <td>${item.conditions}</td>
                    </tr>
                    <tr>
                        <td>逻辑关系</td>
                        <td>${item.logic === 'AND' ? 'AND（且）- 所有条件都满足' : 'OR（或）- 满足任一条件'}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
            <div class="detail-section" style="margin-top: 20px;">
                <h4>详细检测条件</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>序号</th>
                            <th>条件类型</th>
                            <th>条件描述</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${conditionHtml}
                    </tbody>
                </table>
            </div>
        `;
        
        document.getElementById('compositeDetailContent').innerHTML = content;
        document.getElementById('compositeDetailModal').style.display = 'block';
    }
}

function closeCompositeDetailModal() {
    document.getElementById('compositeDetailModal').style.display = 'none';
}

function editComposite(id) {
    showCompositeModal('edit');
    const item = compositeData.find(s => s.id === id);
    if (item) {
        document.getElementById('compositeName').value = item.name;
        document.getElementById('compositeConditions').value = item.conditions;
        document.getElementById('compositeLogic').value = item.logic;
        document.getElementById('compositeStatus').value = item.status;
        document.getElementById('compositeId').value = item.id;
        
        // 添加条件详情
        document.getElementById('conditionInputs').innerHTML = '';
        if (item.conditionDetails && item.conditionDetails.length > 0) {
            item.conditionDetails.forEach(condition => {
                addConditionInput(condition);
            });
        }
    }
}

function deleteComposite(id) {
    if (confirm('确定要删除该复合规则吗？')) {
        const index = compositeData.findIndex(item => item.id === id);
        if (index > -1) {
            compositeData.splice(index, 1);
            filteredCompositeData = [...compositeData];
            updateCompositeStats();
            renderCompositeTable();
            alert('删除成功！');
        }
    }
}

// ==================== 黑白名单策略数据 ====================
const blacklistData = [];
const blacklistNames = ['恶意 IP 黑名单', '危险操作黑名单', '可疑账号黑名单', '恶意域名黑名单', '可信 IP 白名单', '安全操作白名单', '可信账号白名单', '内部域名白名单', '恶意文件黑名单', '可信应用白名单', '高风险 IP 列表', '安全 SQL 白名单', '受限访问账号', '信任域名列表', '禁止应用名单'];
const blacklistTypes = ['黑名单', '白名单'];
const blacklistContentTypes = ['IP 地址', 'SQL 语句', '账号', '域名', '文件 MD5', '应用名称'];
const blacklistStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 176; i++) {
    const id = (i <= 88 ? 'BL' : 'WL') + String(i).padStart(3, '0');
    const name = blacklistNames[Math.floor(Math.random() * blacklistNames.length)] + (i <= 10 ? '' : i);
    const type = blacklistTypes[Math.floor(Math.random() * blacklistTypes.length)];
    const contentType = blacklistContentTypes[Math.floor(Math.random() * blacklistContentTypes.length)];
    const status = blacklistStatuses[Math.floor(Math.random() * blacklistStatuses.length)];
    
    blacklistData.push({ id, name, type, contentType, status });
}

let blacklistCurrentPage = 1;
const blacklistPageSize = 10;
let filteredBlacklistData = [...blacklistData];

function updateBlacklistStats() {
    const blackCount = blacklistData.filter(item => item.type === '黑名单').length;
    const whiteCount = blacklistData.filter(item => item.type === '白名单').length;

    document.getElementById('blacklistTotalCount').textContent = blackCount;
    document.getElementById('whitelistCount').textContent = whiteCount;
}

function renderBlacklistTable() {
    const tbody = document.getElementById('blacklistTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (blacklistCurrentPage - 1) * blacklistPageSize;
    const end = start + blacklistPageSize;
    const pageData = filteredBlacklistData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td><span class="status-badge ${item.type === '黑名单' ? 'status-inactive' : 'status-active'}">${item.type}</span></td>
                <td>${item.contentType}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewBlacklistDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editBlacklist('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteBlacklist('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateBlacklistPagination();
}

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

function goToBlacklistPage(page) {
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize);
    if (page >= 1 && page <= totalPages) {
        blacklistCurrentPage = page;
        renderBlacklistTable();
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

function jumpToBlacklistPage() {
    const jumpInput = document.getElementById('blacklistJumpToPage');
    const totalPages = Math.ceil(filteredBlacklistData.length / blacklistPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    blacklistCurrentPage = page;
    if (jumpInput) jumpInput.value = '';
    renderBlacklistTable();
}

function searchBlacklist() {
    const searchValue = document.getElementById('blacklistSearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredBlacklistData = [...blacklistData];
    } else {
        filteredBlacklistData = blacklistData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.contentType.toLowerCase().includes(searchValue)
        );
    }
    blacklistCurrentPage = 1;
    renderBlacklistTable();
}

function showBlacklistModal(type) {
    const modal = document.getElementById('blacklistModal');
    const title = document.getElementById('blacklistModalTitle');
    const form = document.getElementById('blacklistForm');

    if (type === 'edit') {
        title.textContent = '编辑名单规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('blacklistId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'blacklistId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增名单规则';
        // 移除 ID 字段
        const idField = document.getElementById('blacklistId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('blacklistForm').reset();
    modal.style.display = 'block';
}

function closeBlacklistModal() {
    document.getElementById('blacklistModal').style.display = 'none';
}

function saveBlacklist() {
    const name = document.getElementById('blacklistName').value;
    const type = document.getElementById('blacklistType').value;
    const contentType = document.getElementById('blacklistContentType').value;
    const status = document.getElementById('blacklistStatus').value;

    if (!name || !type || !contentType || !status) {
        alert('请填写所有必填项！');
        return;
    }

    const modal = document.getElementById('blacklistModal');
    const modalTitle = document.getElementById('blacklistModalTitle');

    if (modalTitle.textContent === '编辑名单规则') {
        // 编辑模式
        const id = document.getElementById('blacklistId').value;
        const index = blacklistData.findIndex(item => item.id === id);
        if (index > -1) {
            blacklistData[index] = {
                id: id,
                name: name,
                type: type,
                contentType: contentType,
                status: status
            };
            filteredBlacklistData = [...blacklistData];
            renderBlacklistTable();
            updateBlacklistStats();
            closeBlacklistModal();
            alert('编辑成功！');
            return;
        }
    }

    // 新增模式
    const newBlacklist = {
        id: 'BL' + String(blacklistData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        contentType: contentType,
        status: status
    };

    blacklistData.unshift(newBlacklist);
    filteredBlacklistData = [...blacklistData];
    updateBlacklistStats();
    renderBlacklistTable();
    closeBlacklistModal();
    alert('保存成功！');
}

function viewBlacklistDetail(id) {
    const item = blacklistData.find(s => s.id === id);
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
                        <td>名单类型</td>
                        <td><span class="status-badge ${item.type === '黑名单' ? 'status-inactive' : 'status-active'}">${item.type}</span></td>
                    </tr>
                    <tr>
                        <td>内容类型</td>
                        <td>${item.contentType}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('blacklistDetailContent').innerHTML = content;
        document.getElementById('blacklistDetailModal').style.display = 'block';
    }
}

function closeBlacklistDetailModal() {
    document.getElementById('blacklistDetailModal').style.display = 'none';
}

function editBlacklist(id) {
    showBlacklistModal('edit');
    const item = blacklistData.find(s => s.id === id);
    if (item) {
        document.getElementById('blacklistName').value = item.name;
        document.getElementById('blacklistType').value = item.type;
        document.getElementById('blacklistContentType').value = item.contentType;
        document.getElementById('blacklistStatus').value = item.status;
        document.getElementById('blacklistId').value = item.id;
    }
}

function deleteBlacklist(id) {
    if (confirm('确定要删除该名单规则吗？')) {
        const index = blacklistData.findIndex(item => item.id === id);
        if (index > -1) {
            blacklistData.splice(index, 1);
            filteredBlacklistData = [...blacklistData];
            updateBlacklistStats();
            renderBlacklistTable();
            alert('删除成功！');
        }
    }
}

// ==================== 变量策略数据 ====================
const variableData = [];
const variableNames = ['Oracle 绑定变量', 'MySQL 预处理变量', 'PostgreSQL 参数', 'SQL Server 参数', 'Oracle 会话变量', 'MySQL 用户变量', 'PostgreSQL 临时变量', 'SQL Server 局部变量', 'Oracle 全局变量', 'MySQL 系统变量', 'Oracle 游标变量', 'MySQL 存储过程变量', 'PostgreSQL 记录变量', 'SQL Server 表变量', 'Oracle 集合变量'];
const variableTypes = ['绑定变量', '预处理变量', '参数变量', '会话变量', '用户变量', '临时变量', '局部变量', '全局变量', '系统变量', '游标变量', '记录变量', '表变量', '集合变量'];
const variableDbTypes = ['Oracle', 'MySQL', 'PostgreSQL', 'SQL Server'];
const variableStatuses = ['已启用', '已停用'];

for (let i = 1; i <= 169; i++) {
    const id = 'VAR' + String(i).padStart(3, '0');
    const name = variableNames[Math.floor(Math.random() * variableNames.length)] + (i <= 10 ? '' : i);
    const type = variableTypes[Math.floor(Math.random() * variableTypes.length)];
    const dbType = variableDbTypes[Math.floor(Math.random() * variableDbTypes.length)];
    const status = variableStatuses[Math.floor(Math.random() * variableStatuses.length)];
    
    variableData.push({ id, name, type, dbType, status });
}

let variableCurrentPage = 1;
const variablePageSize = 10;
let filteredVariableData = [...variableData];

function updateVariableStats() {
    const totalCount = variableData.length;
    const dbTypes = [...new Set(variableData.map(item => item.dbType))].length;

    document.getElementById('variableTotalCount').textContent = totalCount;
    document.getElementById('variableDbCount').textContent = dbTypes;
}

function renderVariableTable() {
    const tbody = document.getElementById('variableTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (variableCurrentPage - 1) * variablePageSize;
    const end = start + variablePageSize;
    const pageData = filteredVariableData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>`;
        return;
    }

    pageData.forEach(item => {
        const row = `
            <tr>
                <td>${item.id}</td>
                <td>${item.name}</td>
                <td>${item.type}</td>
                <td>${item.dbType}</td>
                <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewVariableDetail('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editVariable('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteVariable('${item.id}')">删除</button>
                </td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    updateVariablePagination();
}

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

function goToVariablePage(page) {
    const totalPages = Math.ceil(filteredVariableData.length / variablePageSize);
    if (page >= 1 && page <= totalPages) {
        variableCurrentPage = page;
        renderVariableTable();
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

function searchVariable() {
    const searchValue = document.getElementById('variableSearchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredVariableData = [...variableData];
    } else {
        filteredVariableData = variableData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.dbType.toLowerCase().includes(searchValue)
        );
    }
    variableCurrentPage = 1;
    renderVariableTable();
}

function showVariableModal(type) {
    const modal = document.getElementById('variableModal');
    const title = document.getElementById('variableModalTitle');
    const form = document.getElementById('variableForm');

    if (type === 'edit') {
        title.textContent = '编辑变量规则';
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('variableId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'variableId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '新增变量规则';
        // 移除 ID 字段
        const idField = document.getElementById('variableId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('variableForm').reset();
    modal.style.display = 'block';
}

function closeVariableModal() {
    document.getElementById('variableModal').style.display = 'none';
}

function saveVariable() {
    const name = document.getElementById('variableName').value;
    const type = document.getElementById('variableType').value;
    const dbType = document.getElementById('variableDbType').value;
    const status = document.getElementById('variableStatus').value;

    if (!name || !type || !dbType || !status) {
        alert('请填写所有必填项！');
        return;
    }

    const modal = document.getElementById('variableModal');
    const modalTitle = document.getElementById('variableModalTitle');

    if (modalTitle.textContent === '编辑变量规则') {
        // 编辑模式
        const id = document.getElementById('variableId').value;
        const index = variableData.findIndex(item => item.id === id);
        if (index > -1) {
            variableData[index] = {
                id: id,
                name: name,
                type: type,
                dbType: dbType,
                status: status
            };
            filteredVariableData = [...variableData];
            renderVariableTable();
            updateVariableStats();
            closeVariableModal();
            alert('编辑成功！');
            return;
        }
    }

    // 新增模式
    const newVariable = {
        id: 'VAR' + String(variableData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        dbType: dbType,
        status: status
    };

    variableData.unshift(newVariable);
    filteredVariableData = [...variableData];
    updateVariableStats();
    renderVariableTable();
    closeVariableModal();
    alert('保存成功！');
}

function viewVariableDetail(id) {
    const item = variableData.find(s => s.id === id);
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
                        <td>变量名称</td>
                        <td>${item.name}</td>
                    </tr>
                    <tr>
                        <td>变量类型</td>
                        <td>${item.type}</td>
                    </tr>
                    <tr>
                        <td>数据库类型</td>
                        <td>${item.dbType}</td>
                    </tr>
                    <tr>
                        <td>状态</td>
                        <td><span class="status-badge ${item.status === '已启用' ? 'status-active' : 'status-inactive'}">${item.status}</span></td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('variableDetailContent').innerHTML = content;
        document.getElementById('variableDetailModal').style.display = 'block';
    }
}

function closeVariableDetailModal() {
    document.getElementById('variableDetailModal').style.display = 'none';
}

function editVariable(id) {
    showVariableModal('edit');
    const item = variableData.find(s => s.id === id);
    if (item) {
        document.getElementById('variableName').value = item.name;
        document.getElementById('variableType').value = item.type;
        document.getElementById('variableDbType').value = item.dbType;
        document.getElementById('variableStatus').value = item.status;
        document.getElementById('variableId').value = item.id;
    }
}

function deleteVariable(id) {
    if (confirm('确定要删除该变量规则吗？')) {
        const index = variableData.findIndex(item => item.id === id);
        if (index > -1) {
            variableData.splice(index, 1);
            filteredVariableData = [...variableData];
            updateVariableStats();
            renderVariableTable();
            alert('删除成功！');
        }
    }
}

// 初始化表格
document.addEventListener('DOMContentLoaded', function() {
    renderStrategyTable();
    updateStrategyStats();
    
    // 初始化其他标签页
    renderIdentityTable();
    updateIdentityStats();
    
    renderFiletypeTable();
    updateFiletypeStats();
    
    renderExceptionTable();
    updateExceptionStats();
    
    renderCompositeTable();
    updateCompositeStats();
    
    renderBlacklistTable();
    updateBlacklistStats();
    
    renderVariableTable();
    updateVariableStats();
});

window.onclick = function(event) {
    const strategyModal = document.getElementById('strategyModal');
    const strategyDetailModal = document.getElementById('strategyDetailModal');
    const identityModal = document.getElementById('identityModal');
    const identityDetailModal = document.getElementById('identityDetailModal');
    const filetypeModal = document.getElementById('filetypeModal');
    const filetypeDetailModal = document.getElementById('filetypeDetailModal');
    const exceptionModal = document.getElementById('exceptionModal');
    const exceptionDetailModal = document.getElementById('exceptionDetailModal');
    const compositeModal = document.getElementById('compositeModal');
    const compositeDetailModal = document.getElementById('compositeDetailModal');
    const blacklistModal = document.getElementById('blacklistModal');
    const blacklistDetailModal = document.getElementById('blacklistDetailModal');
    const variableModal = document.getElementById('variableModal');
    const variableDetailModal = document.getElementById('variableDetailModal');
    
    if (event.target === strategyModal) {
        closeStrategyModal();
    }
    if (event.target === strategyDetailModal) {
        closeStrategyDetailModal();
    }
    if (event.target === identityModal) {
        closeIdentityModal();
    }
    if (event.target === identityDetailModal) {
        closeIdentityDetailModal();
    }
    if (event.target === filetypeModal) {
        closeFiletypeModal();
    }
    if (event.target === filetypeDetailModal) {
        closeFiletypeDetailModal();
    }
    if (event.target === exceptionModal) {
        closeExceptionModal();
    }
    if (event.target === exceptionDetailModal) {
        closeExceptionDetailModal();
    }
    if (event.target === compositeModal) {
        closeCompositeModal();
    }
    if (event.target === compositeDetailModal) {
        closeCompositeDetailModal();
    }
    if (event.target === blacklistModal) {
        closeBlacklistModal();
    }
    if (event.target === blacklistDetailModal) {
        closeBlacklistDetailModal();
    }
    if (event.target === variableModal) {
        closeVariableModal();
    }
    if (event.target === variableDetailModal) {
        closeVariableDetailModal();
    }
}
