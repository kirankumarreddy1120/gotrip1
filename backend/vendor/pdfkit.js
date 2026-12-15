class PDFDocument {
  constructor() {
    this.chunks = [];
    this._fontSize = 12;
    this._content = [];
    this._x = 40;
    this._y = 790;
  }

  on(event, handler) {
    if (event === 'data') {
      this._dataHandler = handler;
    }
  }

  fontSize(size) {
    this._fontSize = size;
    return this;
  }

  moveDown(lines = 1) {
    this._content.push('\n'.repeat(lines));
    this._y -= lines * (this._fontSize + 8);
    return this;
  }

  text(value, options = {}) {
    const text = String(value).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
    const x = options.align === 'right' ? 572 : options.align === 'center' ? 306 : this._x;
    this._content.push(`BT
/F1 ${this._fontSize} Tf
${x} ${this._y} Td
(${text}) Tj
ET
`);
    this._y -= this._fontSize + 8;
    return this;
  }

  end() {
    const stream = this._content.join('');
    const objects = [
      '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
      '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
      '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 5 0 R /Resources << /Font << /F1 4 0 R >> >> >>\nendobj\n',
      '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
      `5 0 obj\n<< /Length ${Buffer.byteLength(stream, 'utf8')} >>\nstream\n${stream}endstream\nendobj\n`
    ];

    let pdf = '%PDF-1.4\n%\xE2\xE3\xCF\xD3\n';
    const offsets = [0];
    objects.forEach((object) => {
      offsets.push(pdf.length);
      pdf += object;
    });
    const xrefOffset = pdf.length;
    pdf += 'xref\n0 6\n0000000000 65535 f \n';
    for (let index = 1; index <= 5; index += 1) {
      pdf += `${offsets[index].toString().padStart(10, '0')} 00000 n \n`;
    }
    pdf += `trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
    this._dataHandler?.(Buffer.from(pdf, 'binary'));
  }
}

module.exports = { PDFDocument, StandardFonts: {}, rgb: () => 0 };
