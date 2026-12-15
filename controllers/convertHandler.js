'use strict';

function ConvertHandler() {
  const unitMap = {
    gal: { returnUnit: 'L', spell: 'gallons', factor: 3.78541, type: 'mul' },
    l: { returnUnit: 'gal', spell: 'liters', factor: 3.78541, type: 'div' },
    mi: { returnUnit: 'km', spell: 'miles', factor: 1.60934, type: 'mul' },
    km: { returnUnit: 'mi', spell: 'kilometers', factor: 1.60934, type: 'div' },
    lbs: { returnUnit: 'kg', spell: 'pounds', factor: 0.453592, type: 'mul' },
    kg: { returnUnit: 'lbs', spell: 'kilograms', factor: 0.453592, type: 'div' }
  };

  function parseFraction(str) {
    if (!str.includes('/')) {
      const n = Number(str);
      return Number.isFinite(n) ? n : null;
    }

    const parts = str.split('/');
    if (parts.length !== 2) return null;

    const num = Number(parts[0]);
    const den = Number(parts[1]);

    if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
      return null;
    }

    return num / den;
  }

  this.getNum = function (input) {
    if (!input || typeof input !== 'string') return null;

    const match = input.match(/[a-zA-Z]/);
    const numPart = match ? input.slice(0, match.index) : input;

    if (numPart.trim() === '') return 1;
    if (!/^[0-9./]+$/.test(numPart)) return null;

    return parseFraction(numPart);
  };

  this.getUnit = function (input) {
    if (!input || typeof input !== 'string') return null;

    const match = input.match(/[a-zA-Z]/);
    if (!match) return null;

    const unitPart = input.slice(match.index).toLowerCase();
    if (!Object.prototype.hasOwnProperty.call(unitMap, unitPart)) return null;

    return unitPart === 'l' ? 'L' : unitPart;
  };

  this.getReturnUnit = function (initUnit) {
    if (!initUnit) return null;
    const key = String(initUnit).toLowerCase();
    return unitMap[key] ? unitMap[key].returnUnit : null;
  };

  this.spellOutUnit = function (unit) {
    if (!unit) return null;
    const key = String(unit).toLowerCase();
    return unitMap[key] ? unitMap[key].spell : null;
  };

  this.convert = function (initNum, initUnit) {
    if (initNum === null || initNum === undefined || Number.isNaN(initNum)) {
      return null;
    }
    if (!initUnit) return null;

    const key = String(initUnit).toLowerCase();
    const info = unitMap[key];
    if (!info) return null;

    const raw = info.type === 'mul' ? initNum * info.factor : initNum / info.factor;
    return Number(raw.toFixed(5));
  };

  this.getString = function (initNum, initUnit, returnNum, returnUnit) {
    const initSpell = this.spellOutUnit(initUnit);
    const returnSpell = this.spellOutUnit(returnUnit);
    return `${initNum} ${initSpell} converts to ${returnNum} ${returnSpell}`;
  };
}

module.exports = ConvertHandler;
