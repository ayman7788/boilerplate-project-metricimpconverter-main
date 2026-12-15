'use strict';

const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const runner = require('./test-runner');
const app = express();

app.use(cors({ origin: '*' }));
app.use('/public', express.static(path.join(process.cwd(), 'public')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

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

app.get('/api/convert', function (req, res) {
  const input = req.query.input;
  const initNum = parseNum(input);
  const initUnit = parseUnit(input);

  if (initNum === null && initUnit === null) {
    return res.send('invalid number and unit');
  }
  if (initNum === null) {
    return res.send('invalid number');
  }
  if (initUnit === null) {
    return res.send('invalid unit');
  }

  const key = initUnit.toLowerCase();
  const info = unitMap[key];
  const returnNum = Number((info.type === 'mul' ? initNum * info.factor : initNum / info.factor).toFixed(5));
  const returnUnit = info.returnUnit;
  const initSpell = info.spell;
  const returnSpell = unitMap[returnUnit.toLowerCase()].spell;
  const string = `${initNum} ${initSpell} converts to ${returnNum} ${returnSpell}`;

  return res.json({
    initNum,
    initUnit,
    returnNum,
    returnUnit,
    string
  });
});

app.get('/', function (req, res) {
  res.sendFile(path.join(process.cwd(), 'views', 'index.html'));
});

app.get('/_api/get-tests', function (req, res) {
  if (process.env.NODE_ENV !== 'test') {
    return res.json({ status: 'unavailable' });
  }

  function sendReport() {
    res.json({
      report: runner.report || [],
      error: runner.error || null
    });
  }

  if (runner.report) {
    return sendReport();
  }

  const timer = setTimeout(sendReport, 8000);
  runner.once('done', function () {
    clearTimeout(timer);
    sendReport();
  });

  if (!runner._started) {
    runner._started = true;
    try {
      runner.run();
    } catch (e) {
      runner.error = e.message || String(e);
      clearTimeout(timer);
      sendReport();
    }
  }
});

app.use(function (req, res) {
  res.status(404).type('text').send('Not Found');
});

const port = process.env.PORT || 3000;
if (!process.env.VERCEL) {
  app.listen(port, function () {
    console.log('Listening on port ' + port);
    if (process.env.NODE_ENV === 'test') {
      console.log('Running Tests...');
      try {
        runner.run();
      } catch (e) {
        console.log('Tests are not valid:');
        console.error(e);
      }
    }
  });
} else if (process.env.NODE_ENV === 'test' && !runner._started) {
  runner._started = true;
  try {
    runner.run();
  } catch (e) {
    console.error(e);
  }
}

module.exports = app;
