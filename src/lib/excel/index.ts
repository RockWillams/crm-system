// Excel 导入导出工具
import * as XLSX from 'xlsx';

// 解析 Excel 文件
export async function parseExcel(buffer: Buffer): Promise<Record<string, any>[]> {
  const workbook = XLSX.read(buffer, { type: 'buffer' });
  const sheetName = workbook.SheetNames[0];
  const sheet = workbook.Sheets[sheetName];
  return XLSX.utils.sheet_to_json(sheet);
}

// 导出为 Excel
export function exportToExcel(
  data: Record<string, any>[],
  filename: string
): Buffer {
  const workbook = XLSX.utils.book_new();
  const sheet = XLSX.utils.json_to_sheet(data);
  XLSX.utils.book_append_sheet(workbook, sheet, 'Sheet1');
  return XLSX.write(workbook, { type: 'buffer', bookType: 'xlsx' }) as Buffer;
}

// 客户导入字段映射
export const customerFieldMap: Record<string, string> = {
  '姓名': 'name',
  '手机号': 'phone',
  '电话': 'phone',
  '公司': 'company',
  '企业': 'company',
  '省份': 'province',
  '城市': 'city',
  '行业': 'industry',
  '备注': 'notes',
};

// 标准化客户数据
export function normalizeCustomerData(
  raw: Record<string, any>[]
): { name: string; phone: string; company?: string; province?: string; city?: string; industry?: string; notes?: string }[] {
  return raw
    .map((row) => {
      const normalized: any = {};
      
      for (const [key, value] of Object.entries(row)) {
        const field = customerFieldMap[key.trim()];
        if (field && value) {
          normalized[field] = String(value).trim();
        }
      }
      
      return normalized;
    })
    .filter((item) => item.name && item.phone);
}