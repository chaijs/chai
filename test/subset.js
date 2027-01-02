import * as chai from '../index.js';
import {globalErr as err} from './bootstrap/index.js';

describe('containsSubset', function () {
  const {assert, expect} = chai;
  const should = chai.Should();

  describe('plain object', function () {
    var testedObject = {
      a: 'b',
      c: 'd'
    };

    it('distinguishes a missing property from a present undefined value', function () {
      expect({}).to.not.containSubset({missing: undefined});
      expect({missing: undefined}).to.containSubset({missing: undefined});
      expect(Object.create({missing: undefined})).to.containSubset({missing: undefined});
      expect(Object.create(null)).to.not.containSubset({missing: undefined});
    });

    it('compares symbol keys', function () {
      const sym = Symbol('sym');
      expect({[sym]: 1, a: 2}).to.containSubset({[sym]: 1});
      expect({a: 2}).to.not.containSubset({[sym]: 1});
      expect({[sym]: 1}).to.not.containSubset({[sym]: 2});
      expect({nested: {[sym]: 1}}).to.containSubset({nested: {[sym]: 1}});
      expect({nested: {}}).to.not.containSubset({nested: {[sym]: 1}});
    });

    it('fails when an undefined-valued property is missing', function () {
      err(function () {
        expect({}).to.containSubset({missing: undefined});
      }, 'expected {} to contain subset { missing: undefined }');
    });

    it('requires undefined-valued properties in nested objects and array members', function () {
      expect({nested: {}}).to.not.containSubset({nested: {missing: undefined}});
      expect([{}]).to.not.containSubset([{missing: undefined}]);
      expect({nested: {missing: undefined}}).to.containSubset({nested: {missing: undefined}});
      expect([{missing: undefined}]).to.containSubset([{missing: undefined}]);
    });

    it('does not run a property predicate when the property is missing', function () {
      var calls = 0;
      expect({}).to.not.containSubset({missing: function () { calls++; return true; }});
      expect(calls).to.equal(0);
    });

    it('should pass for smaller object', function () {
      expect(testedObject).to.containSubset({
        a: 'b'
      });
    });

    it('should pass for same object', function () {
      expect(testedObject).to.containSubset({
        a: 'b',
        c: 'd'
      });
    });

    it('should pass for similar, but not the same object', function () {
      expect(testedObject).to.not.containSubset({
        a: 'notB',
        c: 'd'
      });
    });
  });

  describe('complex object', function () {
    var testedObject = {
      a: 'b',
      c: 'd',
      e: {
        foo: 'bar',
        baz: {
          qux: 'quux'
        }
      }
    };

    it('should pass for smaller object', function () {
      expect(testedObject).to.containSubset({
        a: 'b',
        e: {
          foo: 'bar'
        }
      });
    });

    it('should pass for smaller object', function () {
      expect(testedObject).to.containSubset({
        e: {
          foo: 'bar',
          baz: {
            qux: 'quux'
          }
        }
      });
    });

    it('should pass for same object', function () {
      expect(testedObject).to.containSubset({
        a: 'b',
        c: 'd',
        e: {
          foo: 'bar',
          baz: {
            qux: 'quux'
          }
        }
      });
    });

    it('should pass for similar, but not the same object', function () {
      expect(testedObject).to.not.containSubset({
        e: {
          foo: 'bar',
          baz: {
            qux: 'notAQuux'
          }
        }
      });
    });

    it('should fail if comparing when comparing objects to dates', function () {
      expect(testedObject).to.not.containSubset({
        e: new Date()
      });
    });
  });

  describe('circular objects', function () {
    var object = {};

    before(function () {
      object.arr = [object, object];
      object.arr.push(object.arr);
      object.obj = object;
    });

    it('should contain subdocument', function () {
      expect(object).to.containSubset({
        arr: [{arr: []}, {arr: []}, [{arr: []}, {arr: []}]]
      });
    });

    it('should not contain similar object', function () {
      expect(object).to.not.containSubset({
        arr: [{arr: ['just random field']}, {arr: []}, [{arr: []}, {arr: []}]]
      });
    });

    it('should pass when a child points back to its parent', function () {
      const folder = {name: 'reports', expanded: true};
      folder.files = [{name: 'totals.csv', parent: folder, size: 42}];

      const subset = {name: 'reports'};
      subset.files = [{name: 'totals.csv', parent: subset}];

      expect(folder).to.containSubset(subset);
    });

    it('should fail when a mismatch follows a cyclic parent reference', function () {
      const folder = {name: 'reports', expanded: true};
      folder.files = [{name: 'totals.csv', parent: folder, size: 42}];

      const subset = {name: 'reports'};
      subset.files = [{name: 'totals.csv', parent: subset, size: 7}];

      expect(folder).to.not.containSubset(subset);
    });

    it('should fail when a cyclic parent points to a different object', function () {
      const folder = {name: 'reports', expanded: true};
      folder.files = [{name: 'totals.csv', parent: folder, size: 42}];

      const other = {name: 'archive'};
      other.files = [{name: 'totals.csv', parent: other}];

      expect(folder).to.not.containSubset(other);
    });

    it('should pass when cyclic arrays point back to themselves', function () {
      const actual = [];
      actual.push({name: 'node', list: actual});

      const expected = [];
      expected.push({name: 'node', list: expected});

      expect(actual).to.containSubset(expected);
    });
  });

  describe('object with compare function', function () {
    it('should pass when function returns true', function () {
      expect({a: 5}).to.containSubset({a: (a) => a});
    });

    it('should fail when function returns false', function () {
      expect({a: 5}).to.not.containSubset({a: (a) => !a});
    });

    it('should pass for function with no arguments', function () {
      expect({a: 5}).to.containSubset({a: () => true});
    });
  });

  describe('comparison of non objects', function () {
    it('should fail if actual subset is null', function () {
      expect(null).to.not.containSubset({a: 1});
    });

    it('should fail if expected subset is not a object', function () {
      expect({a: 1}).to.not.containSubset(null);
    });

    it('should not fail for same non-object (string) variables', function () {
      expect('string').to.containSubset('string');
    });
  });

  describe('assert style of test', function () {
    it('should find subset', function () {
      assert.containsSubset({a: 1, b: 2}, {a: 1});
      assert.containSubset({a: 1, b: 2}, {a: 1});
    });

    it('negated assert style should function', function () {
      assert.doesNotContainSubset({a: 1, b: 2}, {a: 3});
    });
  });

  describe('should style of test', function () {
    const objectA = {a: 1, b: 2};

    it('should find subset', function () {
      objectA.should.containSubset({a: 1});
    });

    it('negated should style should function', function () {
      objectA.should.not.containSubset({a: 3});
    });
  });

  describe('comparison of dates', function () {
    it('should pass for the same date', function () {
      expect(new Date('2015-11-30')).to.containSubset(new Date('2015-11-30'));
    });

    it('should pass for the same date if nested', function () {
      expect({a: new Date('2015-11-30')}).to.containSubset({
        a: new Date('2015-11-30')
      });
    });

    it('should fail for a different date', function () {
      expect(new Date('2015-11-30')).to.not.containSubset(
        new Date('2012-02-22')
      );
    });

    it('should fail for a different date if nested', function () {
      expect({a: new Date('2015-11-30')}).to.not.containSubset({
        a: new Date('2012-02-22')
      });
    });

    it('should fail for invalid expected date', function () {
      expect(new Date('2015-11-30')).to.not.containSubset(
        new Date('not valid date')
      );
    });

    it('should fail for invalid actual date', function () {
      expect(new Date('not valid actual date')).to.not.containSubset(
        new Date('not valid expected date')
      );
    });
  });

  describe('comparison of built-ins', function () {
    it('compares regular expressions', function () {
      expect({a: /b/}).to.containSubset({a: /b/});
      expect({a: /b/}).to.not.containSubset({a: /c/});
      expect({a: /b/g}).to.not.containSubset({a: /b/});
      expect(/b/).to.not.containSubset(/c/);
    });

    it('compares maps', function () {
      expect({a: new Map([[1, 2]])}).to.containSubset({a: new Map([[1, 2]])});
      expect({a: new Map([[1, 2]])}).to.not.containSubset({
        a: new Map([[1, 3]])
      });
    });

    it('compares sets', function () {
      expect({a: new Set([1])}).to.containSubset({a: new Set([1])});
      expect({a: new Set([1])}).to.not.containSubset({a: new Set([2])});
    });

    it('compares errors', function () {
      expect({a: new Error('x')}).to.containSubset({a: new Error('x')});
      expect({a: new Error('x')}).to.not.containSubset({a: new Error('y')});
    });

    it('compares boxed primitives', function () {
      expect({a: new String('x')}).to.containSubset({a: new String('x')});
      expect({a: new String('xy')}).to.not.containSubset({
        a: new String('x')
      });
    });

    it('fails when the actual value is a plain object', function () {
      expect({a: {}}).to.not.containSubset({a: /b/});
      expect({a: {}}).to.not.containSubset({a: new Map()});
    });
  });

  describe('cyclic objects', () => {
    it('should pass', () => {
      const child = {};
      const parent = {
        children: [child]
      };
      child.parent = parent;

      const myObject = {
        a: 1,
        b: 'two',
        c: parent
      };
      expect(myObject).to.containSubset({
        a: 1,
        c: parent
      });
    });
  });
});
