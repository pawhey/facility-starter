import ExcelJS from 'exceljs';
import dayjs from 'dayjs';

export async function buildWorkbook({ form, activeFields, data, from, to, title }) {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Export');

  const titleText = title || `${form.name} - Export`;
  const period = `Periode: ${dayjs(from).format('DD-MM-YYYY')} s/d ${dayjs(to).format('DD-MM-YYYY')}`;

  // Check if we have mixed approval status (some approved, some not)
  const hasMixedStatus = data.some(rec => rec.approved === false || rec.approved === 0);
  const includeStatus = String(form.type||'') === 'tpm' && hasMixedStatus;

  const baseCols = (String(form.type||'') === 'tpm') ? (includeStatus ? 6 : 5) : 3; // time, by, [schedule, machine], [status], note
  const totalCols = baseCols + activeFields.length;
  const lastCol = String.fromCharCode(65 + totalCols - 1);

  ws.mergeCells(`A1:${lastCol}1`);
  ws.getCell('A1').value = titleText;
  ws.getCell('A1').font = { bold: true, size: 14 };

  ws.mergeCells(`A2:${lastCol}2`);
  ws.getCell('A2').value = period;
  ws.getCell('A2').font = { italic: true };

  const baseHeader = ['Tanggal/Waktu', 'Diisi Oleh'];
  const tpmExtras = (String(form.type||'') === 'tpm') ? ['Jadwal', 'Mesin'] : [];
  const statusHeader = includeStatus ? ['Status'] : [];
  const header = [...baseHeader, ...tpmExtras, ...statusHeader, 'Catatan', ...activeFields.map(f => f.unit ? `${f.label} (${f.unit})` : f.label)];
  ws.addRow([]); // spacer row 3
  ws.addRow(header).font = { bold: true };
  for (const rec of data) {
    const row = [dayjs(rec.submitted_at).format('DD-MM-YYYY HH:mm'), rec.submitted_by || '-'];
    if (String(form.type||'') === 'tpm') {
      row.push(rec.schedule || '-');
      row.push(rec.machine_name || '-');
      if (includeStatus) {
        row.push(rec.approved ? 'Approved' : 'Pending Approval');
      }
    }
    row.push(rec.note || '-');
    for (const f of activeFields) {
      let v = rec.values[f.field_key] ?? null;
      if (f.type === 'boolean') v = v === 'true' ? 'OK' : (v === 'false' ? 'NG' : '-');
      if (f.type === 'number') v = v != null ? Number(v) : null;
      row.push(v);
    }
    ws.addRow(row);
  }

  ws.views = [{ state: 'frozen', xSplit: 0, ySplit: 4 }];
  header.forEach((_, i) => { ws.getColumn(i + 1).width = 18; });

  return wb;
}
