const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const xlsx = require('xlsx');

const TARGET_SHEETS = ['Sep 26', 'Oct 26', 'Nov 26', 'Dec 26', 'Jan 27', 'Feb 27', 'Apr 27'];

const filePath = path.join(__dirname, '..', 'fleet_sheet.xlsx');
if (!fs.existsSync(filePath)) {
  console.error('fleet_sheet.xlsx not found!');
  process.exit(1);
}

const wb = xlsx.readFile(filePath);

const masterVehicles = [
  { name: 'SSTC 12', reg: 'SSTC 12', type: 'BUS', capacity: 35, notes: 'Sunseekers Tour Coach 12' },
  { name: 'SSTC 17', reg: 'SSTC 17', type: 'BUS', capacity: 35, notes: 'Sunseekers Tour Coach 17' },
  { name: 'SSTC 22', reg: 'SSTC 22', type: 'BUS', capacity: 45, notes: 'Sunseekers Tour Coach 22' },
  { name: 'SSTC 24', reg: 'SSTC 24', type: 'BUS', capacity: 45, notes: 'Sunseekers Tour Coach 24' },
  { name: 'Coach 31', reg: 'Coach 31', type: 'BUS', capacity: 31, notes: 'Sunseekers Coach 31' },
  { name: 'Coach 35', reg: 'Coach 35', type: 'BUS', capacity: 35, notes: 'Sunseekers Coach 35' },
  { name: 'SSTM 22', reg: 'SSTM 22', type: 'VAN', capacity: 22, notes: 'Sunseekers Midi Bus 22' },
  { name: 'SSTM 23', reg: 'SSTM 23', type: 'VAN', capacity: 23, notes: 'Sunseekers Midi Bus 23' },
  { name: 'SST2', reg: 'SST2', type: 'VAN', capacity: 22, notes: 'Toyota Coaster SST2' },
  { name: 'SST3', reg: 'SST3', type: 'VAN', capacity: 22, notes: 'Toyota Coaster SST3' },
  { name: 'SST4', reg: 'SST4', type: 'VAN', capacity: 22, notes: 'Toyota Coaster SST4' },
  { name: 'SST5', reg: 'SST5', type: 'VAN', capacity: 22, notes: 'Toyota Coaster SST5' },
  { name: 'SST7', reg: 'SST7', type: 'VAN', capacity: 22, notes: 'Toyota Coaster SST7' },
  { name: 'SSTP 18', reg: 'SSTP 18', type: 'SUV_4X4', capacity: 7, notes: 'Toyota Land Cruiser Prado 18' },
  { name: 'SSTP 21', reg: 'SSTP 21', type: 'SUV_4X4', capacity: 7, notes: 'Toyota Land Cruiser Prado 21' },
  { name: 'SSTP 25', reg: 'SSTP 25', type: 'SUV_4X4', capacity: 7, notes: 'Toyota Land Cruiser Prado 25' },
  { name: 'SSTPJ', reg: 'SSTPJ', type: 'SUV_4X4', capacity: 7, notes: 'Mitsubishi Pajero SSTPJ' },
  { name: 'Prado', reg: 'Prado', type: 'SUV_4X4', capacity: 7, notes: 'Executive Toyota Prado' },
  { name: 'Camry', reg: 'Camry', type: 'SEDAN', capacity: 5, notes: 'Toyota Camry Sedan' },
  { name: 'Coach (Hired)', reg: 'Coach-HRD', type: 'BUS', capacity: 45, notes: 'Subcontracted External Coach' },
  { name: 'SST Coach (Hired)', reg: 'SSTC-HRD', type: 'BUS', capacity: 45, notes: 'Subcontracted Coach' },
  { name: 'SSTM (Hired)', reg: 'SSTM-HRD', type: 'VAN', capacity: 23, notes: 'Subcontracted Midi Bus' },
  { name: 'SSTP (Hired)', reg: 'SSTP-HRD', type: 'SUV_4X4', capacity: 7, notes: 'Subcontracted Prado / SUV' },
  { name: '4WD (Hired)', reg: '4WD-HRD', type: 'SUV_4X4', capacity: 7, notes: 'Subcontracted 4x4' },
];

const masterDrivers = [
  { first: 'Alhaji', last: 'Abass', phone: '0244100001', aliases: ['alhaji', 'abass', 'alhaji abass'] },
  { first: 'Theo', last: 'Sapati', phone: '0244100002', aliases: ['theo', 'sapati', 'theo sapati'] },
  { first: 'George', last: 'Awuku', phone: '0244100003', aliases: ['george', 'awuku', 'george awuku'] },
  { first: 'James', last: 'Dagba', phone: '0244100004', aliases: ['dagba', 'dagbaa', 'james d', 'james dagba', 'jd'] },
  { first: 'James', last: 'Agbaglo', phone: '0244100005', aliases: ['agbaglo', 'james a', 'james agbaglo', 'ja'] },
  { first: 'Derrick', last: 'Somuah', phone: '0244100006', aliases: ['derek', 'derick', 'derrick', 'derrick somuah'] },
  { first: 'Fred', last: 'Amoah', phone: '0244100007', aliases: ['fred', 'freddy'] },
  { first: 'Obeng', last: 'Kusi', phone: '0244100008', aliases: ['obeng'] },
  { first: 'Daniel', last: 'Kwarteng', phone: '0244100009', aliases: ['daniel', 'dk'] },
  { first: 'Franklin', last: 'Mensah', phone: '0244100010', aliases: ['franklin', 'frank'] },
  { first: 'Philip', last: 'Adonji', phone: '0244100011', aliases: ['philip', 'adonji', 'philip adonji'] },
  { first: 'Prosper', last: 'Ocloo', phone: '0244100012', aliases: ['prosper', 'pros', 'ocloo'] },
  { first: 'Eskel', last: 'Appiah', phone: '0244100013', aliases: ['eskel', 'exkel'] },
  { first: 'Francis', last: 'Agyemang', phone: '0244100014', aliases: ['francis'] },
  { first: 'Akwasi', last: 'Boakye', phone: '0244100015', aliases: ['akwasi', 'akwesi'] },
  { first: 'Kelvin', last: 'Asempa', phone: '0244100016', aliases: ['kelvin'] },
  { first: 'Isaac', last: 'Ato', phone: '0244100017', aliases: ['isaac', 'ato', 'ato isaac'] },
  { first: 'Kofi', last: 'Nana', phone: '0244100018', aliases: ['kofi', 'nana kofi'] },
  { first: 'Bright', last: 'Owusu', phone: '0244100019', aliases: ['bright'] },
  { first: 'Godwin', last: 'Amegashie', phone: '0244100020', aliases: ['godwin'] },
  { first: 'Moses', last: 'Frimpong', phone: '0244100021', aliases: ['moses', 'frimpong'] },
  { first: 'Muniru', last: 'Issah', phone: '0244100022', aliases: ['muniru', 'musa', 'musah'] },
  { first: 'Akoto', last: 'Yaw', phone: '0532849922', aliases: ['akoto'] },
  { first: 'Duke', last: 'Baffour', phone: '0244100023', aliases: ['duke'] },
  { first: 'Elvis', last: 'Tetteh', phone: '0244100024', aliases: ['elvis'] },
  { first: 'Fatawu', last: 'Seidu', phone: '0244100025', aliases: ['fatawu'] },
  { first: 'Ben', last: 'Quaye', phone: '0244100026', aliases: ['ben'] },
  { first: 'Christian', last: 'Atta', phone: '0244100027', aliases: ['christian'] },
];

const COLOR_PALETTE = [
  '#2563eb', '#059669', '#dc2626', '#ea580c', '#7c3aed',
  '#d97706', '#0d9488', '#e11d48', '#4f46e5', '#65a30d',
  '#0891b2', '#475569', '#0284c7', '#16a34a', '#9333ea',
];

function getColorForClient(clientName) {
  let hash = 0;
  for (let i = 0; i < clientName.length; i++) {
    hash = clientName.charCodeAt(i) + ((hash << 5) - hash);
  }
  return COLOR_PALETTE[Math.abs(hash) % COLOR_PALETTE.length];
}

const monthMap = {
  jan: 1, feb: 2, mar: 3, apr: 4, may: 5, jun: 6,
  jul: 7, aug: 8, sep: 9, oct: 10, nov: 11, dec: 12,
};

function parseSheetMonthYear(sheetName) {
  const match = sheetName.trim().match(/^([A-Za-z]+)\s*(\d{2}|\d{4})$/);
  if (!match) return null;
  const mStr = match[1].toLowerCase().slice(0, 3);
  if (!monthMap[mStr]) return null;
  let yVal = parseInt(match[2], 10);
  if (match[2].length === 2) yVal = yVal > 50 ? 1900 + yVal : 2000 + yVal;
  return { month: monthMap[mStr], year: yVal };
}

function makeUtcDate(year, month, day) {
  const maxDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  const safeDay = Math.min(Math.max(1, day), maxDay);
  return new Date(Date.UTC(year, month - 1, safeDay));
}

function parseDatesString(datesStr, defaultYear, defaultMonth) {
  if (datesStr === null || datesStr === undefined || String(datesStr).trim() === '') return null;
  const raw = String(datesStr).trim();

  // 1. Excel serial date (e.g. 46342)
  const num = Number(raw);
  if (!isNaN(num) && num > 30000 && num < 60000) {
    const d = new Date((num - 25569) * 86400 * 1000);
    let y = d.getUTCFullYear();
    const m = d.getUTCMonth() + 1;
    const day = d.getUTCDate();
    // Align mistyped/copied Excel serial years (e.g. 2005, 2010, or 2026 on a 2027 sheet) to the sheet year
    if (y !== defaultYear && (m === defaultMonth || Math.abs(y - defaultYear) > 1)) {
      y = defaultYear;
    }
    const utc = makeUtcDate(y, m, day);
    return { start: utc, end: utc };
  }

  // Strip ordinal suffixes (1st, 2nd, 3rd, 22nd) for clean parsing
  const str = raw.replace(/(\d{1,2})(st|nd|rd|th)\b/gi, '$1').trim();

  // 2. Comma / ampersand multi-day list in one month: "1, 2, 3 Dec" or "Nov 6 & 8-12"
  const monthTokenMatch = str.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/gi);
  const uniqueMonths = monthTokenMatch
    ? Array.from(new Set(monthTokenMatch.map((t) => monthMap[t.toLowerCase().slice(0, 3)]).filter(Boolean)))
    : [];

  if (uniqueMonths.length <= 1 && /[,&]/.test(str)) {
    const nums = (str.match(/\d{1,2}/g) || []).map((n) => parseInt(n, 10)).filter((n) => n >= 1 && n <= 31);
    if (nums.length >= 2) {
      const m = uniqueMonths[0] || defaultMonth;
      let y = defaultYear;
      if (defaultMonth === 11 && m === 12) y = defaultYear;
      if (defaultMonth === 12 && m === 1) y = defaultYear + 1;
      return {
        start: makeUtcDate(y, m, Math.min(...nums)),
        end: makeUtcDate(y, m, Math.max(...nums)),
      };
    }
  }

  // 3. Cross-month or titled range: "Dec 27 - Jan 2", "22 JAN - 3 FEB", "Oct 24 - Nov 2", "Nov 13 - 18", "16 - 25 Nov"
  const rangeMatch = str.match(
    /^([A-Za-z]+)?\s*(\d{1,2})\s*([A-Za-z]+)?\s*[-–to]+\s*([A-Za-z]+)?\s*(\d{1,2})\s*([A-Za-z]+)?$/i,
  );
  if (rangeMatch) {
    const d1 = parseInt(rangeMatch[2], 10);
    const d2 = parseInt(rangeMatch[5], 10);
    const t1 = rangeMatch[1] || rangeMatch[3];
    const t2 = rangeMatch[4] || rangeMatch[6];
    const parsedM1 = t1 ? monthMap[t1.toLowerCase().slice(0, 3)] : null;
    const parsedM2 = t2 ? monthMap[t2.toLowerCase().slice(0, 3)] : null;

    let m1 = parsedM1 || parsedM2 || defaultMonth;
    let m2 = parsedM2 || parsedM1 || defaultMonth;
    if (parsedM1 && !parsedM2) m2 = parsedM1;
    if (!parsedM1 && parsedM2) m1 = parsedM2;

    let y1 = defaultYear;
    let y2 = defaultYear;

    if (m1 === 12 && m2 === 1) {
      if (defaultMonth === 12) {
        y1 = defaultYear;
        y2 = defaultYear + 1;
      } else {
        y1 = defaultYear - 1;
        y2 = defaultYear;
      }
    } else if (m1 > m2) {
      // Unexpected wrap
      y2 = defaultYear + 1;
    }

    const start = makeUtcDate(y1, m1, d1);
    const end = makeUtcDate(y2, m2, d2);
    return start <= end ? { start, end } : { start: end, end: start };
  }

  // 4. Single day like "14 Jan" or "5 Sep" or "14"
  const single = str.match(/(\d{1,2})/);
  if (single) {
    const day = parseInt(single[1], 10);
    if (day >= 1 && day <= 31) {
      const m = uniqueMonths[0] || defaultMonth;
      const utc = makeUtcDate(defaultYear, m, day);
      return { start: utc, end: utc };
    }
  }

  return null;
}

function resolveVehicleName(raw) {
  if (!raw) return 'SSTC 24';
  const lower = raw.trim().toLowerCase();

  for (const mv of masterVehicles) {
    if (lower === mv.name.toLowerCase() || lower === mv.reg.toLowerCase()) {
      return mv.name;
    }
  }

  const isHired = lower.includes('hrd') || lower.includes('hired');
  if (isHired) {
    if (lower.includes('sstm') || lower.includes('midi')) return 'SSTM (Hired)';
    if (lower.includes('sstp') || lower.includes('prado')) return 'SSTP (Hired)';
    if (lower.includes('4wd') || lower.includes('4x4')) return '4WD (Hired)';
    if (lower.includes('sstc') || lower.includes('sst coach')) return 'SST Coach (Hired)';
    return 'Coach (Hired)';
  }

  if (lower.includes('sstc 12') || lower.includes('c 12') || lower.includes('sstc12')) return 'SSTC 12';
  if (lower.includes('sstc 17') || lower.includes('c 17') || lower.includes('sstc17')) return 'SSTC 17';
  if (lower.includes('sstc 22') || lower.includes('c 22') || lower.includes('sstc22')) return 'SSTC 22';
  if (lower.includes('sstc 24') || lower.includes('c 24') || lower.includes('sstc24')) return 'SSTC 24';
  if (lower.includes('sstm 22') || lower.includes('m 22') || lower.includes('sstm22')) return 'SSTM 22';
  if (lower.includes('sstm 23') || lower.includes('m 23') || lower.includes('sstm23')) return 'SSTM 23';
  if (lower.includes('sstp 18') || lower.includes('p 18') || lower.includes('sstp18')) return 'SSTP 18';
  if (lower.includes('sstp 21') || lower.includes('p 21') || lower.includes('sstp21')) return 'SSTP 21';
  if (lower.includes('sstp 25') || lower.includes('p 25') || lower.includes('sstp25')) return 'SSTP 25';
  if (lower.includes('sst2')) return 'SST2';
  if (lower.includes('sst3')) return 'SST3';
  if (lower.includes('sst4')) return 'SST4';
  if (lower.includes('sst5')) return 'SST5';
  if (lower.includes('sst7')) return 'SST7';
  if (lower.includes('pajero') || lower.includes('sstpj')) return 'SSTPJ';
  if (lower.includes('prado')) return 'Prado';
  if (lower.includes('camry')) return 'Camry';
  if (lower.includes('coach 31')) return 'Coach 31';
  if (lower.includes('coach 35')) return 'Coach 35';
  if (lower.includes('coaster') || lower.includes('coster')) return 'SST2';
  if (lower.includes('coach')) return 'SSTC 24';

  return 'SSTC 24';
}

function resolveDriver(raw) {
  if (!raw) return { name: 'Assigned Driver', fullNameKey: null };
  const s = raw.trim();
  const lower = s.toLowerCase();
  for (const md of masterDrivers) {
    for (const alias of md.aliases) {
      if (lower === alias || lower.startsWith(alias + ' ') || lower.endsWith(' ' + alias) || lower.includes(alias)) {
        const full = `${md.first} ${md.last}`;
        return { name: full, fullNameKey: full.toLowerCase() };
      }
    }
  }
  return { name: s, fullNameKey: null };
}

function slugify(text) {
  return String(text).toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
}

function escapeSql(str) {
  if (str === null || str === undefined) return 'NULL';
  return `'${String(str).replace(/'/g, "''")}'`;
}

const vehicleIdMap = new Map();
for (const v of masterVehicles) {
  vehicleIdMap.set(v.name.toLowerCase(), `veh-${slugify(v.name)}`);
}

const driverIdMap = new Map();
for (const d of masterDrivers) {
  const full = `${d.first} ${d.last}`;
  driverIdMap.set(full.toLowerCase(), `drv-${slugify(full)}`);
}

const extracted = [];
const perSheetCounts = {};

for (const sheetName of TARGET_SHEETS) {
  const p = parseSheetMonthYear(sheetName);
  const sheet = wb.Sheets[sheetName];
  if (!p || !sheet) continue;
  const { month, year } = p;
  const rows = xlsx.utils.sheet_to_json(sheet, { header: 1, defval: '' });
  if (rows.length < 2) continue;

  let colCompany = 1, colDates = 2, colDest = 3, colVeh = 4, colDrv = 5, colDepart = 6, colSstIn = -1;
  const r0 = rows[0] || [];
  for (let c = 0; c < r0.length; c++) {
    const t = String(r0[c]).toUpperCase().trim();
    if (t === 'COMPANY' || t === 'CLIENT') colCompany = c;
    if (t === 'DATES' || t === 'DATE') colDates = c;
    if (t === 'DESTINATIONS' || t === 'DESTINATION') colDest = c;
    if (t === 'VEHICLE' || t === 'BUS') colVeh = c;
    if (t === 'DRIVER') colDrv = c;
    if (t === 'DEPART') colDepart = c;
    if (t === 'SST IN' || t === 'SSTIN') colSstIn = c;
  }

  let prevCtx = null;
  let sheetCount = 0;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    let comp = String(row[colCompany] || '').trim();
    const vehRaw = String(row[colVeh] || '').trim();
    const drvRaw = String(row[colDrv] || '').trim();
    let datesRaw = row[colDates];
    let destRaw = String(row[colDest] || '').trim();
    const departRaw = String(row[colDepart] || '').trim();
    const revRaw = colSstIn !== -1 ? row[colSstIn] : '';

    if (!comp && !vehRaw && !destRaw) continue;
    if (comp.toUpperCase() === 'COMPANY' || comp.toUpperCase() === 'CLIENT') continue;
    if (destRaw.toUpperCase() === 'DESTINATIONS' || destRaw.toUpperCase() === 'DESTINATION') continue;
    if (vehRaw.toUpperCase() === 'VEHICLE' || vehRaw.toUpperCase() === 'BUS') continue;
    if (comp === '-' || comp === '.' || comp === '--') continue;

    // Multi-vehicle continuation row (e.g., 2nd/3rd bus for the client on the row right above)
    let inherited = false;
    if (!comp && !destRaw && (datesRaw === '' || datesRaw === null || datesRaw === undefined) && prevCtx && r - prevCtx.row <= 3) {
      comp = prevCtx.comp;
      destRaw = prevCtx.dest;
      datesRaw = prevCtx.datesRaw;
      inherited = true;
    }

    // Check Day columns (7..37)
    let dayMin = 999;
    let dayMax = -1;
    for (let c = 7; c < Math.min(row.length, 38); c++) {
      const cellVal = String(row[c] || '').trim().toUpperCase();
      const colHeaderDay = parseInt(String(r0[c] || ''), 10);
      if (!isNaN(colHeaderDay) && colHeaderDay >= 1 && colHeaderDay <= 31) {
        if (cellVal !== '' && cellVal !== '0') {
          if (colHeaderDay < dayMin) dayMin = colHeaderDay;
          if (colHeaderDay > dayMax) dayMax = colHeaderDay;
        }
      }
    }

    let parsedDates = null;
    if (inherited && prevCtx?.parsedDates) {
      parsedDates = prevCtx.parsedDates;
    } else {
      parsedDates = parseDatesString(datesRaw, year, month);
    }

    if (!parsedDates && dayMin !== 999 && dayMax !== -1) {
      parsedDates = {
        start: makeUtcDate(year, month, dayMin),
        end: makeUtcDate(year, month, dayMax),
      };
    }

    if (!parsedDates) {
      parsedDates = {
        start: makeUtcDate(year, month, 1),
        end: makeUtcDate(year, month, 1),
      };
    }

    if (!inherited && comp) {
      prevCtx = { row: r, comp, dest: destRaw, datesRaw, parsedDates };
    }

    const resolvedVeh = resolveVehicleName(vehRaw);
    const { name: resolvedDriverName, fullNameKey } = resolveDriver(drvRaw);

    let totalAmount = 0;
    if (revRaw) {
      const cleaned = String(revRaw).replace(/[^0-9.]/g, '');
      const n = parseFloat(cleaned);
      if (!isNaN(n) && n > 0) totalAmount = n;
    }
    const diffDays = Math.max(1, Math.round((parsedDates.end.getTime() - parsedDates.start.getTime()) / 86400000) + 1);
    const ratePerDay = totalAmount > 0 ? Math.round(totalAmount / diffDays) : null;

    const finalCompany = comp || destRaw || 'Private Charter';
    const bookingId = `flt-${slugify(sheetName)}-r${String(r + 1).padStart(4, '0')}`;

    extracted.push({
      id: bookingId,
      sheetName,
      company: finalCompany,
      destination: destRaw || 'Ghana Tour',
      startDate: parsedDates.start.toISOString().split('T')[0] + ' 00:00:00',
      endDate: parsedDates.end.toISOString().split('T')[0] + ' 23:59:59',
      vehicleId: vehicleIdMap.get(resolvedVeh.toLowerCase()) || 'veh-sstc-24',
      driverName: resolvedDriverName,
      driverId: fullNameKey ? driverIdMap.get(fullNameKey) || null : null,
      departTime: departRaw || null,
      notes: `Sheet: ${sheetName} | Row: ${r + 1}${datesRaw ? ` | Dates: ${datesRaw}` : ''}${vehRaw ? ` | Raw Vehicle: ${vehRaw}` : ''}`,
      color: getColorForClient(finalCompany),
      ratePerDay,
      totalAmount: totalAmount > 0 ? totalAmount : null,
      paymentStatus: totalAmount > 0 ? 'PAID' : 'UNPAID',
    });
    sheetCount++;
  }
  perSheetCounts[sheetName] = sheetCount;
}

console.log('=== PARSED UPDATED SHEETS SUMMARY ===');
for (const s of TARGET_SHEETS) {
  console.log(` - ${s}: ${perSheetCounts[s] || 0} bookings`);
}
console.log(`Total updated-sheet bookings: ${extracted.length}`);

// Sample Dec 26 & Jan 27 verification
console.log('\n=== SAMPLE DEC 26 & JAN 27 PARSED BOOKINGS ===');
extracted
  .filter((b) => b.sheetName === 'Dec 26' || b.sheetName === 'Jan 27')
  .slice(0, 15)
  .forEach((b) => {
    console.log(` [${b.sheetName}] ${b.company} | ${b.startDate.slice(0, 10)} -> ${b.endDate.slice(0, 10)} | ${b.vehicleId} | ${b.driverName}`);
  });

// Build Customer map (deterministic UUID matching build_fleet_customers.js)
const customerMap = new Map();
for (const b of extracted) {
  let raw = (b.company || '').replace(/\s+/g, ' ').trim();
  if (!raw || /^\d{1,5}$/.test(raw)) continue;
  const key = raw.toLowerCase();
  if (!customerMap.has(key)) {
    const hash = crypto.createHash('md5').update('fleet_customer_' + key).digest('hex');
    const uuid = `${hash.slice(0, 8)}-${hash.slice(8, 12)}-4${hash.slice(13, 16)}-a${hash.slice(17, 20)}-${hash.slice(20, 32)}`;
    customerMap.set(key, { id: uuid, name: raw });
  }
}

// Generate Transactional SQL
const sql = [];
sql.push('-- Surgical Bus Schedule Sync for Updated Sheets (Sep 26 - Apr 27)');
sql.push('BEGIN;');

// 1. Ensure master vehicles exist
for (const v of masterVehicles) {
  const id = `veh-${slugify(v.name)}`;
  sql.push(`INSERT INTO vehicles (id, name, "registrationNo", type, capacity, notes, "isActive", "createdAt", "updatedAt") VALUES (${escapeSql(id)}, ${escapeSql(v.name)}, ${escapeSql(v.reg)}, ${escapeSql(v.type)}::"VehicleType", ${v.capacity}, ${escapeSql(v.notes)}, true, NOW(), NOW()) ON CONFLICT (id) DO NOTHING;`);
}

// 2. Delete ONLY previously imported rows from the 7 updated sheets (never touch manual bookings or invoice/quote-linked rows)
const likeClauses = TARGET_SHEETS.map((s) => `notes LIKE ${escapeSql(`Sheet: ${s} |%`)}`).join('\n   OR ');
sql.push(`
DELETE FROM fleet_bookings
WHERE id LIKE 'flt-%'
  AND "invoiceId" IS NULL
  AND "quoteId" IS NULL
  AND (
    ${likeClauses}
  );
`.trim());

// 3. Upsert customer records for any new clients in updated sheets
for (const [, cust] of customerMap.entries()) {
  sql.push(`INSERT INTO customers (id, "firstName", "lastName", email, phone, tags, status, "createdAt", "updatedAt") VALUES (${escapeSql(cust.id)}, ${escapeSql(cust.name)}, '', NULL, '0200000000', ARRAY['fleet']::text[], 'ACTIVE', NOW(), NOW()) ON CONFLICT (id) DO UPDATE SET tags = CASE WHEN 'fleet' = ANY(customers.tags) THEN customers.tags ELSE array_append(customers.tags, 'fleet') END, "updatedAt" = NOW();`);
}

// 4. Insert updated bookings with customerId linked
for (const b of extracted) {
  const custKey = (b.company || '').replace(/\s+/g, ' ').trim().toLowerCase();
  const cust = customerMap.get(custKey);
  sql.push(`INSERT INTO fleet_bookings (id, company, destination, "startDate", "endDate", "vehicleId", "driverName", "driverId", "departTime", notes, color, "ratePerDay", "totalAmount", currency, "customerId", "paymentStatus", "createdAt", "updatedAt") VALUES (${escapeSql(b.id)}, ${escapeSql(b.company)}, ${escapeSql(b.destination)}, ${escapeSql(b.startDate)}::timestamp, ${escapeSql(b.endDate)}::timestamp, ${escapeSql(b.vehicleId)}, ${escapeSql(b.driverName)}, ${escapeSql(b.driverId)}, ${escapeSql(b.departTime)}, ${escapeSql(b.notes)}, ${escapeSql(b.color)}, ${b.ratePerDay !== null ? b.ratePerDay : 'NULL'}, ${b.totalAmount !== null ? b.totalAmount : 'NULL'}, 'GHS', ${escapeSql(cust ? cust.id : null)}, ${escapeSql(b.paymentStatus)}, NOW(), NOW()) ON CONFLICT (id) DO UPDATE SET company = EXCLUDED.company, destination = EXCLUDED.destination, "startDate" = EXCLUDED."startDate", "endDate" = EXCLUDED."endDate", "vehicleId" = EXCLUDED."vehicleId", "driverName" = EXCLUDED."driverName", "driverId" = EXCLUDED."driverId", "departTime" = EXCLUDED."departTime", notes = EXCLUDED.notes, color = EXCLUDED.color, "ratePerDay" = EXCLUDED."ratePerDay", "totalAmount" = EXCLUDED."totalAmount", "customerId" = COALESCE(fleet_bookings."customerId", EXCLUDED."customerId"), "paymentStatus" = EXCLUDED."paymentStatus", "updatedAt" = NOW();`);
}

sql.push('COMMIT;');

const outPath = path.join(__dirname, 'sync_updated_fleet_sheets.sql');
fs.writeFileSync(outPath, sql.join('\n'), 'utf8');
console.log(`\nGenerated SQL sync file: ${outPath} (${sql.length} statements)`);
