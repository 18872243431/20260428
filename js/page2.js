// 巡检任务数据
const patrolData = [];
const patrolTypes = ['重点巡检', '常规巡检', '专项巡检'];
const patrolTargets = ['某工业集团', '某通信公司', '某科技有限公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const patrolStatuses = ['待执行', '进行中', '已完成'];
const executors = ['张三', '李四', '王五', '赵六', '孙七', '周八', '吴九', '郑十', '钱十一', '陈十二'];
const patrolNames = ['第一季度重点巡检', '数据安全常规巡检', '敏感文件专项巡检', '数据库安全巡检', '网络传输安全巡检', '访问控制巡检', '系统配置巡检', '日志审计巡检', '应用程序巡检', '网络安全巡检', '终端设备巡检', '云平台巡检'];

for (let i = 1; i <= 168; i++) {
    const id = 'PAT' + String(i).padStart(3, '0');
    const name = patrolNames[Math.floor(Math.random() * patrolNames.length)] + (i <= 50 ? '' : i);
    const type = patrolTypes[Math.floor(Math.random() * patrolTypes.length)];
    const target = patrolTargets[Math.floor(Math.random() * patrolTargets.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 9) + 9).padStart(2, '0');
    const minute = ['00', '15', '30', '45'][Math.floor(Math.random() * 4)];
    const time = `2024-03-${day} ${hour}:${minute}`;
    const status = patrolStatuses[Math.floor(Math.random() * patrolStatuses.length)];
    const executor = executors[Math.floor(Math.random() * executors.length)];
    
    patrolData.push({ id, name, type, target, time, status, executor });
}
window.patrolData = patrolData;

let patrolCurrentPage = 1;
const patrolPageSize = 10;
let filteredPatrolData = [...window.patrolData];

// 更新统计数据
function updatePatrolStats() {
    // 巡检任务总数
    const totalCount = patrolData.length;

    // 进行中
    const inProgress = patrolData.filter(item => item.status === '进行中').length;

    // 已完成
    const completed = patrolData.filter(item => item.status === '已完成').length;

    // 待执行
    const pending = patrolData.filter(item => item.status === '待执行').length;

    // 更新统计卡片显示
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = inProgress;
        statCards[2].querySelector('.stat-value').textContent = completed;
        statCards[3].querySelector('.stat-value').textContent = pending;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderPatrolTable();
    updatePatrolStats();
});

function renderPatrolTable() {
    const tbody = document.getElementById('patrolTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (patrolCurrentPage - 1) * patrolPageSize;
    const end = start + patrolPageSize;
    const pageData = filteredPatrolData.slice(start, end);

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
                case '待执行': statusClass = 'status-inactive'; break;
                case '进行中': statusClass = 'status-pending'; break;
                case '已完成': statusClass = 'status-active'; break;
                default: statusClass = 'status-inactive';
            }

            const row = `
                <tr>
                    <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                    <td>${item.id}</td>
                    <td>${item.name}</td>
                    <td>${item.type}</td>
                    <td>${item.target}</td>
                    <td>${item.time}</td>
                    <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                    <td>${item.executor}</td>
                    <td>
                        <button class="btn-sm btn-view" onclick="viewPatrol('${item.id}')">查看</button>
                        <button class="btn-sm btn-edit" onclick="editPatrol('${item.id}')">编辑</button>
                        <button class="btn-sm btn-delete" onclick="deletePatrol('${item.id}')">删除</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    updatePatrolPagination();
}

function updatePatrolPagination() {
    const totalPages = Math.ceil(filteredPatrolData.length / patrolPageSize) || 1;
    const pageNumbersContainer = document.getElementById('patrolPageNumbers');
    const totalPagesDisplay = document.getElementById('patrolTotalPagesDisplay');
    const prevBtn = document.getElementById('prevPatrolBtn');
    const nextBtn = document.getElementById('nextPatrolBtn');
    const pageRange = document.getElementById('patrolPageRange');

    // 更新总条数显示
    totalPagesDisplay.textContent = filteredPatrolData.length;

    // 更新当前范围显示
    const startItem = (patrolCurrentPage - 1) * patrolPageSize + 1;
    const endItem = Math.min(patrolCurrentPage * patrolPageSize, filteredPatrolData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = patrolCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = patrolCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, patrolCurrentPage - 2);
    let endPage = Math.min(totalPages, patrolCurrentPage + 2);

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
            firstBtn.onclick = () => goToPatrolPage(1);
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
            pageBtn.className = `page-number ${i === patrolCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToPatrolPage(i);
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

function searchPatrol() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchValue === '') {
        // 如果搜索框为空，显示所有数据
        filteredPatrolData = [...window.patrolData];
    } else {
        // 根据多个字段进行搜索
        filteredPatrolData = window.patrolData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.target.toLowerCase().includes(searchValue) ||
            item.executor.toLowerCase().includes(searchValue)
        );
    }

    patrolCurrentPage = 1;
    renderPatrolTable();
}

function filterPatrol() {
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    // 先根据搜索过滤
    let tempData = searchValue === ''
        ? [...window.patrolData]
        : window.patrolData.filter(item =>
            item.name.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue) ||
            item.target.toLowerCase().includes(searchValue) ||
            item.executor.toLowerCase().includes(searchValue)
        );

    // 再根据状态过滤
    if (statusFilter) {
        filteredPatrolData = tempData.filter(item => item.status === statusFilter);
    } else {
        filteredPatrolData = tempData;
    }

    patrolCurrentPage = 1;
    renderPatrolTable();
}

function changePatrolPage(direction) {
    const totalPages = Math.ceil(filteredPatrolData.length / patrolPageSize);
    if (direction === 'prev' && patrolCurrentPage > 1) {
        patrolCurrentPage--;
    } else if (direction === 'next' && patrolCurrentPage < totalPages) {
        patrolCurrentPage++;
    }
    updatePatrolPageButtons();
    renderPatrolTable();
}

function goToPatrolPage(page) {
    const totalPages = Math.ceil(filteredPatrolData.length / patrolPageSize);
    if (page >= 1 && page <= totalPages) {
        patrolCurrentPage = page;
        updatePatrolPagination();
        renderPatrolTable();
    }
}

// 跳转输入框功能
function jumpToPatrolPage() {
    const jumpInput = document.getElementById('patrolJumpToPage');
    const totalPages = Math.ceil(filteredPatrolData.length / patrolPageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToPatrolPage(page);
    jumpInput.value = '';
}

function updatePatrolPageButtons() {
    // 这个函数现在已经被整合到updatePatrolPagination中
}

function showPatrolModal(type) {
    const modal = document.getElementById('patrolModal');
    const title = document.getElementById('patrolModalTitle');
    const form = document.getElementById('patrolForm');

    title.textContent = type === 'add' ? '新增巡检任务' : '编辑巡检任务';

    if (type === 'edit') {
        // 添加隐藏的 ID 字段
        let idField = document.getElementById('patrolId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'patrolId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        // 新增模式时移除 ID 字段
        const idField = document.getElementById('patrolId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('patrolForm').reset();
    modal.style.display = 'block';
}

function closePatrolModal() {
    document.getElementById('patrolModal').style.display = 'none';
}

function savePatrol() {
    const name = document.getElementById('patrolName').value;
    const type = document.getElementById('patrolType').value;
    const target = document.getElementById('patrolTarget').value;
    const time = document.getElementById('patrolTime').value;
    const executor = document.getElementById('patrolExecutor').value;

    if (!name || !type || !target || !time || !executor) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const modal = document.getElementById('patrolModal');
    const modalTitle = document.getElementById('patrolModalTitle');

    if (modalTitle.textContent === '编辑巡检任务') {
        // 编辑模式
        const id = document.getElementById('patrolId').value;
        const index = patrolData.findIndex(item => item.id === id);
        if (index > -1) {
            patrolData[index] = {
                id: id,
                name: name,
                type: type,
                target: target,
                time: time.replace('T', ' '),
                status: patrolData[index].status, // 保持原状态
                executor: executor
            };
            filteredPatrolData = [...patrolData];
            renderPatrolTable();
            closePatrolModal();
            NotificationSystem.success('编辑成功', '巡检任务已成功编辑！');
            return;
        }
    }

    // 新增模式
    const newPatrol = {
        id: 'PAT' + String(patrolData.length + 1).padStart(3, '0'),
        name: name,
        type: type,
        target: target,
        time: time.replace('T', ' '),
        status: '待执行',
        executor: executor
    };

    patrolData.unshift(newPatrol);
    filteredPatrolData = [...patrolData];
    updatePatrolStats();
    renderPatrolTable();
    closePatrolModal();
    NotificationSystem.success('保存成功', '巡检任务已成功创建！');
}

function viewPatrol(id) {
    const patrol = patrolData.find(item => item.id === id);
    if (patrol) {
        const content = `
            <div class="detail-section">
                <h4>基本信息</h4>
                <table class="detail-table">
                    <tr>
                        <td>任务编号</td>
                        <td>${patrol.id}</td>
                    </tr>
                    <tr>
                        <td>任务名称</td>
                        <td>${patrol.name}</td>
                    </tr>
                    <tr>
                        <td>巡检类型</td>
                        <td>${patrol.type}</td>
                    </tr>
                    <tr>
                        <td>目标对象</td>
                        <td>${patrol.target}</td>
                    </tr>
                    <tr>
                        <td>执行时间</td>
                        <td>${patrol.time}</td>
                    </tr>
                    <tr>
                        <td>当前状态</td>
                        <td><span class="status-badge ${patrol.status === '已完成' ? 'status-active' : (patrol.status === '进行中' ? 'status-pending' : 'status-inactive')}">${patrol.status}</span></td>
                    </tr>
                    <tr>
                        <td>执行人</td>
                        <td>${patrol.executor}</td>
                    </tr>
                </table>
            </div>
        `;
        document.getElementById('patrolDetailContent').innerHTML = content;
        document.getElementById('patrolDetailModal').style.display = 'block';
    }
}

function closePatrolDetailModal() {
    document.getElementById('patrolDetailModal').style.display = 'none';
}

function editPatrol(id) {
    // 先显示模态框并设置为编辑模式
    showPatrolModal('edit');

    // 填充表单数据
    const patrol = patrolData.find(item => item.id === id);
    if (patrol) {
        document.getElementById('patrolName').value = patrol.name;
        document.getElementById('patrolType').value = patrol.type;
        document.getElementById('patrolTarget').value = patrol.target;
        document.getElementById('patrolTime').value = patrol.time.replace(' ', 'T');
        document.getElementById('patrolExecutor').value = patrol.executor;
        document.getElementById('patrolId').value = patrol.id;
    }
}

function deletePatrol(id) {
    if (confirm('确定要删除该巡检任务吗？')) {
        const index = patrolData.findIndex(item => item.id === id);
        if (index > -1) {
            patrolData.splice(index, 1);
            filteredPatrolData = [...patrolData];
            updatePatrolStats();
            renderPatrolTable();
            NotificationSystem.success('删除成功', '巡检任务已成功删除！');
            alert('删除成功！');
        }
    }
}

function exportPatrol() {
    const data = getSelectedRows(window.patrolData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.name, item.type, item.target, item.time, item.status, item.executor]),
        ['任务编号', '任务名称', '巡检类型', '目标对象', '执行时间', '状态', '执行人'],
        [{wch:14},{wch:20},{wch:12},{wch:15},{wch:18},{wch:10},{wch:10}],
        '巡检报告', '巡检报告'
    );
}

function toggleSelectAllPatrol() {
    const selectAll = document.getElementById('selectAllPatrol');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const patrolModal = document.getElementById('patrolModal');
    const patrolDetailModal = document.getElementById('patrolDetailModal');
    if (event.target === patrolModal) {
        closePatrolModal();
    }
    if (event.target === patrolDetailModal) {
        closePatrolDetailModal();
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    renderPatrolTable();
    updatePatrolStats();
});
