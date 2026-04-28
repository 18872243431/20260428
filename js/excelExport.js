/**
 * Excel Export Utility
 * 用于将表格数据导出到Excel文件（支持选择导出）
 */

/**
 * 从已选中的复选框中获取对应的数据行
 * @param {Array} dataArray - 完整的数据数组
 * @returns {Array} 被选中的数据行
 */
function getSelectedRows(dataArray, checkboxClass) {
    const selector = checkboxClass ? '.' + checkboxClass + ':checked' : '[class*="-checkbox"]:checked';
    const checkboxes = document.querySelectorAll(selector);
    if (checkboxes.length === 0) return [];
    const ids = Array.from(checkboxes).map(cb => cb.dataset.id);
    return dataArray.filter(item => ids.includes(item.id));
}

/**
 * 将数据导出为Excel文件
 * @param {Array} data - 二维数组，每行是要导出的单元格数据
 * @param {Array} headers - 表头数组
 * @param {Array} colWidths - 列宽数组，例如 [{wch: 16}, {wch: 20}]
 * @param {string} sheetName - 工作表名称
 * @param {string} fileName - 下载的文件名（不含扩展名）
 * @returns {boolean} 导出是否成功
 */
function downloadExcel(data, headers, colWidths, sheetName, fileName) {
    try {
        const wb = XLSX.utils.book_new();
        const wsData = [headers, ...data];
        const ws = XLSX.utils.aoa_to_sheet(wsData);
        ws['!cols'] = colWidths;
        XLSX.utils.book_append_sheet(wb, ws, sheetName);
        const ts = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `${fileName}_${ts}.xlsx`);
        NotificationSystem.success('导出成功', `已导出 ${data.length} 条数据到 ${fileName}_${ts}.xlsx`);
        return true;
    } catch (e) {
        NotificationSystem.error('导出失败', e.message || '导出过程中发生错误！');
        return false;
    }
}
