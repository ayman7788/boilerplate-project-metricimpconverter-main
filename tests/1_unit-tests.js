const chai = require('chai');
let assert = chai.assert;
const ConvertHandler = require('../controllers/convertHandler.js');

let convertHandler = new ConvertHandler();

suite('Unit Tests', function () {
  test('Whole number input', function (done) {
    assert.strictEqual(convertHandler.getNum('32L'), 32);
    done();
  });

  test('Decimal number input', function (done) {
    assert.strictEqual(convertHandler.getNum('3.2L'), 3.2);
    done();
  });

  test('Fractional input', function (done) {
    assert.strictEqual(convertHandler.getNum('1/2L'), 0.5);
    done();
  });

  test('Fractional input with decimal', function (done) {
    assert.strictEqual(convertHandler.getNum('5.4/3L'), 1.8);
    done();
  });

  test('Double fraction error', function (done) {
    assert.isNull(convertHandler.getNum('3/2/3L'));
    done();
  });

  test('Default number 1 when omitted', function (done) {
    assert.strictEqual(convertHandler.getNum('kg'), 1);
    done();
  });

  test('Read valid input units', function (done) {
    const units = ['gal', 'l', 'mi', 'km', 'lbs', 'kg', 'GAL', 'L', 'MI', 'KM', 'LBS', 'KG'];
    units.forEach((u) => {
      assert.isNotNull(convertHandler.getUnit('5' + u));
    });
    done();
  });

  test('Invalid unit error', function (done) {
    assert.isNull(convertHandler.getUnit('32g'));
    done();
  });

  test('Return unit for valid input unit', function (done) {
    assert.strictEqual(convertHandler.getReturnUnit('gal'), 'L');
    assert.strictEqual(convertHandler.getReturnUnit('L'), 'gal');
    assert.strictEqual(convertHandler.getReturnUnit('mi'), 'km');
    assert.strictEqual(convertHandler.getReturnUnit('km'), 'mi');
    assert.strictEqual(convertHandler.getReturnUnit('lbs'), 'kg');
    assert.strictEqual(convertHandler.getReturnUnit('kg'), 'lbs');
    done();
  });

  test('Spelled-out unit string', function (done) {
    assert.strictEqual(convertHandler.spellOutUnit('gal'), 'gallons');
    assert.strictEqual(convertHandler.spellOutUnit('L'), 'liters');
    assert.strictEqual(convertHandler.spellOutUnit('mi'), 'miles');
    assert.strictEqual(convertHandler.spellOutUnit('km'), 'kilometers');
    assert.strictEqual(convertHandler.spellOutUnit('lbs'), 'pounds');
    assert.strictEqual(convertHandler.spellOutUnit('kg'), 'kilograms');
    done();
  });

  test('Convert gal to L', function (done) {
    assert.approximately(convertHandler.convert(1, 'gal'), 3.78541, 0.1);
    done();
  });

  test('Convert L to gal', function (done) {
    assert.approximately(convertHandler.convert(1, 'L'), 0.26417, 0.1);
    done();
  });

  test('Convert mi to km', function (done) {
    assert.approximately(convertHandler.convert(1, 'mi'), 1.60934, 0.1);
    done();
  });

  test('Convert km to mi', function (done) {
    assert.approximately(convertHandler.convert(1, 'km'), 0.62137, 0.1);
    done();
  });

  test('Convert lbs to kg', function (done) {
    assert.approximately(convertHandler.convert(1, 'lbs'), 0.45359, 0.1);
    done();
  });

  test('Convert kg to lbs', function (done) {
    assert.approximately(convertHandler.convert(1, 'kg'), 2.20462, 0.1);
    done();
  });
});
