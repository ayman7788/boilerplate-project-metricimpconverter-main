'use strict';

const unitMap = {
  gal: { returnUnit: 'L', spell: 'gallons', factor: 3.78541, type: 'mul' },
  l: { returnUnit: 'gal', spell: 'liters', factor: 3.78541, type: 'div' },
  mi: { returnUnit: 'km', spell: 'miles', factor: 1.60934, type: 'mul' },
  km: { returnUnit: 'mi', spell: 'kilometers', factor: 1.60934, type: 'div' },
  lbs: { returnUnit: 'kg', spell: 'pounds', factor: 0.453592, type: 'mul' },
  kg: { returnUnit: 'lbs', spell: 'kilograms', factor: 0.453592, type: 'div' }
};

function parseNum(input) {
  if (!input || typeof input !== 'string') return null;
  const match = input.match(/[a-zA-Z]/);
  const numPart = match ? input.slice(0, match.index) : input;
  if (numPart.trim() === '') return 1;
  if (!/^[0-9./]+$/.test(numPart)) return null;

  if (!numPart.includes('/')) {
    const n = Number(numPart);
    return Number.isFinite(n) ? n : null;
  }

  const parts = numPart.split('/');
  if (parts.length !== 2) return null;
  const num = Number(parts[0]);
  const den = Number(parts[1]);
  if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) return null;
  return num / den;
}

function parseUnit(input) {
  if (!input || typeof input !== 'string') return null;
  const match = input.match(/[a-zA-Z]/);
  if (!match) return null;
  const unitPart = input.slice(match.index).toLowerCase();
  if (!Object.prototype.hasOwnProperty.call(unitMap, unitPart)) return null;
  return unitPart === 'l' ? 'L' : unitPart;
}

module.exports = function (req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');

  let input = req.query && req.query.input;
  if (!input && req.url && req.url.includes('input=')) {
    input = decodeURIComponent(req.url.split('input=')[1].split('&')[0]);
  }

  const initNum = parseNum(input);
  const initUnit = parseUnit(input);

  if (initNum === null && initUnit === null) {
    return res.status(200).send('invalid number and unit');
  }
  if (initNum === null) {
    return res.status(200).send('invalid number');
  }
  if (initUnit === null) {
    return res.status(200).send('invalid unit');
  }

  const key = initUnit.toLowerCase();
  const info = unitMap[key];
  const returnNum = Number((info.type === 'mul' ? initNum * info.factor : initNum / info.factor).toFixed(5));
  const returnUnit = info.returnUnit;
  const initSpell = info.spell;
  const returnSpell = unitMap[returnUnit.toLowerCase()].spell;
  const string = `${initNum} ${initSpell} converts to ${returnNum} ${returnSpell}`;

  return res.status(200).json({
    initNum,
    initUnit,
    returnNum,
    returnUnit,
    string
  });
};
