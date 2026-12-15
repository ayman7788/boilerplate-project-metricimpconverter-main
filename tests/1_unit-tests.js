'use strict';

const chai = require('chai');
const assert = chai.assert;
const path = require('path');
const ConvertHandler = require(path.join(process.cwd(), 'controllers', 'convertHandler.js'));

const convertHandler = new ConvertHandler();

suite('Unit Tests', function () {
  test('Whole number input', function () {
    assert.strictEqual(convertHandler.getNum('32L'), 32);
  });

  test('Decimal number input', function () {
    assert.strictEqual(convertHandler.getNum('3.2kg'), 3.2);
  });

  test('Fractional input', function () {
    assert.strictEqual(convertHandler.getNum('1/2km'), 0.5);
  });

  test('Fractional input with a decimal', function () {
    assert.approximately(convertHandler.getNum('5.4/3lbs'), 1.8, 0.0001);
  });

  test('Error on double-fraction', function () {
    assert.isNull(convertHandler.getNum('3/2/3kg'));
  });

  test('Default to 1 when no numerical input is provided', function () {
    assert.strictEqual(convertHandler.getNum('kg'), 1);
  });

  test('Read each valid input unit', function () {
    const units = ['gal', 'l', 'mi', 'km', 'lbs', 'kg', 'GAL', 'L', 'MI', 'KM', 'LBS', 'KG'];
    units.forEach((u) => {
      const expected = u.toLowerCase() === 'l' ? 'L' : u.toLowerCase();
      assert.strictEqual(convertHandler.getUnit('10' + u), expected);
    });
  });

  test('Error for an invalid input unit', function () {
    assert.isNull(convertHandler.getUnit('32g'));
  });

  test('Return the correct return unit for each valid input unit', function () {
    assert.strictEqual(convertHandler.getReturnUnit('gal'), 'L');
    assert.strictEqual(convertHandler.getReturnUnit('L'), 'gal');
    assert.strictEqual(convertHandler.getReturnUnit('mi'), 'km');
    assert.strictEqual(convertHandler.getReturnUnit('km'), 'mi');
    assert.strictEqual(convertHandler.getReturnUnit('lbs'), 'kg');
    assert.strictEqual(convertHandler.getReturnUnit('kg'), 'lbs');
  });

  test('Return the spelled-out string unit for each valid input unit', function () {
    assert.strictEqual(convertHandler.spellOutUnit('gal'), 'gallons');
    assert.strictEqual(convertHandler.spellOutUnit('L'), 'liters');
    assert.strictEqual(convertHandler.spellOutUnit('mi'), 'miles');
    assert.strictEqual(convertHandler.spellOutUnit('km'), 'kilometers');
    assert.strictEqual(convertHandler.spellOutUnit('lbs'), 'pounds');
    assert.strictEqual(convertHandler.spellOutUnit('kg'), 'kilograms');
  });

  test('Convert gal to L', function () {
    assert.strictEqual(convertHandler.convert(4, 'gal'), 15.14164);
  });

  test('Convert L to gal', function () {
    assert.strictEqual(convertHandler.convert(15.14164, 'L'), 4);
  });

  test('Convert mi to km', function () {
    assert.strictEqual(convertHandler.convert(1, 'mi'), 1.60934);
  });

  test('Convert km to mi', function () {
    assert.strictEqual(convertHandler.convert(1.60934, 'km'), 1);
  });

  test('Convert lbs to kg', function () {
    assert.strictEqual(convertHandler.convert(1, 'lbs'), 0.45359);
  });

  test('Convert kg to lbs', function () {
    assert.approximately(convertHandler.convert(1, 'kg'), 2.20462, 0.0001);
  });
});
