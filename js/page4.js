// 风险通报数据
const noticeData = [];
const noticeEnterprises = ['某科技有限公司', '某工业集团', '某通信公司', '某制造企业', '某互联网公司', '某金融企业', '某科技公司', '某数据中心', '某网络公司', '某软件企业'];
const noticeTypes = ['数据泄露', '权限异常', '访问异常', '配置缺陷', '网络攻击', '恶意软件', '违规操作', '系统漏洞'];
const noticeLevels = ['高危', '中危', '低危'];
const noticeStatuses = ['已发送', '整改中', '已完成', '待审批'];

for (let i = 1; i <= 156; i++) {
    const id = 'NOT' + String(i).padStart(3, '0');
    const enterprise = noticeEnterprises[Math.floor(Math.random() * noticeEnterprises.length)];
    const type = noticeTypes[Math.floor(Math.random() * noticeTypes.length)];
    const level = noticeLevels[Math.floor(Math.random() * noticeLevels.length)];
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const time = `2024-03-${day}`;
    const status = noticeStatuses[Math.floor(Math.random() * noticeStatuses.length)];
    const deadlineDay = parseInt(day) + 7;
    const deadline = `2024-03-${String(deadlineDay > 31 ? deadlineDay - 31 : deadlineDay).padStart(2, '0')}`;
    
    noticeData.push({ id, enterprise, type, level, time, status, deadline });
}
window.noticeData = noticeData;

let noticeCurrentPage = 1;
const noticePageSize = 10;
let filteredNoticeData = [...noticeData];

// 更新统计数据
function updateNoticeStats() {
    // 通报总数
    const totalCount = noticeData.length;

    // 待审批
    const pending = noticeData.filter(item => item.status === '待审批').length;

    // 已发送
    const sent = noticeData.filter(item => item.status === '已发送').length;

    // 高危
    const highRisk = noticeData.filter(item => item.level === '高危').length;

    // 更新统计卡片显示
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = pending;
        statCards[2].querySelector('.stat-value').textContent = sent;
        statCards[3].querySelector('.stat-value').textContent = highRisk;
    }
}

document.addEventListener('DOMContentLoaded', function() {
    renderNoticeTable();
    updateNoticeStats();
});

function renderNoticeTable() {
    const tbody = document.getElementById('noticeTableBody');
    if (!tbody) return;

    tbody.innerHTML = '';

    const start = (noticeCurrentPage - 1) * noticePageSize;
    const end = start + noticePageSize;
    const pageData = filteredNoticeData.slice(start, end);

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
                case '待审批': statusClass = 'status-inactive'; break;
                case '已发送': statusClass = 'status-pending'; break;
                case '整改中': statusClass = 'status-pending'; break;
                case '已完成': statusClass = 'status-active'; break;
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
                    <td>${item.enterprise}</td>
                    <td>${item.type}</td>
                    <td><span class="level-badge ${levelClass}">${item.level}</span></td>
                    <td>${item.time}</td>
                    <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                    <td>${item.deadline}</td>
                    <td>
                        <button class="btn-sm btn-view" onclick="viewNoticeDetail('${item.id}')">详情</button>
                        <button class="btn-sm btn-edit" onclick="editNotice('${item.id}')">编辑</button>
                        <button class="btn-sm btn-delete" onclick="deleteNotice('${item.id}')">删除</button>
                    </td>
                </tr>
            `;
            tbody.innerHTML += row;
        });
    }

    updateNoticePagination();
}

function updateNoticePagination() {
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize) || 1;
    const pageNumbersContainer = document.getElementById('noticePageNumbers');
    const totalPagesDisplay = document.getElementById('noticeTotalPagesDisplay');
    const prevBtn = document.getElementById('prevNoticeBtn');
    const nextBtn = document.getElementById('nextNoticeBtn');
    const pageRange = document.getElementById('noticePageRange');

    // 更新总条数显示
    totalPagesDisplay.textContent = filteredNoticeData.length;

    // 更新当前范围显示
    const startItem = (noticeCurrentPage - 1) * noticePageSize + 1;
    const endItem = Math.min(noticeCurrentPage * noticePageSize, filteredNoticeData.length);
    if (pageRange) {
        pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    }

    // 更新上一页/下一页按钮状态
    if (prevBtn) prevBtn.disabled = noticeCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = noticeCurrentPage === totalPages;

    // 计算要显示的页码
    let startPage = Math.max(1, noticeCurrentPage - 2);
    let endPage = Math.min(totalPages, noticeCurrentPage + 2);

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
            firstBtn.onclick = () => goToNoticePage(1);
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
            pageBtn.className = `page-number ${i === noticeCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToNoticePage(i);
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

function searchNotice() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    if (searchValue === '') {
        filteredNoticeData = [...noticeData];
    } else {
        filteredNoticeData = noticeData.filter(item =>
            item.enterprise.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue)
        );
    }

    noticeCurrentPage = 1;
    renderNoticeTable();
}

function filterNotice() {
    const statusFilter = document.getElementById('statusFilter').value;
    const levelFilter = document.getElementById('levelFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();

    // 先根据搜索过滤
    let tempData = searchValue === ''
        ? [...noticeData]
        : noticeData.filter(item =>
            item.enterprise.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.type.toLowerCase().includes(searchValue)
        );

    // 再根据状态和等级过滤
    filteredNoticeData = tempData.filter(item => {
        if (statusFilter && item.status !== statusFilter) return false;
        if (levelFilter && item.level !== levelFilter) return false;
        return true;
    });

    noticeCurrentPage = 1;
    renderNoticeTable();
}

function changeNoticePage(direction) {
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    if (direction === 'prev' && noticeCurrentPage > 1) {
        noticeCurrentPage--;
    } else if (direction === 'next' && noticeCurrentPage < totalPages) {
        noticeCurrentPage++;
    }
    updateNoticePagination();
    renderNoticeTable();
}

function goToNoticePage(page) {
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    if (page >= 1 && page <= totalPages) {
        noticeCurrentPage = page;
        updateNoticePagination();
        renderNoticeTable();
    }
}

// 跳转输入框功能
function jumpToNoticePage() {
    const jumpInput = document.getElementById('noticeJumpToPage');
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    let page = parseInt(jumpInput.value);

    if (isNaN(page)) {
        page = 1;
    } else {
        page = Math.max(1, Math.min(page, totalPages));
    }

    goToNoticePage(page);
    jumpInput.value = '';
}

function showNoticeModal(type) {
    const modal = document.getElementById('noticeModal');
    const title = document.getElementById('noticeModalTitle');
    const form = document.getElementById('noticeForm');

    if (type === 'edit') {
        title.textContent = '编辑风险通报';

        // 添加隐藏的 ID 字段
        let idField = document.getElementById('noticeId');
        if (!idField) {
            idField = document.createElement('input');
            idField.type = 'hidden';
            idField.id = 'noticeId';
            form.insertBefore(idField, form.firstChild);
        }
    } else {
        title.textContent = '创建风险通报';

        // 新增模式时移除 ID 字段
        const idField = document.getElementById('noticeId');
        if (idField) {
            idField.remove();
        }
    }

    document.getElementById('noticeForm').reset();
    modal.style.display = 'block';
}

function closeNoticeModal() {
    document.getElementById('noticeModal').style.display = 'none';
}

function saveNotice(action) {
    const enterprise = document.getElementById('noticeEnterprise').value;
    const type = document.getElementById('noticeType').value;
    const level = document.getElementById('noticeLevel').value;
    const deadline = document.getElementById('noticeDeadline').value;
    const content = document.getElementById('noticeContent').value;

    if (!enterprise || !type || !level || !deadline || !content) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }

    const modal = document.getElementById('noticeModal');
    const modalTitle = document.getElementById('noticeModalTitle');

    if (modalTitle.textContent === '编辑风险通报') {
        // 编辑模式
        const id = document.getElementById('noticeId').value;
        const index = noticeData.findIndex(item => item.id === id);
        if (index > -1) {
            noticeData[index] = {
                id: id,
                enterprise: enterprise,
                type: type,
                level: level,
                time: noticeData[index].time, // 保持原时间
                status: noticeData[index].status, // 保持原状态
                deadline: deadline
            };
            filteredNoticeData = [...noticeData];
            renderNoticeTable();
            closeNoticeModal();
            NotificationSystem.success('编辑成功', '已成功编辑！');
            return;
        }
    }

    // 新增模式
    const newNotice = {
        id: 'NOT' + String(noticeData.length + 1).padStart(3, '0'),
        enterprise: enterprise,
        type: type,
        level: level,
        time: new Date().toISOString().split('T')[0],
        status: action === 'submit' ? '待审批' : '草稿',
        deadline: deadline
    };

    noticeData.unshift(newNotice);
    filteredNoticeData = [...noticeData];
    updateNoticeStats();
    renderNoticeTable();
    closeNoticeModal();
    NotificationSystem.success(action === 'submit' ? '已提交审批' : '草稿已保存', action === 'submit' ? '已提交审批！' : '草稿已成功保存！');
}

function viewNoticeDetail(id) {
    const notice = noticeData.find(item => item.id === id);
    if (notice) {
        const content = `
            <div class="detail-section">
                <h4>通报信息</h4>
                <p><strong>通报编号：</strong>${notice.id}</p>
                <p><strong>通报企业：</strong>${notice.enterprise}</p>
                <p><strong>风险类型：</strong>${notice.type}</p>
                <p><strong>风险等级：</strong>${notice.level}</p>
                <p><strong>通报时间：</strong>${notice.time}</p>
                <p><strong>截止时间：</strong>${notice.deadline}</p>
                <p><strong>当前状态：</strong>${notice.status}</p>
            </div>
            <div class="detail-section">
                <h4>通报内容</h4>
                <p>经监测发现，${notice.enterprise}存在${notice.type}风险，属于${notice.level}级别。请企业立即采取整改措施，并在${notice.deadline}前完成整改并反馈结果。</p>
            </div>
            <div class="detail-section">
                <h4>整改要求</h4>
                <ul>
                    <li>立即停止相关风险行为</li>
                    <li>排查并修复安全隐患</li>
                    <li>加强安全防护措施</li>
                    <li>提交整改报告</li>
                </ul>
            </div>
        `;
        document.getElementById('noticeDetailContent').innerHTML = content;
        document.getElementById('noticeDetailModal').style.display = 'block';
    }
}

function closeNoticeDetailModal() {
    document.getElementById('noticeDetailModal').style.display = 'none';
}

function editNotice(id) {
    // 先显示模态框并设置为编辑模式
    showNoticeModal('edit');

    // 填充表单数据
    const notice = noticeData.find(item => item.id === id);
    if (notice) {
        document.getElementById('noticeId').value = notice.id;
        document.getElementById('noticeEnterprise').value = notice.enterprise;
        document.getElementById('noticeType').value = notice.type;
        document.getElementById('noticeLevel').value = notice.level;
        document.getElementById('noticeTime').value = notice.time;
        document.getElementById('noticeStatus').value = notice.status;
        document.getElementById('noticeDeadline').value = notice.deadline;
    }
}

function deleteNotice(id) {
    if (confirm('确定要删除该通报吗？')) {
        const index = noticeData.findIndex(item => item.id === id);
        if (index > -1) {
            noticeData.splice(index, 1);
            filteredNoticeData = [...noticeData];
            updateNoticeStats();
            renderNoticeTable();
            NotificationSystem.success('删除成功', '已成功删除！');
        }
    }
}

function exportNotice() {
    const data = getSelectedRows(window.noticeData || []);
    if (data.length === 0) {
        NotificationSystem.warning('导出失败', '请选择要导出的数据行！');
        return;
    }
    downloadExcel(
        data.map(item => [item.id, item.level, item.assets, item.description, item.discoverTime, item.status, item.handler]),
        ['通报编号', '风险级别', '涉及资产', '风险描述', '发现时间', '处理状态', '负责人'],
        [{wch:14},{wch:10},{wch:20},{wch:30},{wch:18},{wch:10},{wch:10}],
        '风险通报', '风险通报'
    );
}

function toggleSelectAllNotice() {
    const selectAll = document.getElementById('selectAllNotice');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    if (event.target === document.getElementById('noticeModal')) {
        closeNoticeModal();
    }
    if (event.target === document.getElementById('noticeDetailModal')) {
        closeNoticeDetailModal();
    }
}

// 初始化
document.addEventListener('DOMContentLoaded', function() {
    renderNoticeTable();
    updateNoticeStats();
});
