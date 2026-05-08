// 追溯溯源数据
const traceData = [];
const traceNames = ['客户信息泄露事件', '文档外传事件', '网络传输异常', '存储设备数据泄露', 'API 接口数据泄露', '日志文件泄露', '配置文件泄露', '备份数据泄露', '缓存数据泄露', '临时文件泄露', '数据库异常访问', '邮件数据泄露', '移动设备数据泄露'];
const traceEnterprises = ['某科技有限公司', '某工业集团', '某通信公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const traceTypes = ['数据库泄露', '文件泄露', '网络传输泄露', '存储泄露', '邮件泄露', '设备泄露', '应用泄露', '云端泄露'];
const traceLevels = ['高危', '中危', '低危'];
const traceStatuses = ['已溯源', '溯源中', '待溯源', '已关闭'];

for (let i = 1; i <= 185; i++) {
    const id = 'TRC' + String(i).padStart(3, '0');
    const name = traceNames[Math.floor(Math.random() * traceNames.length)] + (i <= 30 ? '' : i);
    const enterprise = traceEnterprises[Math.floor(Math.random() * traceEnterprises.length)];
    const type = traceTypes[Math.floor(Math.random() * traceTypes.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const time = `2024-03-${day} ${hour}:${minute}`;
    const level = traceLevels[Math.floor(Math.random() * traceLevels.length)];
    const status = traceStatuses[Math.floor(Math.random() * traceStatuses.length)];
    
    traceData.push({ id, name, enterprise, type, time, level, status });
}
window.traceData = traceData;

let traceCurrentPage = 1;
const tracePageSize = 10;
let filteredTraceData = [...traceData];

// 更新统计数据
function updateTraceStats() {
    // 泄露事件总数
    const totalCount = traceData.length;

    // 已溯源
    const traced = traceData.filter(item => item.status === '已溯源').length;

    // 溯源中
    const tracing = traceData.filter(item => item.status === '溯源中').length;

    // 待溯源
    const pending = traceData.filter(item => item.status === '待溯源').length;

    // 溯源率（已溯源 / (已溯源 + 溯源中 + 待溯源)）
    const totalActive = traced + tracing + pending;
    const traceRate = totalActive > 0 ? Math.round((traced / totalActive) * 100) : 0;

    // 更新统计卡片显示
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = traced;
        statCards[2].querySelector('.stat-value').textContent = tracing;
        statCards[3].querySelector('.stat-value').textContent = traceRate + '%';
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderTraceTable();
    updateTraceStats();
});

function renderTraceTable() {
    const tbody = document.getElementById('traceTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (traceCurrentPage - 1) * tracePageSize;
    const end = start + tracePageSize;
    const pageData = filteredTraceData.slice(start, end);

    if (pageData.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="9" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">
                    暂无数据
                </td>
            </tr>
        `;
    } else {
        pageData.forEach(item => {
            let statusClass = '';
            switch(item.status) {
                case '待溯源': statusClass = 'status-inactive'; break;
                case '溯源中': statusClass = 'status-pending'; break;
                case '已溯源': statusClass = 'status-active'; break;
                case '已关闭': statusClass = 'status-inactive'; break;
                default: statusClass = 'status-inactive';
            }

            let levelClass = '';
            switch(item.level) {
                case '高危': levelClass = 'level-high'; break;
                case '中危': levelClass = 'level-medium'; break;
                case '低危': levelClass = 'level-low'; break;
            }

            const row = `
                <tr>
                    <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.enterprise}</td>
                    <td>${item.type}</td>
                    <td>${item.time}</td>
                    <td><span class="level-badge ${levelClass}">${item.level}</span></td>
                    <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                    <td>
                        <button class="btn-sm btn-view" onclick="viewTraceDetail('${item.id}')">详情</button>
                        <button class="btn-sm btn-edit" onclick="editTrace('${item.id}')">编辑</button>
                        <button class="btn-sm btn-delete" onclick="deleteTrace('${item.id}')">删除</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    updateTracePagination();
}

function updateTracePagination() {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize) || 1;
    const pageNumbersContainer = document.getElementById('tracePageNumbers');
    const totalPagesDisplay = document.getElementById('traceTotalPagesDisplay');
    const prevBtn = document.getElementById('prevTraceBtn');
    const nextBtn = document.getElementById('nextTraceBtn');
    const pageRange = document.getElementById('tracePageRange');

    // 更新总条数显示
    totalPagesDisplay.textContent = filteredTraceData.length;

    // 更新当前范围显示
    const startItem = (traceCurrentPage - 1) * tracePageSize + 1;
    const endItem = Math.min(traceCurrentPage * tracePageSize, filteredTraceData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = traceCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = traceCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, traceCurrentPage - 2);
    let endPage = Math.min(totalPages, traceCurrentPage + 2);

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
            firstBtn.onclick = () => goToTracePage(1);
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
            pageBtn.className = `page-number ${i === traceCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToTracePage(i);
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

function searchTrace() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchValue === '') {
        // 如果搜索框为空，显示所有数据
        filteredTraceData = [...traceData];
    } else {
        // 根据多个字段进行搜索
        filteredTraceData = traceData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue)
        );
    }

    traceCurrentPage = 1;
    renderTraceTable();
}

function filterTrace() {
    const statusFilter = document.getElementById('statusFilter').value;
    const levelFilter = document.getElementById('levelFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    // 先根据搜索过滤
    let tempData = searchValue === ''
        ? [...traceData]
        : traceData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.enterprise.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue)
        );

    // 再根据状态和等级过滤
    filteredTraceData = tempData.filter(item => {
        if (statusFilter && item.status !== statusFilter) return false;
        if (levelFilter && item.level !== levelFilter) return false;
        return true;
    });

    traceCurrentPage = 1;
    renderTraceTable();
}

function goToTracePage(page) {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    if (page >= 1 && page <= totalPages) {
        traceCurrentPage = page;
        updateTracePagination();
        renderTraceTable();
    }
}

// 跳转输入框功能
function jumpToTracePage() {
    const jumpInput = document.getElementById('traceJumpToPage');
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToTracePage(page);
    jumpInput.value = '';
}

function changeTracePage(direction) {
    const totalPages = Math.ceil(filteredTraceData.length / tracePageSize);
    if (direction === 'prev' && traceCurrentPage > 1) {
        traceCurrentPage--;
    } else if (direction === 'next' && traceCurrentPage < totalPages) {
        traceCurrentPage++;
    }
    updateTracePagination();
    renderTraceTable();
}

function updateTracePageButtons() {
    const pageButtons = document.querySelectorAll('.page-number');
    pageButtons.forEach((btn, index) => {
        if (index + 1 === traceCurrentPage) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });
}

function showTraceModal(type) {
    const modal = document.getElementById('traceModal');
    const title = document.getElementById('traceModalTitle');
    const form = document.getElementById('traceForm');

    title.textContent = type === 'add' ? '新增溯源任务' : '编辑溯源任务';

    if (type === 'edit') {
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('traceId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'traceId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        // 新增模式时移除 ID 字段
        const idField = document.getElementById('traceId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('traceForm').reset();
    modal.style.display = 'block';
}

function closeTraceModal() {
    document.getElementById('traceModal').style.display = 'none';
}

function saveTrace() {
    const name = document.getElementById('traceName').value;
    const enterprise = document.getElementById('traceEnterprise').value;
    const type = document.getElementById('traceType').value;
    const level = document.getElementById('traceLevel').value;
    const time = document.getElementById('traceTime').value;
    const status = document.getElementById('traceStatus').value;

    if (!name || !enterprise || !type || !level || !time) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const modal = document.getElementById('traceModal');
    const modalTitle = document.getElementById('traceModalTitle');

    if (modalTitle.textContent === '编辑溯源任务') {
        // 编辑模式
        const id = document.getElementById('traceId').value;
        const index = traceData.findIndex(item => item.id === id);
        if (index > -1) {
            traceData[index] = {
                id: id,
                name: name,
                enterprise: enterprise,
                type: type,
                time: time.replace('T', ' '),
                level: level,
                status: status
            };
            filteredTraceData = [...traceData];
            renderTraceTable();
            closeTraceModal();
            NotificationSystem.success('编辑成功', '溯源记录已成功编辑！');
            return;
        }
    }

    // 新增模式
    const newTrace = {
        id: 'TRC' + String(traceData.length + 1).padStart(3, '0'),
        name: name,
        enterprise: enterprise,
        type: type,
        time: time.replace('T', ' '),
        level: level,
        status: status
    };

    traceData.unshift(newTrace);
    filteredTraceData = [...traceData];
    updateTraceStats();
    renderTraceTable();
    closeTraceModal();
    NotificationSystem.success('保存成功', '溯源记录已成功创建！');
}

function viewTraceDetail(id) {
    const trace = traceData.find(item => item.id === id);
    if (trace) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <p><strong>事件编号：</strong>${trace.id}</p>
                <p><strong>事件名称：</strong>${trace.name}</p>
                <p><strong>涉及企业：</strong>${trace.enterprise}</p>
                <p><strong>泄露类型：</strong>${trace.type}</p>
                <p><strong>发现时间：</strong>${trace.time}</p>
                <p><strong>风险等级：</strong>${trace.level}</p>
                <p><strong>状态：</strong>${trace.status}</p>
            </div>
            <div class="detail-section">
                <h4>溯源信息</h4>
                <p><strong>网络接入信息：</strong>192.168.1.100 / 10.0.0.50</p>
                <p><strong>主体备案信息：</strong>某科技有限公司 / 京ICP备12345678号</p>
                <p><strong>涉及IP地址：</strong>3个</p>
                <p><strong>涉及文件：</strong>12个</p>
                <p><strong>涉及数据量：</strong>约2.5GB</p>
            </div>
        `;
        document.getElementById('traceDetailContent').innerHTML = content;
        document.getElementById('traceDetailModal').style.display = 'block';
    }
}

function closeTraceDetailModal() {
    document.getElementById('traceDetailModal').style.display = 'none';
}

function editTrace(id) {
    // 先显示模态框并设置为编辑模式
    showTraceModal('edit');

    // 填充表单数据
    const trace = traceData.find(item => item.id === id);
    if (trace) {
        document.getElementById('traceName').value = trace.name;
        document.getElementById('traceEnterprise').value = trace.enterprise;
        document.getElementById('traceType').value = trace.type;
        document.getElementById('traceTime').value = trace.time.replace(' ', 'T');
        document.getElementById('traceLevel').value = trace.level;
        document.getElementById('traceStatus').value = trace.status;
        document.getElementById('traceId').value = trace.id;
    }
}

function deleteTrace(id) {
    if (confirm('确定要删除该溯源记录吗？')) {
        const index = traceData.findIndex(item => item.id === id);
        if (index > -1) {
            traceData.splice(index, 1);
            filteredTraceData = [...traceData];
            updateTraceStats();
            renderTraceTable();
            NotificationSystem.success('删除成功', '溯源记录已成功删除！');
            alert('删除成功！');
        }
    }
}

function exportTrace() {
    const data = getSelectedRows(window.traceData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.enterprise, item.type, item.time, item.level, item.status]),
        ['记录ID', '事件名称', '涉及企业', '泄露类型', '发生时间', '风险级别', '处理状态'],
        [{wch:12},{wch:20},{wch:15},{wch:15},{wch:18},{wch:10},{wch:12}],
        '追踪溯源', '追踪溯源报告'
    );
}

function toggleSelectAllTrace() {
    const selectAll = document.getElementById('selectAllTrace');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    if (event.target === document.getElementById('traceModal')) {
        closeTraceModal();
    }
    if (event.target === document.getElementById('traceDetailModal')) {
        closeTraceDetailModal();
    }
}