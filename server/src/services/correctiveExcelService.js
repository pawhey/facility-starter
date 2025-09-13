import ExcelJS from 'exceljs';
import dayjs from 'dayjs';

export async function buildCorrectiveWorkbook({ periodFrom, periodTo, rows }){
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Corrective');

  const title = `Corrective Report`;
  const period = `Periode: ${dayjs(periodFrom).format('DD-MM-YYYY')} s/d ${dayjs(periodTo).format('DD-MM-YYYY')}`;

  const header = [
    'Created At', 'Date', 'Place', 'PIC', 'Item #',
    'Machine', 'Equipment', 'Problem', 'Action', 'Start Time', 'End Time', 'Status', 'Pending Note'
  ];

  // Title
  ws.mergeCells(`A1:M1`);
  ws.getCell('A1').value = title;
  ws.getCell('A1').font = { bold: true, size: 14 };
  ws.mergeCells(`A2:M2`);
  ws.getCell('A2').value = period;
  ws.getCell('A2').font = { italic: true };

  ws.addRow([]); // row 3 spacer
  ws.addRow(header).font = { bold: true };

  for (const r of rows) {
    const createdAt = r.created_at;
    const date = r.date;
    const place = r.place || '-';
    const pic = r.created_by || '-';
    for (const it of (r.items || [])) {
      const row = [
        dayjs(createdAt).format('DD-MM-YYYY HH:mm'),
        date,
        place,
        pic,
        it.idx || 1,
        it.machine || '-',
        it.equipment || '-',
        it.problem || '-',
        it.action || '-',
        it.time_start || '-',
        it.time_end || '-',
        it.status ? '✔' : '❌',
        it.pending_note || ''
      ];
      ws.addRow(row);
    }
    if (!(r.items || []).length) {
      ws.addRow([
        dayjs(createdAt).format('DD-MM-YYYY HH:mm'), date, place, pic, 1, '-', '-', '-', '-', '-', '-', '❌', ''
      ]);
    }
  }

  // widths
  const widths = [20, 12, 18, 14, 8, 18, 18, 24, 24, 12, 12, 10, 24];
  widths.forEach((w, i) => ws.getColumn(i + 1).width = w);
  ws.views = [{ state: 'frozen', xSplit: 0, ySplit: 4 }];

  return wb;
}
