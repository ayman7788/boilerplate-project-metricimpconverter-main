const analyser = require('./assertion-analyser');
const EventEmitter = require('events').EventEmitter;

const Mocha = require('mocha');
const mocha = new Mocha();
const fs = require('fs');
const path = require('path');

const emitter = new EventEmitter();

const unitTestPath = path.join(__dirname, 'tests', '1_unit-tests.js');
const functionalTestPath = path.join(__dirname, 'tests', '2_functional-tests.js');

if (fs.existsSync(unitTestPath)) {
  mocha.addFile(unitTestPath);
}
if (fs.existsSync(functionalTestPath)) {
  mocha.addFile(functionalTestPath);
}

emitter.run = function () {
  let tests = [];
  let context = '';
  const separator = ' -> ';

  try {
    const runner = mocha
      .ui('tdd')
      .run()
      .on('test end', function (test) {
        let body = test.body.replace(/\/\/.*\n/g, '');
        body = body.replace(/\/\*[\s\S]*?\*\//g, '');
        body = body.replace(/\s+/g, ' ');
        const obj = {
          title: test.title,
          context: context.slice(0, -separator.length),
          state: test.state,
          assertions: analyser(body),
        };
        tests.push(obj);
      })
      .on('end', function () {
        emitter.report = tests;
        emitter.emit('done', tests);
      })
      .on('suite', function (s) {
        context += s.title + separator;
      })
      .on('suite end', function (s) {
        context = context.slice(0, -(s.title.length + separator.length));
      });
  } catch (e) {
    throw e;
  }
  return emitter;
};

module.exports = emitter;
