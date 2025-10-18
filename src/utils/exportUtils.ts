// exportUtils.ts
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export const exportToCSV = (data: any[], filename: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const csv = XLSX.utils.sheet_to_csv(worksheet);
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  saveAs(blob, `${filename}.csv`);
};

export const exportToExcel = (data: any[], filename: string) => {
  const worksheet = XLSX.utils.json_to_sheet(data);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
  XLSX.writeFile(workbook, `${filename}.xlsx`);
};

export const printTable = (columns: any[], rows: any[]) => {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;

  const tableHtml = `
    <table border="1" style="border-collapse: collapse; width: 100%;">
      <thead>
        <tr>${columns.map(col => `<th>${col.header}</th>`).join('')}</tr>
      </thead>
      <tbody>
        ${rows
          .map(
            row => `<tr>${columns
              .map(col => `<td>${row[col.accessorKey] ?? ''}</td>`)
              .join('')}</tr>`
          )
          .join('')}
      </tbody>
    </table>
  `;

  printWindow.document.write(`
    <html><head><title>Print</title></head><body>
    ${tableHtml}
    <script>
      window.onload = function() {
        window.print();
        window.close();
      };
    </script>
    </body></html>
  `);

  printWindow.document.close();
};
