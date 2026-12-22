const { expect } = require('chai');
const deepMerge = require('./deep-merge');

describe('deepMerge', () => {
  it('should merge nested objects', () => {
    const obj = { a: { b: 1 } };
    const source = { a: { c: 2 } };
    deepMerge(obj, source);
    expect(obj).to.deep.equal({ a: { b: 1, c: 2 } });
  });

  it('should merge arrays by index', () => {
    const obj = { a: [1] };
    const source = { a: [2, 3] };
    deepMerge(obj, source);
    expect(obj.a).to.deep.equal([2, 3]);
  });

  it('should not overwrite with undefined', () => {
    const obj = { a: 1 };
    const source = { a: undefined };
    deepMerge(obj, source);
    expect(obj.a).to.equal(1);
  });

  it('should overwrite with null', () => {
    const obj = { a: 1 };
    const source = { a: null };
    deepMerge(obj, source);
    expect(obj.a).to.be.null;
  });

  it('should merge multiple sources', () => {
    const obj = { a: 1 };
    const s1 = { b: 2 };
    const s2 = { c: 3 };
    deepMerge(obj, s1, s2);
    expect(obj).to.deep.equal({ a: 1, b: 2, c: 3 });
  });

  it('should return the same object', () => {
    const obj = { a: 1 };
    const result = deepMerge(obj, { b: 2 });
    expect(result).to.equal(obj);
  });

  it('should deep copy nested objects', () => {
    const obj = { a: {} };
    const source = { a: { b: {} } };
    deepMerge(obj, source);
    expect(obj.a.b).to.not.equal(source.a.b);
  });

  it('should handle non-object destination', () => {
    const obj = { a: 1 };
    const source = { a: { b: 2 } };
    deepMerge(obj, source);
    expect(obj.a).to.deep.equal({ b: 2 });
  });

  it('should handle array as destination for object source', () => {
    const obj = { a: [1] };
    const source = { a: { b: 2 } };
    deepMerge(obj, source);
    expect(obj.a).to.deep.equal({ b: 2 });
  });

  it('should handle non-array as destination for array source', () => {
    const obj = { a: { b: 1 } };
    const source = { a: [2] };
    deepMerge(obj, source);
    expect(obj.a).to.deep.equal([2]);
  });

  it('should handle non-plain object source for plain object destination', () => {
    const obj = { a: { b: 1 } };
    const date = new Date();
    const source = { a: date };
    deepMerge(obj, source);
    expect(obj.a).to.equal(date);
  });

  it('should handle multiple sources, some of which are null or primitives', () => {
    const obj = { a: 1 };
    deepMerge(obj, null, 123, { b: 2 });
    expect(obj).to.deep.equal({ a: 1, b: 2 });
  });

  it('should handle primitive destination', () => {
    const obj = 1;
    const source = { a: 2 };
    const result = deepMerge(obj, source);
    expect(result).to.equal(1);
  });

  it('should protect against prototype pollution', () => {
    const obj = {};
    const source = JSON.parse('{"__proto__":{"polluted":true},"constructor":{"prototype":{"polluted":true}}}');
    deepMerge(obj, source);
    expect({}.polluted).to.be.undefined;
    expect(obj.polluted).to.be.undefined;
  });
});
