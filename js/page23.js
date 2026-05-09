const noticeData = [];
const noticeTitles = ['数据安全风险提示通知', '行业数据安全事件通报', '网络安全政策更新通知', '数据泄露事件警示', '安全防护能力提升通知', '数据分级分类工作推进通知', '应急演练通知', '重要数据保护通知'];
const sources = ['国家网信办', '行业监管部门', '上级主管单位', '安全运营中心', '应急响应中心'];
const types = ['风险提示', '事件通报', '政策通知'];
const statuses = ['未读', '已读', '已处理'];

for (let i = 1; i <= 212; i++) {
    const id = 'NOTICE' + String(i).padStart(4, '0');
    const title = noticeTitles[Math.floor(Math.random() * noticeTitles.length)] + (i > 30 ? '-' + i : '');
    const type = types[Math.floor(Math.random() * types.length)];
    const source = sources[Math.floor(Math.random() * sources.length)];
    const month = String(Math.floor(Math.random() * 12) + 1).padStart(2, '0');
    const day = String(Math.floor(Math.random() * 28) + 1).padStart(2, '0');
    const hour = String(Math.floor(Math.random() * 24)).padStart(2, '0');
    const minute = String(Math.floor(Math.random() * 60)).padStart(2, '0');
    const time = `2024-${month}-${day} ${hour}:${minute}`;
    const status = statuses[Math.floor(Math.random() * statuses.length)];
    noticeData.push({ id, title, type, source, time, status });
}
window.noticeData = noticeData;

let noticeCurrentPage = 1;
const noticePageSize = 10;
let filteredNoticeData = [...window.noticeData];

function updateNoticeStats() {
    const totalCount = noticeData.length;
    const received = noticeData.filter(item => item.source !== '本平台').length;
    const sent = noticeData.filter(item => item.source === '本平台').length;
    const processed = noticeData.filter(item => item.status === '已处理' || item.status === '已读').length;
    const statCards = document.querySelectorAll('.stat-card');
    if (statCards.length >= 4) {
        statCards[0].querySelector('.stat-value').textContent = totalCount;
        statCards[1].querySelector('.stat-value').textContent = received;
        statCards[2].querySelector('.stat-value').textContent = sent;
        statCards[3].querySelector('.stat-value').textContent = processed;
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
        tbody.innerHTML = '<tr><td colspan="8" style="text-align: center; padding: 40px; color: rgba(0, 0, 0, 0.45);">暂无数据</td></tr>';
    } else {
        pageData.forEach(item => {
            let statusClass = item.status === '已处理' ? 'status-active' : (item.status === '已读' ? 'status-pending' : 'status-inactive');
            const row = `<tr>
                <td><input type="checkbox" class="row-checkbox" data-id="${item.id}"></td>
                <td>${item.id}</td>
                <td>${item.title}</td>
                <td>${item.type}</td>
                <td>${item.source}</td>
                <td>${item.time}</td>
                <td><span class="status-badge ${statusClass}">${item.status}</span></td>
                <td>
                    <button class="btn-sm btn-view" onclick="viewNotice('${item.id}')">查看</button>
                    <button class="btn-sm btn-edit" onclick="editNotice('${item.id}')">编辑</button>
                    <button class="btn-sm btn-delete" onclick="deleteNotice('${item.id}')">删除</button>
                </td>
            </tr>`;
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
    totalPagesDisplay.textContent = filteredNoticeData.length;
    const startItem = (noticeCurrentPage - 1) * noticePageSize + 1;
    const endItem = Math.min(noticeCurrentPage * noticePageSize, filteredNoticeData.length);
    if (pageRange) pageRange.textContent = `显示 ${startItem}-${endItem} 条`;
    if (prevBtn) prevBtn.disabled = noticeCurrentPage === 1;
    if (nextBtn) nextBtn.disabled = noticeCurrentPage === totalPages;
    let startPage = Math.max(1, noticeCurrentPage - 2);
    let endPage = Math.min(totalPages, noticeCurrentPage + 2);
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
            firstBtn.onclick = () => goToNoticePage(1);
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
            pageBtn.className = `page-number ${i === noticeCurrentPage ? 'active' : ''}`;
            pageBtn.textContent = i;
            pageBtn.onclick = () => goToNoticePage(i);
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

function searchNotice() {
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    if (searchValue === '') {
        filteredNoticeData = [...window.noticeData];
    } else {
        filteredNoticeData = window.noticeData.filter(item =>
            item.title.toLowerCase().includes(searchValue) ||
            item.id.toLowerCase().includes(searchValue) ||
            item.source.toLowerCase().includes(searchValue)
        );
    }
    noticeCurrentPage = 1;
    renderNoticeTable();
}

function filterNotice() {
    const typeFilter = document.getElementById('typeFilter').value;
    const statusFilter = document.getElementById('statusFilter').value;
    const searchValue = document.getElementById('searchInput').value.toLowerCase().trim();
    let tempData = searchValue === '' ? [...window.noticeData] : window.noticeData.filter(item =>
        item.title.toLowerCase().includes(searchValue) ||
        item.id.toLowerCase().includes(searchValue) ||
        item.source.toLowerCase().includes(searchValue)
    );
    if (typeFilter) tempData = tempData.filter(item => item.type === typeFilter);
    if (statusFilter) tempData = tempData.filter(item => item.status === statusFilter);
    filteredNoticeData = tempData;
    noticeCurrentPage = 1;
    renderNoticeTable();
}

function changeNoticePage(direction) {
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    if (direction === 'prev' && noticeCurrentPage > 1) noticeCurrentPage--;
    else if (direction === 'next' && noticeCurrentPage < totalPages) noticeCurrentPage++;
    renderNoticeTable();
}

function goToNoticePage(page) {
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    if (page >= 1 && page <= totalPages) {
        noticeCurrentPage = page;
        renderNoticeTable();
    }
}

function jumpToNoticePage() {
    const jumpInput = document.getElementById('noticeJumpToPage');
    const totalPages = Math.ceil(filteredNoticeData.length / noticePageSize);
    let page = parseInt(jumpInput.value);
    if (isNaN(page)) page = 1;
    else page = Math.max(1, Math.min(page, totalPages));
    goToNoticePage(page);
    jumpInput.value = '';
}

function showNoticeModal(type) {
    const modal = document.getElementById('noticeModal');
    const title = document.getElementById('noticeModalTitle');
    title.textContent = type === 'add' ? '发布通报' : '编辑通报';
    document.getElementById('noticeForm').reset();
    modal.style.display = 'block';
}

function closeNoticeModal() {
    document.getElementById('noticeModal').style.display = 'none';
}

function saveNotice() {
    const title = document.getElementById('noticeTitle').value;
    const type = document.getElementById('noticeType').value;
    const source = document.getElementById('noticeSource').value;
    if (!title || !type || !source) {
        NotificationSystem.warning('表单验证失败', '请填写必填项！');
        return;
    }
    const newNotice = {
        id: 'NOTICE' + String(noticeData.length + 1).padStart(4, '0'),
        title, type, source,
        time: new Date().toLocaleString('zh-CN'),
        status: '未读'
    };
    noticeData.unshift(newNotice);
    filteredNoticeData = [...noticeData];
    renderNoticeTable();
    updateNoticeStats();
    closeNoticeModal();
    NotificationSystem.success('发布成功', '通报已成功发布！');
}

function viewNotice(id) {
    const notice = noticeData.find(item => item.id === id);
    if (notice) {
        const content = `<div class="detail-section"><h4>通报详情</h4><table class="detail-table">
            <tr><td>通报编号</td><td>${notice.id}</td></tr>
            <tr><td>通报标题</td><td>${notice.title}</td></tr>
            <tr><td>通报类型</td><td>${notice.type}</td></tr>
            <tr><td>通报来源</td><td>${notice.source}</td></tr>
            <tr><td>发布时间</td><td>${notice.time}</td></tr>
            <tr><td>状态</td><td>${notice.status}</td></tr>
        </table></div>`;
        document.getElementById('noticeDetailContent').innerHTML = content;
        document.getElementById('noticeDetailModal').style.display = 'block';
    }
}

function closeNoticeDetailModal() {
    document.getElementById('noticeDetailModal').style.display = 'none';
}

function editNotice(id) {
    showNoticeModal('edit');
    const notice = noticeData.find(item => item.id === id);
    if (notice) {
        document.getElementById('noticeTitle').value = notice.title;
        document.getElementById('noticeType').value = notice.type;
        document.getElementById('noticeSource').value = notice.source;
    }
}

function deleteNotice(id) {
    if (confirm('确定要删除该通报吗？')) {
        const index = noticeData.findIndex(item => item.id === id);
        if (index > -1) {
            noticeData.splice(index, 1);
            filteredNoticeData = [...noticeData];
            renderNoticeTable();
            updateNoticeStats();
            NotificationSystem.success('删除成功', '通报已成功删除！');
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
        data.map(item => [item.id, item.title, item.type, item.source, item.time, item.status]),
        ['通报编号', '通报标题', '通报类型', '通报来源', '发布时间', '状态'],
        [{wch:16},{wch:32},{wch:12},{wch:18},{wch:18},{wch:10}],
        '信息通报报告', '信息通报报告'
    );
}

function toggleSelectAllNotice() {
    const selectAll = document.getElementById('selectAllNotice');
    const checkboxes = document.querySelectorAll('.row-checkbox');
    if (selectAll) checkboxes.forEach(cb => cb.checked = selectAll.checked);
}

window.onclick = function(event) {
    const noticeModal = document.getElementById('noticeModal');
    const noticeDetailModal = document.getElementById('noticeDetailModal');
    if (event.target === noticeModal) closeNoticeModal();
    if (event.target === noticeDetailModal) closeNoticeDetailModal();
}