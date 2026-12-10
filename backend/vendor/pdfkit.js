class PDFDocument {
  constructor() {
    this.chunks = [];
    this._fontSize = 12;
    this._content = [];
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
    return this;
  }

  text(value, options = {}) {
    this._content.push(String(value));
    if (options.align === 'left') {
      this._content.push('\n');
    }
    return this;
  }

  end() {
    const pdf = `%PDF-1.4\n%\xE2\xE3\xCF\xD3\n1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n4 0 obj\n<< /Length 0 >>\nstream\n${this._content.join('')}\nendstream\nendobj\n5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\nxref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000062 00000 n \n0000000119 00000 n \n0000000206 00000 n \n0000000300 00000 n \ntrailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n0\n%%EOF\n`;
    this._dataHandler?.(Buffer.from(pdf));
  }
}

module.exports = { PDFDocument, StandardFonts: {}, rgb: () => 0 };
