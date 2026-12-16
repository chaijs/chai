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

  describe('built-in objects', function () {
    it('compares regular expressions instead of matching any of them', function () {
      expect({a: /x/g}).to.containSubset({a: /x/g});
      expect({a: /x/}).to.not.containSubset({a: /y/});
      expect({a: /x/g}).to.not.containSubset({a: /x/i});
      expect({a: {}}).to.not.containSubset({a: /x/});
    });

    it('compares errors instead of matching any of them', function () {
      expect({a: new Error('x')}).to.containSubset({a: new Error('x')});
      expect({a: new Error('x')}).to.not.containSubset({a: new Error('y')});
      expect({a: new Error('x')}).to.not.containSubset({
        a: new TypeError('x')
      });
    });

    it('requires subset Map entries to be present', function () {
      expect({
        a: new Map([
          [1, 2],
          [3, 4]
        ])
      }).to.containSubset({a: new Map([[1, 2]])});
      expect({a: new Map([[1, 2]])}).to.not.containSubset({
        a: new Map([[1, 3]])
      });
      expect({a: new Map([[1, 2]])}).to.not.containSubset({
        a: new Map([[2, 2]])
      });
      expect({a: {}}).to.not.containSubset({a: new Map([[1, 2]])});
      expect({
        a: new Map([[{id: 1}, {name: 'Alice', age: 30}]])
      }).to.containSubset({a: new Map([[{id: 1}, {name: 'Alice'}]])});
    });

    it('requires subset Set members to be present', function () {
      expect({a: new Set([1, 2, 3])}).to.containSubset({a: new Set([2])});
      expect({a: new Set([1])}).to.not.containSubset({a: new Set([2])});
      expect({a: [1]}).to.not.containSubset({a: new Set([1])});
      expect({
        a: new Set([{name: 'Alice', age: 30}])
      }).to.containSubset({a: new Set([{name: 'Alice'}])});
    });

    it('compares typed arrays and wrappers by value', function () {
      expect({a: new Uint8Array([1])}).to.containSubset({
        a: new Uint8Array([1])
      });
      expect({a: new Uint8Array([1])}).to.not.containSubset({
        a: new Uint8Array([2])
      });
      expect({a: new Uint8Array([1])}).to.not.containSubset({
        a: new Int8Array([1])
      });
      expect({a: new Number(1)}).to.not.containSubset({a: new Number(2)});
    });

    it('matches NaN values', function () {
      expect({a: NaN}).to.containSubset({a: NaN});
      expect([NaN]).to.containSubset([NaN]);
      expect(NaN).to.containSubset(NaN);
      expect({a: 1}).to.not.containSubset({a: NaN});
    });

    it('matches the same function value instead of calling it', function () {
      var fn = function () {
        return false;
      };
      expect({a: fn}).to.containSubset({a: fn});
    });

    it('uses the custom message argument', function () {
      err(function () {
        expect({a: 1}).to.containSubset({b: 2}, 'blah');
      }, 'blah: expected { a: 1 } to contain subset { b: 2 }');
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
