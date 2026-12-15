'use strict';

const cors = require('cors');
const fs = require('fs');
const runner = require('../test-runner');

module.exports = function (app) {
  app.route('/app-info').get(function (req, res) {
    let hs = Object.keys(res._headers || {})
      .filter((h) => !h.match(/^access-control-\w+/i))
      .reduce((acc, h) => {
        acc[h] = res._headers[h];
        return acc;
      }, {});
    res.json({ headers: hs, node: process.version });
  });

  app.route('/_api/app-info').get(function (req, res) {
    res.json({ status: 'ok' });
  });

  app
    .route('/_api/get-tests')
    .get(
      cors(),
      function (req, res, next) {
        if (process.env.NODE_ENV === 'test') return next();
        res.json({ status: 'unavailable' });
      },
      function (req, res, next) {
        if (!runner.report) return next();
        res.json(testFilter(runner.report, req.query.type, req.query.n));
      },
      function (req, res) {
        runner.on('done', function (report) {
          process.nextTick(() =>
            res.json(testFilter(report, req.query.type, req.query.n))
          );
        });
      }
    );

  app.route('/_api/package.json').get(function (req, res, next) {
    fs.readFile(__dirname + '/../package.json', function (err, data) {
      if (err) return next(err);
      res.type('txt').send(data.toString());
    });
  });
};

function testFilter(tests, type, n) {
  let out;
  switch (type) {
    case 'unit':
      out = tests.filter((t) => t.context.match(/Unit Tests/));
      break;
    case 'functional':
      out = tests.filter((t) => t.context.match(/Functional Tests/));
      break;
    default:
      out = tests;
  }
  if (n !== undefined) {
    return out[n] || out;
  }
  return out;
}
