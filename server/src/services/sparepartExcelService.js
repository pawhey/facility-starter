import ExcelJS from 'exceljs';
import dayjs from 'dayjs';

export async function buildSparepartWorkbook({ from, to, rows }){
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Sparepart Usage');

  const title = `Sparepart Usage`;
  const period = `Periode: ${dayjs(from).format('DD-MM-YYYY')} s/d ${dayjs(to).format('DD-MM-YYYY')}`;

  const header = [
    'Created At', 'Date', 'Type', 'Machine/Area', 'Part Name', 'Part Number', 'Qty', 'Unit', 'PIC', 'Note'
  ];

  ws.mergeCells(`A1:J1`);
  ws.getCell('A1').value = title;
  ws.getCell('A1').font = { bold: true, size: 14 };
  ws.mergeCells(`A2:J2`);
  ws.getCell('A2').value = period;
  ws.getCell('A2').font = { italic: true };

  ws.addRow([]);
  ws.addRow(header).font = { bold: true };

  for (const r of rows) {
    ws.addRow([
      dayjs(r.created_at).format('DD-MM-YYYY HH:mm'),
      r.date,
      r.kind === 'in' ? 'Input' : 'Output',
      r.machine || '-',
      r.part_name || '-',
      r.part_number || '-',
      r.qty ?? 0,
      r.unit || '-',
      r.used_by || '-',
      r.note || ''
    ]);
  }

  const widths = [20, 12, 10, 18, 24, 18, 10, 10, 14, 24];
  widths.forEach((w, i) => ws.getColumn(i + 1).width = w);
  ws.views = [{ state: 'frozen', xSplit: 0, ySplit: 4 }];

  return wb;
}
