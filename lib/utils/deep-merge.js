function isPlainObject(value) {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const proto = Object.getPrototypeOf(value);
  return proto === null || proto === Object.prototype;
}

function deepMerge(object, ...sources) {
  if (object === null || typeof object !== 'object') {
    return object;
  }

  for (const source of sources) {
    if (source === null || typeof source !== 'object') {
      continue;
    }

    for (const key of Object.keys(source)) {
      if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
        continue;
      }

      const sourceValue = source[key];
      const destValue = object[key];

      if (Array.isArray(sourceValue)) {
        if (!Array.isArray(destValue)) {
          object[key] = deepClone(sourceValue);
        } else {
          deepMerge(destValue, sourceValue);
        }
      } else if (isPlainObject(sourceValue)) {
        if (!isPlainObject(destValue)) {
          object[key] = deepClone(sourceValue);
        } else {
          deepMerge(destValue, sourceValue);
        }
      } else {
        if (sourceValue !== undefined) {
          object[key] = sourceValue;
        }
      }
    }
  }
  return object;
}

function deepClone(value) {
  if (Array.isArray(value)) {
    return value.map(item => deepClone(item));
  }
  if (isPlainObject(value)) {
    const clone = {};
    for (const key of Object.keys(value)) {
      clone[key] = deepClone(value[key]);
    }
    return clone;
  }
  return value;
}

module.exports = deepMerge;
