const LEFT = 48;
const RIGHT = 547;

function escapePdfText(value) {
  return String(value)
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/→/g, ' to ')
    .replace(/₹/g, 'INR ')
    .replace(/[^\x20-\x7E]/g, '?');
}

function wrapText(value, maxLength = 58) {
  const words = String(value).split(/\s+/).filter(Boolean);
  const lines = [];
  let line = '';

  words.forEach((word) => {
    const parts = word.match(new RegExp(`.{1,${maxLength}}`, 'g')) || [word];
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
}

function formatDate(value, fallback = 'N/A') {
  if (!value) return fallback;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString('en-IN');
}

function formatAmount(value) {
  return `INR ${Number(value || 0).toFixed(2)}`;
}

function createPdf({ title, reference, date, sections }) {
  const commands = [];
  const text = (value, x, y, size, color, bold = false) => {
    commands.push(`${color} rg BT /${bold ? 'F2' : 'F1'} ${size} Tf ${x} ${y} Td (${escapePdfText(value)}) Tj ET`);
  };
  const line = (x1, y1, x2, y2, color, width = 1) => {
    commands.push(`${color} RG ${width} w ${x1} ${y1} m ${x2} ${y2} l S`);
  };
  const rect = (x, y, width, height, color) => {
    commands.push(`${color} rg ${x} ${y} ${width} ${height} re f`);
  };

  commands.push('q');
  commands.push('0.035 0.55 0.66 rg 72 770 m 84.15 770 94 779.85 94 792 c 94 804.15 84.15 814 72 814 c 59.85 814 50 804.15 50 792 c h f');
  commands.push('1 1 1 RG 1.6 w 72 775 m 81.39 775 89 782.61 89 792 c 89 801.39 81.39 809 72 809 c 62.61 809 55 801.39 55 792 c 55 782.61 62.61 775 72 775 c S');
  text('G', 63, 783, 25, '1 1 1', true);
  text('GoTrip India', 108, 797, 20, '0.06 0.16 0.25', true);
  text('YOUR TRAVEL, BEAUTIFULLY PLANNED', 109, 780, 8, '0.36 0.43 0.49', true);
  text(title.toUpperCase(), 392, 797, 12, '0.035 0.55 0.66', true);
  line(LEFT, 754, RIGHT, 754, '0.82 0.88 0.91', 1);

  rect(LEFT, 714, RIGHT - LEFT, 26, '0.91 0.97 0.98');
  text('INVOICE NUMBER', 60, 729, 8, '0.20 0.40 0.46', true);
  text(reference, 170, 728, 10, '0.06 0.16 0.25', true);
  text('INVOICE DATE', 386, 729, 8, '0.20 0.40 0.46', true);
  text(date, 466, 728, 9, '0.06 0.16 0.25', true);

  let y = 686;
  sections.forEach((section) => {
    text(section.title.toUpperCase(), 50, y, 10, '0.035 0.55 0.66', true);
    line(50, y - 7, 545, y - 7, '0.85 0.90 0.92', 0.7);
    y -= 25;

    section.rows.forEach((row) => {
      const valueLines = wrapText(row.value);
      text(row.label, 54, y, 9, '0.42 0.48 0.53', row.emphasis);
      valueLines.forEach((valueLine, index) => {
        text(valueLine, 190, y - index * 12, row.emphasis ? 10 : 9, row.emphasis ? '0.06 0.16 0.25' : '0.10 0.17 0.23', row.emphasis || index === 0);
      });
      y -= Math.max(valueLines.length, 1) * 15 + 3;
    });

    y -= 11;
  });

  line(LEFT, 62, RIGHT, 62, '0.82 0.88 0.91', 0.8);
  text('Thank you for choosing GoTrip India.', 50, 45, 9, '0.36 0.43 0.49');
  text('For support, contact hello@gotripindia.com', 50, 31, 8, '0.52 0.58 0.62');
  commands.push('Q');

  const stream = commands.join('\n');
  const objects = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${Buffer.byteLength(stream, 'ascii')} >>\nstream\n${stream}\nendstream\nendobj\n`
  ];

  let pdf = '%PDF-1.4\n% GoTrip India\n';
  const offsets = [0];
  objects.forEach((object) => {
    offsets.push(Buffer.byteLength(pdf, 'ascii'));
    pdf += object;
  });
  const xrefOffset = Buffer.byteLength(pdf, 'ascii');
  pdf += 'xref\n0 7\n0000000000 65535 f \n';
  for (let index = 1; index <= 6; index += 1) {
    pdf += `${offsets[index].toString().padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size 7 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  return Buffer.from(pdf, 'ascii');
}

function createPaymentInvoice({ payment }) {
  const touristPlaces = Array.isArray(payment.booking?.selectedTouristPlaces)
    ? payment.booking.selectedTouristPlaces
      .map((place) => typeof place === 'string'
        ? place
        : place?.name || place?.placeName || place?.title || place?._id?.toString())
      .filter(Boolean)
    : [];
  const transaction = payment.transaction || {};
  const booking = payment.booking || {};

  return createPdf({
    title: 'Payment Invoice',
    reference: `INV-${payment.paymentId}`,
    date: formatDate(payment.createdAt, new Date().toLocaleDateString('en-IN')),
    sections: [
      {
        title: 'Traveller details',
        rows: [
          { label: 'Name', value: payment.traveller?.name || 'N/A' },
          { label: 'Email', value: payment.traveller?.email || 'N/A' },
          { label: 'Phone', value: payment.traveller?.phone || 'N/A' }
        ]
      },
      {
        title: 'Booking details',
        rows: [
          { label: 'Booking ID', value: booking.bookingId || 'N/A' },
          { label: 'Route', value: `${booking.source || 'N/A'} to ${booking.destination || 'N/A'}` },
          { label: 'Travel dates', value: `${formatDate(booking.travelStartDate)} - ${formatDate(booking.travelEndDate)}` },
          { label: 'Duration', value: `${booking.totalDays || 'N/A'} day(s)` },
          { label: 'Cab', value: booking.cabType || 'N/A' },
          { label: 'Guide language', value: booking.guideLanguage || 'N/A' },
          { label: 'Distance', value: `${Number(booking.totalDistance || 0)} km` },
          { label: 'Selected places', value: touristPlaces.length > 0 ? touristPlaces.join(', ') : 'As per itinerary' }
        ]
      },
      {
        title: 'Payment summary',
        rows: [
          { label: 'Amount', value: formatAmount(payment.amount) },
          { label: 'GST', value: formatAmount(payment.gst) },
          { label: 'Discount', value: formatAmount(payment.discount) },
          { label: 'Total paid', value: formatAmount(payment.grandTotal), emphasis: true },
          { label: 'Payment status', value: payment.paymentStatus || 'pending' },
          { label: 'Payment method', value: transaction.paymentMethod || 'N/A' },
          { label: 'Transaction ID', value: transaction.transactionId || 'N/A' }
        ]
      }
    ]
  });
}

module.exports = { createPaymentInvoice };
