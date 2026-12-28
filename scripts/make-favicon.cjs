/*
 * Сборка public/favicon.ico из public/favicon-32.png.
 *
 * Браузеры и поисковики отдельно запрашивают /favicon.ico: без файла в
 * отчётах индексирования висит 404, а в закладках и выдаче — серая иконка.
 * Формат .ico с PNG-данными внутри поддерживается всеми браузерами, поэтому
 * переписываем картинку в контейнер ICONDIR + ICONDIRENTRY.
 *
 * Запускается перед сборкой (npm run build), чтобы файл не держать в git
 * бинарником и не забыть обновить при смене логотипа.
 */
const fs = require('fs');
const path = require('path');

const PUBLIC = path.join(__dirname, '..', 'public');
const source = path.join(PUBLIC, 'favicon-32.png');
const target = path.join(PUBLIC, 'favicon.ico');

if (!fs.existsSync(source)) {
  console.error('Нет public/favicon-32.png — favicon.ico не собран');
  process.exit(1);
}

const src = fs.readFileSync(source);
const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const start = src.indexOf(PNG_SIG);
if (start < 0) {
  console.error('В favicon-32.png нет PNG-данных');
  process.exit(1);
}

const png = src.subarray(start);
const w = png.readUInt32BE(16);
const h = png.readUInt32BE(20);

const header = Buffer.alloc(6);
header.writeUInt16LE(0, 0);
header.writeUInt16LE(1, 2); // 1 = иконка
header.writeUInt16LE(1, 4); // одно изображение

const entry = Buffer.alloc(16);
entry.writeUInt8(w >= 256 ? 0 : w, 0);
entry.writeUInt8(h >= 256 ? 0 : h, 1);
entry.writeUInt8(0, 2); // палитра
entry.writeUInt8(0, 3); // резерв
entry.writeUInt16LE(1, 4); // плоскость
entry.writeUInt16LE(32, 6); // глубина цвета
entry.writeUInt32LE(png.length, 8);
entry.writeUInt32LE(22, 12); // смещение данных

fs.writeFileSync(target, Buffer.concat([header, entry, png]));
console.log(`favicon.ico: ${w}×${h}, ${fs.statSync(target).size} байт`);
