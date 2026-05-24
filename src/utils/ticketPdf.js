function escapePdfText(text) {
  return String(text).replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

export function downloadTicketPdf(order) {
  const lines = [
    'Eventify Digital Ticket',
    `Order: ${order.id}`,
    `Customer: ${order.customerName}`,
    `Created: ${new Date(order.createdAt).toLocaleString()}`,
    `Total: $${order.total}`,
    '',
    ...order.tickets.flatMap((ticket) => [
      `${ticket.title}`,
      `${ticket.date} ${ticket.time} - ${ticket.place}`,
      `Quantity: ${ticket.qty}${ticket.seats?.length ? ` | Seats: ${ticket.seats.join(', ')}` : ''}`,
      ''
    ])
  ];

  const textCommands = lines.map((line, index) => `BT /F1 13 Tf 56 ${760 - index * 22} Td (${escapePdfText(line)}) Tj ET`).join('\n');
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >> endobj',
    '4 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj',
    `5 0 obj << /Length ${textCommands.length} >> stream\n${textCommands}\nendstream endobj`
  ];

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  objects.forEach((object) => {
    offsets.push(pdf.length);
    pdf += `${object}\n`;
  });
  const xrefOffset = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  offsets.slice(1).forEach((offset) => {
    pdf += `${String(offset).padStart(10, '0')} 00000 n \n`;
  });
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${order.id}.pdf`;
  link.click();
  URL.revokeObjectURL(url);
}
