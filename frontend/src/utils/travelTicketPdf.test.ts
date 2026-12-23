import { describe, expect, it } from 'vitest';
import { createTravelTicketPdf } from './travelTicketPdf';

describe('createTravelTicketPdf', () => {
  it('creates a branded ticket containing the booking reference and trip sections', () => {
    const pdf = new TextDecoder().decode(createTravelTicketPdf('Travel Ticket', 'GT-123456', [
      { title: 'Journey details', rows: [['Route', 'Hyderabad to Goa']] },
      { title: 'Payment details', rows: [['Amount paid', 'INR 12,500']] }
    ]));

    expect(pdf.startsWith('%PDF-1.4')).toBe(true);
    expect(pdf).toContain('(GoTrip India)');
    expect(pdf).toContain('(TRAVEL TICKET)');
    expect(pdf).toContain('(GT-123456)');
    expect(pdf).toContain('(Hyderabad to Goa)');
  });
});
