// 数据安全态势感知
// 模拟数据源 - 与其他页面保持一致
const assetStats = {
    total: 10,
    risk: 2
};

const riskStats = {
    high: 3,
    medium: 4,
    low: 3,
    total: 10
};

const enterpriseStats = {
    total: 8,
    online: 6,
    offline: 1,
    pending: 1
};

const eventStats = {
    total: 10,
    processing: 2,
    processed: 6,
    pending: 2
};

document.addEventListener('DOMContentLoaded', function() {
    initCharts();
    updateDashboard();
    updateDashboardStats();
});

function updateDashboard() {
    const timeRange = document.getElementById('timeRange')?.value;
    console.log('更新仪表板数据，时间范围：', timeRange);
    // 这里可以根据时间范围更新数据
}

// 更新仪表板统计数据
function updateDashboardStats() {
    // 更新数据资产统计
    const assetStatCards = document.querySelectorAll('.stat-card');
    if (assetStatCards.length >= 6) {
        assetStatCards[0].querySelector('.stat-value').textContent = assetStats.total;
        assetStatCards[1].querySelector('.stat-value').textContent = riskStats.total;
        assetStatCards[2].querySelector('.stat-value').textContent = enterpriseStats.total;
        assetStatCards[3].querySelector('.stat-value').textContent = '89%';
        assetStatCards[4].querySelector('.stat-value').textContent = eventStats.processing;
        assetStatCards[5].querySelector('.stat-value').textContent = riskStats.total;
    }

    // 更新事件数量统计
    const eventCounts = document.querySelectorAll('.event-count');
    if (eventCounts.length >= 5) {
        const totalEvents = eventStats.total;
        const eventsPerType = Math.floor(totalEvents / 5);
        eventCounts.forEach((el, index) => {
            const count = eventsPerType + (index < (totalEvents % 5) ? 1 : 0);
            el.textContent = count;
        });
    }
}

function initCharts() {
    // 初始化趋势图
    initTrendChart();
    // 初始化等级分布图
    initLevelChart();
}

function initTrendChart() {
    const canvas = document.getElementById('trendChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 清除画布
    ctx.clearRect(0, 0, width, height);

    // 绘制坐标轴
    ctx.strokeStyle = '#e5e7eb';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(50, 20);
    ctx.lineTo(50, height - 30);
    ctx.lineTo(width - 20, height - 30);
    ctx.stroke();

    // 模拟数据点
    const data = [15, 22, 18, 28, 25, 35, 30, 42, 38, 45, 40, 50];
    const maxVal = Math.max(...data);
    const stepX = (width - 70) / (data.length - 1);
    const stepY = (height - 50) / maxVal;

    // 绘制折线
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = 2;
    ctx.beginPath();
    data.forEach((val, index) => {
        const x = 50 + index * stepX;
        const y = height - 30 - val * stepY;
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    ctx.stroke();

    // 绘制数据点
    ctx.fillStyle = '#3b82f6';
    data.forEach((val, index) => {
        const x = 50 + index * stepX;
        const y = height - 30 - val * stepY;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();
    });

    // 绘制标签
    ctx.fillStyle = '#666';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'];
    months.forEach((month, index) => {
        const x = 50 + index * stepX;
        ctx.fillText(month, x, height - 10);
    });

    // Y轴标签
    ctx.textAlign = 'right';
    for (let i = 0; i <= 5; i++) {
        const val = Math.round(maxVal * i / 5);
        const y = height - 30 - val * stepY;
        ctx.fillText(val.toString(), 40, y + 4);
    }
}

function initLevelChart() {
    const canvas = document.getElementById('levelChart');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) / 2 - 40;

    // 数据
    const data = [
        { label: '高危', value: 45, color: '#ef4444' },
        { label: '中危', value: 35, color: '#f59e0b' },
        { label: '低危', value: 20, color: '#10b981' }
    ];

    const total = data.reduce((sum, item) => sum + item.value, 0);
    let startAngle = -Math.PI / 2;

    // 绘制饼图
    data.forEach(item => {
        const sliceAngle = (item.value / total) * Math.PI * 2;

        ctx.beginPath();
        ctx.moveTo(centerX, centerY);
        ctx.arc(centerX, centerY, radius, startAngle, startAngle + sliceAngle);
        ctx.closePath();

        ctx.fillStyle = item.color;
        ctx.fill();

        // 绘制标签
        const midAngle = startAngle + sliceAngle / 2;
        const labelRadius = radius + 20;
        const labelX = centerX + Math.cos(midAngle) * labelRadius;
        const labelY = centerY + Math.sin(midAngle) * labelRadius;

        ctx.fillStyle = '#333';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${item.label} ${Math.round(item.value / total * 100)}%`, labelX, labelY);

        startAngle += sliceAngle;
    });

    // 绘制中心圆
    ctx.beginPath();
    ctx.arc(centerX, centerY, radius * 0.4, 0, Math.PI * 2);
    ctx.fillStyle = 'white';
    ctx.fill();

    // 中心文字
    ctx.fillStyle = '#1e3a8a';
    ctx.font = 'bold 16px Arial';
    ctx.fillText(total.toString(), centerX, centerY - 5);
    ctx.font = '12px Arial';
    ctx.fillText('总计', centerX, centerY + 15);
}

// 窗口大小改变时重绘图表
window.addEventListener('resize', function() {
    initCharts();
});

// 弹窗相关函数
const detailData = {
    assets: {
        title: '数据资产详情',
        content: `
            <div class="detail-section">
                <h4>资产类型分布</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>资产类型</th>
                            <th>数量</th>
                            <th>占比</th>
                            <th>变化</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>工业数据</td>
                            <td>5,555</td>
                            <td>45%</td>
                            <td class="positive">+3.2%</td>
                        </tr>
                        <tr>
                            <td>通信数据</td>
                            <td>3,704</td>
                            <td>30%</td>
                            <td class="positive">+1.8%</td>
                        </tr>
                        <tr>
                            <td>用户数据</td>
                            <td>1,852</td>
                            <td>15%</td>
                            <td class="positive">+0.5%</td>
                        </tr>
                        <tr>
                            <td>业务数据</td>
                            <td>1,234</td>
                            <td>10%</td>
                            <td class="positive">+0.8%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="detail-section">
                <h4>资产状态</h4>
                <div class="status-summary">
                    <div class="status-item">
                        <span class="status-label">正常</span>
                        <span class="status-value">11,890</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">待审核</span>
                        <span class="status-value">312</span>
                    </div>
                    <div class="status-item warning">
                        <span class="status-label">存在风险</span>
                        <span class="status-value">143</span>
                    </div>
                </div>
            </div>
        `
    },
    risks: {
        title: '安全风险详情',
        content: `
            <div class="detail-section">
                <h4>风险等级分布</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>风险等级</th>
                            <th>数量</th>
                            <th>占比</th>
                            <th>趋势</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><span class="level-badge level-high">高危</span></td>
                            <td>45</td>
                            <td>19.2%</td>
                            <td class="negative">↑ 12.3%</td>
                        </tr>
                        <tr>
                            <td><span class="level-badge level-medium">中危</span></td>
                            <td>89</td>
                            <td>38.0%</td>
                            <td class="negative">↑ 8.5%</td>
                        </tr>
                        <tr>
                            <td><span class="level-badge level-low">低危</span></td>
                            <td>100</td>
                            <td>42.8%</td>
                            <td class="positive">↓ 2.1%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="detail-section">
                <h4>风险类型</h4>
                <ul class="risk-type-list">
                    <li>数据泄露风险 (45)</li>
                    <li>权限异常风险 (32)</li>
                    <li>访问异常风险 (28)</li>
                    <li>配置缺陷风险 (23)</li>
                    <li>其他风险 (106)</li>
                </ul>
            </div>
        `
    },
    events: {
        title: '安全事件详情',
        content: `
            <div class="detail-section">
                <h4>事件处理情况</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>处理状态</th>
                            <th>数量</th>
                            <th>占比</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td><span class="status-badge status-pending">处理中</span></td>
                            <td>12</td>
                            <td>21.4%</td>
                        </tr>
                        <tr>
                            <td><span class="status-badge status-active">已处理</span></td>
                            <td>38</td>
                            <td>67.9%</td>
                        </tr>
                        <tr>
                            <td><span class="status-badge status-inactive">待处理</span></td>
                            <td>6</td>
                            <td>10.7%</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="detail-section">
                <h4>最近事件</h4>
                <div class="recent-events">
                    <div class="event-item high">
                        <div class="event-time">2024-03-20 14:30</div>
                        <div class="event-info">
                            <div class="event-title">发现高危数据泄露</div>
                        </div>
                        <div class="event-level">高危</div>
                    </div>
                    <div class="event-item medium">
                        <div class="event-time">2024-03-20 11:15</div>
                        <div class="event-info">
                            <div class="event-title">检测到异常文件传输</div>
                        </div>
                        <div class="event-level">中危</div>
                    </div>
                </div>
            </div>
        `
    },
    processing: {
        title: '事件处理详情',
        content: `
            <div class="detail-section">
                <h4>处理效率指标</h4>
                <div class="metrics-grid">
                    <div class="metric-item">
                        <div class="metric-label">平均处理时间</div>
                        <div class="metric-value">4.2 小时</div>
                    </div>
                    <div class="metric-item">
                        <div class="metric-label">24小时处理率</div>
                        <div class="metric-value">92%</div>
                    </div>
                    <div class="metric-item">
                        <div class="metric-label">48小时处理率</div>
                        <div class="metric-value">97%</div>
                    </div>
                    <div class="metric-item">
                        <div class="metric-label">超时处理</div>
                        <div class="metric-value">3</div>
                    </div>
                </div>
            </div>
            <div class="detail-section">
                <h4>月度趋势</h4>
                <div class="trend-chart">
                    <div class="trend-bar" style="height: 70%;"><span>87%</span></div>
                    <div class="trend-bar" style="height: 80%;"><span>88%</span></div>
                    <div class="trend-bar" style="height: 85%;"><span>89%</span></div>
                    <div class="trend-bar" style="height: 90%;"><span>90%</span></div>
                    <div class="trend-bar" style="height: 88%;"><span>89%</span></div>
                    <div class="trend-bar active" style="height: 89%;"><span>89%</span></div>
                </div>
                <div class="trend-labels">
                    <span>11月</span>
                    <span>12月</span>
                    <span>1月</span>
                    <span>2月</span>
                    <span>3月</span>
                    <span>4月</span>
                </div>
            </div>
        `
    },
    provinces: {
        title: '覆盖省份详情',
        content: `
            <div class="detail-section">
                <h4>省份分布</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>区域</th>
                            <th>省份数量</th>
                            <th>企业数量</th>
                            <th>风险数量</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>华北</td>
                            <td>5</td>
                            <td>45</td>
                            <td>38</td>
                        </tr>
                        <tr>
                            <td>华东</td>
                            <td>7</td>
                            <td>120</td>
                            <td>75</td>
                        </tr>
                        <tr>
                            <td>华南</td>
                            <td>5</td>
                            <td>98</td>
                            <td>56</td>
                        </tr>
                        <tr>
                            <td>华中</td>
                            <td>4</td>
                            <td>35</td>
                            <td>22</td>
                        </tr>
                        <tr>
                            <td>西南</td>
                            <td>5</td>
                            <td>28</td>
                            <td>25</td>
                        </tr>
                        <tr>
                            <td>西北</td>
                            <td>3</td>
                            <td>12</td>
                            <td>10</td>
                        </tr>
                        <tr>
                            <td>东北</td>
                            <td>2</td>
                            <td>7</td>
                            <td>8</td>
                        </tr>
                    </tbody>
                </table>
            </div>
        `
    },
    enterprises: {
        title: '接入企业详情',
        content: `
            <div class="detail-section">
                <h4>企业行业分布</h4>
                <table class="detail-table">
                    <thead>
                        <tr>
                            <th>行业</th>
                            <th>企业数量</th>
                            <th>占比</th>
                            <th>新增</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>工业制造</td>
                            <td>128</td>
                            <td>37.1%</td>
                            <td class="positive">+8</td>
                        </tr>
                        <tr>
                            <td>通信行业</td>
                            <td>89</td>
                            <td>25.8%</td>
                            <td class="positive">+4</td>
                        </tr>
                        <tr>
                            <td>互联网</td>
                            <td>67</td>
                            <td>19.4%</td>
                            <td class="positive">+2</td>
                        </tr>
                        <tr>
                            <td>金融</td>
                            <td>45</td>
                            <td>13.0%</td>
                            <td class="positive">+1</td>
                        </tr>
                        <tr>
                            <td>其他</td>
                            <td>16</td>
                            <td>4.7%</td>
                            <td class="positive">+0</td>
                        </tr>
                    </tbody>
                </table>
            </div>
            <div class="detail-section">
                <h4>接入状态</h4>
                <div class="status-summary">
                    <div class="status-item">
                        <span class="status-label">在线</span>
                        <span class="status-value">320</span>
                    </div>
                    <div class="status-item warning">
                        <span class="status-label">离线</span>
                        <span class="status-value">18</span>
                    </div>
                    <div class="status-item">
                        <span class="status-label">待接入</span>
                        <span class="status-value">7</span>
                    </div>
                </div>
            </div>
        `
    }
};

function showDetailModal(type) {
    const modal = document.getElementById('detailModal');
    const title = document.getElementById('detailModalTitle');
    const content = document.getElementById('detailModalContent');

    if (detailData[type]) {
        title.textContent = detailData[type].title;
        content.innerHTML = detailData[type].content;
        modal.style.display = 'flex';
    }
}

function closeDetailModal() {
    const modal = document.getElementById('detailModal');
    modal.style.display = 'none';
}

// 点击弹窗外部关闭
window.onclick = function(event) {
    const modal = document.getElementById('detailModal');
    if (event.target === modal) {
        closeDetailModal();
    }
}
