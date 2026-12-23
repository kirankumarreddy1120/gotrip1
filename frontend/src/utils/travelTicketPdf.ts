export interface TravelTicketSection {
  title: string;
  rows: Array<[string, string]>;
}

const pdfText = (value: string) =>
  value
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/→/g, ' to ')
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, '?');

const wrapText = (value: string, maxLength = 62) => {
  const words = value.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let line = '';

  words.forEach((word) => {
    const parts = word.match(new RegExp(`.{1,${maxLength}}`, 'g')) ?? [word];
    parts.forEach((part) => {
      if (line && `${line} ${part}`.length > maxLength) {
        lines.push(line);
        line = part;
      } else {
        line = line ? `${line} ${part}` : part;
      }
    });
  });

  if (line) lines.push(line);
  return lines.length > 0 ? lines : ['-'];
};

export function createTravelTicketPdf(
  title: string,
  bookingId: string,
  sections: TravelTicketSection[]
): ArrayBuffer {
  const commands: string[] = [];
  const encoder = new TextEncoder();
  const text = (value: string, x: number, y: number, size: number, color: string, bold = false) => {
    commands.push(`${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${pdfText(value)}) Tj ET`);
  };
  const line = (x1: number, y1: number, x2: number, y2: number, color: string, width = 1) => {
    commands.push(`${color} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };
  const rect = (x: number, y: number, width: number, height: number, color: string) => {
    commands.push(`${color} rg ${x} ${y} ${width} ${height} re f`);
  };

  commands.push('q');
  commands.push('0.035 0.55 0.66 rg 72 770 m 84.15 770 94 779.85 94 792 c 94 804.15 84.15 814 72 814 c 59.85 814 50 804.15 50 792 c h f');
  commands.push('1 1 1 RG 1.6 w 72 775 m 81.39 775 89 782.61 89 792 c 89 801.39 81.39 809 72 809 c 62.61 809 55 801.39 55 792 c 55 782.61 62.61 775 72 775 c S');
  text('G', 63, 783, 25, '1 1 1', true);
  text('GoTrip India', 108, 797, 20, '0.06 0.16 0.25', true);
  text('YOUR TRAVEL, BEAUTIFULLY PLANNED', 109, 780, 8, '0.36 0.43 0.49', true);
  text(title.toUpperCase(), 388, 797, 12, '0.035 0.55 0.66', true);
  line(48, 754, 547, 754, '0.82 0.88 0.91', 1);

  rect(48, 714, 499, 26, '0.91 0.97 0.98');
  text('BOOKING REFERENCE', 60, 729, 8, '0.20 0.40 0.46', true);
  text(bookingId, 390, 728, 11, '0.06 0.16 0.25', true);

  let y = 685;
  sections.forEach((section) => {
    text(section.title.toUpperCase(), 50, y, 10, '0.035 0.55 0.66', true);
    line(50, y - 7, 545, y - 7, '0.85 0.90 0.92', 0.7);
    y -= 25;

    section.rows.forEach(([label, value]) => {
      const valueLines = wrapText(value);
      text(label, 54, y, 9, '0.42 0.48 0.53');
      valueLines.forEach((valueLine, index) => {
        text(valueLine, 190, y - index * 12, 9, '0.10 0.17 0.23', index === 0);
      });
      y -= Math.max(valueLines.length, 1) * 15 + 3;
    });

    y -= 11;
  });

  line(48, 62, 547, 62, '0.82 0.88 0.91', 0.8);
  text('Thank you for choosing GoTrip India.', 50, 45, 9, '0.36 0.43 0.49');
  text('Keep this ticket handy during your trip.', 50, 31, 8, '0.52 0.58 0.62');
  commands.push('Q');

  const stream = commands.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${encoder.encode(stream).length} >>\nstream\n${stream}\nendstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n% GoTrip India\n';
  const offsets = [0];
  objects.forEach((object) => {
    offsets.push(encoder.encode(pdf).length);
    pdf += object;
  });
  const xrefOffset = encoder.encode(pdf).length;
  pdf += 'xref\n0 7\n0000000000 65535 f \n';
  for (let index = 1; index <= 6; index += 1) {
    pdf += `${offsets[index].toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const pdfBytes = encoder.encode(pdf);
  const buffer = new ArrayBuffer(pdfBytes.length);
  new Uint8Array(buffer).set(pdfBytes);
  return buffer;
}

export function downloadTravelTicketPdf(
  filename: string,
  title: string,
  bookingId: string,
  sections: TravelTicketSection[]
) {
  const blob = new Blob([createTravelTicketPdf(title, bookingId, sections)], { type: 'application/pdf' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}
