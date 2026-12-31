import vm from 'node:vm';
import * as chai from '../index.js';

const {assert} = chai;
const vmContext = {assert};
vm.createContext(vmContext);

/**
 * Run the code in a virtual context
 *
 * @param {string} code Code to run
 */
function runCodeInVm(code) {
  vm.runInContext(code, vmContext);
}

describe('node virtual machines', function () {
  it('matches a date from another realm with the same timestamp', function () {
    const actual = vm.runInContext('new Date(100)', vmContext);
    assert.containsSubset([actual], [new Date(100)]);
  });

  it('rejects a different date in a subset from another realm', function () {
    const expected = vm.runInContext('({created: new Date(100)})', vmContext);
    assert.doesNotContainSubset({created: new Date(200)}, expected);
    assert.doesNotContainSubset({created: {}}, expected);
  });

  it('recognizes a date with an explicit Date tag from another realm', function () {
    const date = vm.runInContext('new Date(100)', vmContext);
    date[Symbol.toStringTag] = 'Date';
    assert.containsSubset(date, new Date(100));
    assert.doesNotContainSubset(new Date(200), date);
  });

  it('throws', function() {
    const shouldNotThrow = [
      `assert.throws(function() { throw ''; }, /^$/);`,
      `assert.throws(function() { throw new Error('bleepbloop'); });`,
      `assert.throws(function() { throw new Error(''); });`,
      `assert.throws(function() { throw new Error('swoosh'); }, /swoosh/);`
    ];

    for (const code of shouldNotThrow) {
      assert.doesNotThrow(
        () => {
          runCodeInVm(code);
        }
      );
    }
  });
});
