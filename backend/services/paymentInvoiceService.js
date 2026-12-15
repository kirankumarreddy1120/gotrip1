const { PDFDocument, StandardFonts, rgb } = require('../vendor/pdfkit');

function createPaymentInvoice({ payment }) {
  const doc = new PDFDocument({ size: 'A4', margin: 40 });
  const chunks = [];

  doc.on('data', (chunk) => chunks.push(chunk));

  doc.fontSize(20).text('GoTrip', { align: 'left' });
  doc.moveDown(0.3);
  doc.fontSize(10).text('Premium Travel Platform', { align: 'left' });
  doc.moveDown(0.8);

  doc.fontSize(16).text('Invoice', { align: 'left' });
  doc.moveDown(0.5);
  doc.fontSize(10);
  doc.text(`Invoice Number: INV-${payment.paymentId}`);
  doc.text(`Invoice Date: ${new Date(payment.createdAt || Date.now()).toLocaleDateString()}`);
  doc.moveDown(0.8);

  doc.text('Traveller Details');
  doc.text(`Name: ${payment.traveller?.name || 'N/A'}`);
  doc.text(`Email: ${payment.traveller?.email || 'N/A'}`);
  doc.text(`Phone: ${payment.traveller?.phone || 'N/A'}`);
  doc.moveDown(0.8);

  doc.text('Booking Details');
  doc.text(`Booking ID: ${payment.booking?.bookingId || 'N/A'}`);
  doc.text(`Route: ${payment.booking?.source || 'N/A'} → ${payment.booking?.destination || 'N/A'}`);
  doc.text(`Travel Start: ${payment.booking?.travelStartDate ? new Date(payment.booking.travelStartDate).toLocaleDateString() : 'N/A'}`);
  doc.text(`Travel End: ${payment.booking?.travelEndDate ? new Date(payment.booking.travelEndDate).toLocaleDateString() : 'N/A'}`);
  doc.text(`Duration: ${payment.booking?.totalDays || 'N/A'} day(s)`);
  doc.text(`Cab: ${payment.booking?.cabType || 'N/A'}`);
  doc.text(`Guide Language: ${payment.booking?.guideLanguage || 'N/A'}`);
  doc.text(`Distance: ${Number(payment.booking?.totalDistance || 0)} km`);
  const touristPlaces = Array.isArray(payment.booking?.selectedTouristPlaces)
    ? payment.booking.selectedTouristPlaces.map((place) => place?.name || place?.placeName || place?.title || place?._id?.toString()).filter(Boolean)
    : [];
  doc.text(`Selected Places: ${touristPlaces.length ? touristPlaces.join(', ') : 'As per itinerary'}`);
  doc.moveDown(0.8);

  doc.text('Payment Details');
  doc.text(`Amount: ${Number(payment.amount || 0).toFixed(2)}`);
  doc.text(`GST: ${Number(payment.gst || 0).toFixed(2)}`);
  doc.text(`Discount: ${Number(payment.discount || 0).toFixed(2)}`);
  doc.text(`Total: ${Number(payment.grandTotal || 0).toFixed(2)}`);
  doc.text(`Status: ${payment.paymentStatus || 'pending'}`);
  doc.text(`Payment Method: ${payment.transaction?.paymentMethod || 'N/A'}`);
  doc.text(`Transaction ID: ${payment.transaction?.transactionId || 'N/A'}`);
  doc.moveDown(1);

  doc.text('Thank you for choosing GoTrip.');
  doc.end();

  return Buffer.concat(chunks);
}

module.exports = { createPaymentInvoice };
