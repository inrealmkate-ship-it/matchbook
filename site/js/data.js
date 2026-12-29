// Sample data. Money is stored in cents to avoid rounding errors.
const DATA = (() => {
  const inv = (id, client, date, amount, extra = {}) => ({ id, client, date: `2026-${date}`, amount: Math.round(amount * 100), type: 'invoice', ...extra });
  const invoices = [
    inv('INV-1042', 'juniper', '12-01', 800), inv('INV-1051', 'juniper', '12-02', 500), inv('INV-1052', 'juniper', '12-02', 300),
    inv('INV-1038', 'juniper', '11-24', 800), inv('INV-1040', 'juniper', '11-26', 800), inv('INV-1029', 'juniper', '11-18', 800),
    inv('CN-0017', 'juniper', '12-03', -50, { type: 'credit' }),
    inv('INV-1047', 'juniper', '11-27', 1240.5), inv('INV-1044', 'juniper', '11-28', 1000), inv('INV-1033', 'juniper', '11-20', 800),
    inv('INV-1035', 'juniper', '11-21', 3600, { customer: 'Fernhill Dairy' }), inv('INV-1046', 'juniper', '12-05', 3600, { customer: 'Fernhill Dairy' }),
    inv('INV-1019', 'juniper', '11-02', 850), inv('INV-1055', 'juniper', '12-04', 420, { customer: 'Alder and Finch Group' }),
    inv('INV-1056', 'juniper', '12-03', 310, { pdf: 'missing' }),
    inv('INV-1049', 'juniper', '12-06', 1450, { customer: 'Gullwing Marine' }), inv('INV-1050', 'juniper', '12-07', 1000, { customer: 'Gullwing Marine' }),
    inv('INV-1030', 'juniper', '11-19', 1120), inv('INV-1027', 'juniper', '11-15', 430), inv('INV-1025', 'juniper', '11-12', 1500),
    inv('INV-1026', 'juniper', '11-12', 800), inv('INV-1022', 'juniper', '11-08', 5940), inv('INV-1021', 'juniper', '11-05', 275.5),
    inv('HP-201', 'harbor', '12-01', 640), inv('HP-202', 'harbor', '12-02', 1175),
    inv('NS-88', 'northfield', '11-30', 2200), inv('NS-89', 'northfield', '12-03', 540),

    inv('INV-1057', 'juniper', '12-04', 800), inv('INV-1058', 'juniper', '12-01', 210), inv('INV-1059', 'juniper', '12-02', 340),
    inv('INV-1060', 'juniper', '12-03', 450), inv('INV-1061', 'juniper', '11-25', 4800),
    inv('INV-1062', 'juniper', '12-05', 675, { customer: 'Sorrel Garden Centre' }), inv('INV-1063', 'juniper', '12-06', 1300, { customer: 'Linden Studio' }),
    inv('INV-1064', 'juniper', '11-22', 1200), inv('INV-1065', 'juniper', '11-23', 960),

    inv('HP-203', 'harbor', '12-03', 420), inv('HP-204', 'harbor', '12-03', 380), inv('HP-205', 'harbor', '11-27', 2600),
    inv('HP-206', 'harbor', '12-04', 750), inv('CN-21', 'harbor', '12-05', -90, { type: 'credit' }),
    inv('HP-207', 'harbor', '12-05', 310), inv('HP-198', 'harbor', '11-20', 505), inv('HP-199', 'harbor', '11-21', 1890),

    inv('NS-90', 'northfield', '12-02', 3000), inv('NS-91', 'northfield', '12-04', 660, { customer: 'Yarrow Clinic' }),
    inv('NS-92', 'northfield', '12-05', 660, { customer: 'Yarrow Clinic' }), inv('NS-93', 'northfield', '12-06', 1480, { pdf: 'missing' }),
    inv('NS-86', 'northfield', '11-18', 990), inv('NS-87', 'northfield', '11-24', 1350),
  ];

  let n = 0;
  const pay = (client, date, payer, note, amount, links = [], extra = {}) => ({
    id: `p${++n}`, client, date: `2026-${date}`, payer, note, amount: Math.round(amount * 100),
    links: links.map(([id, value]) => ({ id, amount: Math.round(value * 100) })),
    status: links.length ? 'suggested' : 'check', history: [], ...extra,
  });
  const done = (date, payer, note, amount, links, who = 'Sam Rivera') =>
    pay('juniper', date, payer, note, amount, links, { status: 'done', history: [{ action: 'Confirmed', who, when: '12 Dec 2026, 14:05' }] });
  const exact = { reason: 'Same amount and invoice number in the note' };
  const numberInNote = { reason: 'Invoice number in the note' };

  const payments = [
    pay('juniper', '12-12', 'Alder & Finch Ltd', 'Payment for invoice INV-1042, thank you', 800, [['INV-1042', 800]], exact),
    pay('juniper', '12-11', 'Hollis Print', 'INV-1044 bank fee deducted', 985, [['INV-1044', 1000]], numberInNote),
    pay('juniper', '12-11', 'Dovetail Joinery', 'INV-1029 less credit CN-0017', 750, [['INV-1029', 800], ['CN-0017', -50]], { reason: 'Invoice and credit note numbers in the note' }),
    pay('juniper', '12-12', 'Bramble Foods', 'INV-1051 INV-1052', 800, [['INV-1051', 500], ['INV-1052', 300]], { reason: 'Both invoice numbers are in the note' }),
    pay('juniper', '12-11', 'Copperfield Cafe', 'Second part of INV-1038', 500, [['INV-1038', 500]], { reason: 'Invoice number in the note, two payments add up' }),
    pay('juniper', '12-11', 'Larkin Books', 'Part payment INV-1040', 500, [['INV-1040', 500]], numberInNote),
    pay('juniper', '12-10', 'Eastgate Grocers', 'Invoice 1047', 1240.5, [['INV-1047', 1240.5]], exact),
    pay('juniper', '12-10', 'Juno Studio', 'INV-1033', 850, [['INV-1033', 800]], numberInNote),
    pay('juniper', '12-12', 'Fernhill Dairy', 'Transfer', 3600, [], { candidates: ['INV-1035', 'INV-1046'] }),
    pay('juniper', '12-09', 'Gullwing Marine', 'Settlement for November, see remittance sent by email on Friday', 2450),
    pay('juniper', '12-08', 'Juno Studio', 'INV-1019', 850, [], { mentions: 'INV-1019' }),
    pay('juniper', '12-09', 'Alder & Finch Ltd', 'INV-1055', 420, [['INV-1055', 420]], numberInNote),
    pay('juniper', '12-09', 'Meadow Florist', 'INV-1056', 310, [['INV-1056', 310]], exact),
    pay('juniper', '12-08', 'Kestrel Supplies', 'Payment', 640),
    pay('juniper', '12-08', 'Kestrel Supplies', 'Payment', 640),
    pay('juniper', '12-07', 'Juniper refund', 'Refund to customer', -120), // money going out is never shown (C15)
    done('12-09', 'Copperfield Cafe', 'First part of INV-1038', 300, [['INV-1038', 300]]),
    done('12-05', 'Orchard Works', 'INV-1019', 850, [['INV-1019', 850]]),
    done('12-12', 'Moss & Lane', 'INV-1030', 1120, [['INV-1030', 1120]]),
    done('12-12', 'Nettle Studio', 'INV-1027', 430, [['INV-1027', 430]], 'Alex Kim'),
    done('12-11', 'Orchard Works', 'INV-1025 INV-1026', 2300, [['INV-1025', 1500], ['INV-1026', 800]]),
    done('12-11', 'Pinewood Hotel', 'INV-1022', 5940, [['INV-1022', 5940]]),
    done('12-10', 'Quill Press', 'INV-1021', 275.5, [['INV-1021', 275.5]], 'Alex Kim'),
    pay('harbor', '12-11', 'Saltmarsh Inn', 'HP-201', 640, [['HP-201', 640]], exact),
    pay('harbor', '12-10', 'Thistle Farm', 'HP-202', 1175, [['HP-202', 1175]], exact),
    pay('harbor', '12-09', 'Umber Design', 'Transfer', 90),
    pay('northfield', '12-11', 'Vale Motors', 'NS-88', 2200, [['NS-88', 2200]], exact),
    pay('northfield', '12-08', 'Willow Pharmacy', 'NS-89 short', 520, [['NS-89', 540]], numberInNote),

    // More cases per client.
    pay('juniper', '12-10', 'Rowan Cycles', 'INV-1057', 799.5, [['INV-1057', 800]], numberInNote), // shortfall under 1.00
    pay('juniper', '12-09', 'Sage & Salt', 'INV 1058 1059 1060', 1000, [['INV-1058', 210], ['INV-1059', 340], ['INV-1060', 450]], { reason: 'All three invoice numbers are in the note' }),
    pay('juniper', '12-10', 'Tansy Events', 'Deposit INV-1061', 1600, [['INV-1061', 1600]], numberInNote), // first third of a large invoice
    pay('juniper', '12-09', 'R. Sorrel', 'INV-1062', 675, [['INV-1062', 675]], numberInNote), // payer differs from customer
    pay('juniper', '12-07', 'Cash desk', 'Cash deposit', 186.4),
    pay('juniper', '12-08', 'Linden Studio', 'INV-1063', 1300, [], { history: [{ action: 'Rejected', who: 'Alex Kim', when: '11 Dec 2026, 09:20' }] }),
    pay('juniper', '12-04', 'Hazel Bistro', 'INV-1064 less bank fee', 1185, [['INV-1064', 1185]], {
      status: 'done', writeOff: { id: 'INV-1064', amount: 1500, reason: 'Bank fee' }, history: [{ action: 'Confirmed', who: 'Alex Kim', when: '11 Dec 2026, 16:40' }],
    }),
    pay('juniper', '12-03', 'Ivy Interiors', 'INV-1065', 960, [['INV-1065', 960]], {
      status: 'done', history: [
        { action: 'Confirmed', who: 'Sam Rivera', when: '10 Dec 2026, 11:15' },
        { action: 'Reopened', who: 'Sam Rivera', when: '10 Dec 2026, 11:02' },
        { action: 'Confirmed', who: 'Alex Kim', when: '9 Dec 2026, 17:30' },
      ],
    }),

    pay('harbor', '12-11', 'Bayleaf Catering', 'HP-203 HP-204', 800, [['HP-203', 420], ['HP-204', 380]], { reason: 'Both invoice numbers are in the note' }),
    pay('harbor', '12-10', 'Cedar Gallery', 'Instalment HP-205', 1000, [['HP-205', 1000]], numberInNote),
    pay('harbor', '12-09', 'Damson Books', 'HP-206 minus CN-21', 660, [['HP-206', 750], ['CN-21', -90]], { reason: 'Invoice and credit note numbers in the note' }),
    pay('harbor', '12-09', 'Elder Yoga', 'HP-207', 350, [['HP-207', 310]], numberInNote),
    pay('harbor', '12-08', 'Fennel Deli', 'Order', 128),
    pay('harbor', '12-08', 'Fennel Deli', 'Order', 128), // possible duplicate
    pay('harbor', '12-04', 'Ginkgo Travel', 'HP-198', 505, [['HP-198', 505]], { status: 'done', history: [{ action: 'Confirmed', who: 'Sam Rivera', when: '8 Dec 2026, 10:12' }] }),
    pay('harbor', '12-03', 'Heather Homes', 'HP-199', 1890, [['HP-199', 1890]], { status: 'done', history: [{ action: 'Confirmed', who: 'Alex Kim', when: '8 Dec 2026, 10:30' }] }),

    pay('northfield', '12-10', 'Xylem Architects', 'First half NS-90', 1500, [['NS-90', 1500]], numberInNote),
    pay('northfield', '12-10', 'Yarrow Clinic', 'Consulting fee', 660, [], { candidates: ['NS-91', 'NS-92'] }),
    pay('northfield', '12-09', 'Zinnia Labs', 'NS-93', 1480, [['NS-93', 1480]], exact), // no invoice preview
    pay('northfield', '12-08', 'Aster Foundation', 'NS-86', 990, [], { mentions: 'NS-86' }), // invoice already paid
    pay('northfield', '12-02', 'Aster Foundation', 'NS-86', 990, [['NS-86', 990]], { status: 'done', history: [{ action: 'Confirmed', who: 'Sam Rivera', when: '5 Dec 2026, 09:05' }] }),
    pay('northfield', '12-03', 'Borage Events', 'NS-87', 1350, [['NS-87', 1350]], { status: 'done', history: [{ action: 'Confirmed', who: 'Alex Kim', when: '5 Dec 2026, 09:18' }] }),
  ];

  const clients = [
    { id: 'juniper', name: 'Juniper Bakery', since: '2024-03-11', contact: 'Mara Lind', email: 'mara@juniperbakery.example', about: 'A neighbourhood bakery that also supplies cafes, grocers and offices.' },
    { id: 'harbor', name: 'Harbor Print Co', since: '2025-01-20', contact: 'Theo Brandt', email: 'theo@harborprint.example', about: 'A print shop for menus, posters and packaging.' },
    { id: 'northfield', name: 'Northfield Studio', since: '2026-06-02', contact: 'Ines Moreau', email: 'ines@northfield.example', about: 'A small design studio working on a monthly or project basis.' },
  ];
  return { clients, invoices, payments };
})();
