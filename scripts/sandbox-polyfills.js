// Prepended to the sandbox document and worker bundles. Android 7.0 ships
// with a Chrome 51 WebView, which lacks these APIs. Plain ES2015 only.
(function () {
  var g = typeof self !== 'undefined' ? self : this;
  if (typeof g.globalThis === 'undefined') g.globalThis = g;

  function define(target, name, value) {
    if (!target[name]) {
      Object.defineProperty(target, name, {value: value, writable: true, configurable: true});
    }
  }

  define(Object, 'entries', function (o) {
    return Object.keys(o).map(function (k) { return [k, o[k]]; });
  });
  define(Object, 'values', function (o) {
    return Object.keys(o).map(function (k) { return o[k]; });
  });
  define(Object, 'fromEntries', function (entries) {
    var out = {};
    Array.from(entries).forEach(function (e) { out[e[0]] = e[1]; });
    return out;
  });
  define(Object, 'getOwnPropertyDescriptors', function (o) {
    var out = {};
    Reflect.ownKeys(o).forEach(function (k) { out[k] = Object.getOwnPropertyDescriptor(o, k); });
    return out;
  });

  function pad(str, length, fill, atStart) {
    str = String(str);
    fill = fill === undefined ? ' ' : String(fill);
    var missing = length - str.length;
    if (missing <= 0 || !fill) return str;
    var padding = fill.repeat(Math.ceil(missing / fill.length)).slice(0, missing);
    return atStart ? padding + str : str + padding;
  }
  define(String.prototype, 'padStart', function (n, f) { return pad(this, n, f, true); });
  define(String.prototype, 'padEnd', function (n, f) { return pad(this, n, f, false); });
  define(String.prototype, 'trimStart', function () { return String(this).replace(/^\s+/, ''); });
  define(String.prototype, 'trimEnd', function () { return String(this).replace(/\s+$/, ''); });
  define(String.prototype, 'replaceAll', function (search, replacement) {
    if (search instanceof RegExp) return String(this).replace(search, replacement);
    var escaped = String(search).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return String(this).replace(new RegExp(escaped, 'g'), replacement);
  });
  define(String.prototype, 'matchAll', function (pattern) {
    var re = pattern instanceof RegExp
      ? new RegExp(pattern.source, pattern.flags)
      : new RegExp(pattern, 'g');
    re.lastIndex = pattern instanceof RegExp ? pattern.lastIndex : 0;
    var str = String(this);
    var matches = [];
    var match;
    while ((match = re.exec(str)) !== null) {
      matches.push(match);
      if (!re.global) break;
      if (match[0] === '') re.lastIndex++;
    }
    return matches[Symbol.iterator]();
  });

  function at(index) {
    var i = Math.trunc(index) || 0;
    if (i < 0) i += this.length;
    return i < 0 || i >= this.length ? undefined : this[i];
  }
  define(Array.prototype, 'at', at);
  define(String.prototype, 'at', at);
  define(Array.prototype, 'flat', function flat(depth) {
    var level = depth === undefined ? 1 : depth;
    return this.reduce(function (out, item) {
      return out.concat(Array.isArray(item) && level > 0 ? flat.call(item, level - 1) : [item]);
    }, []);
  });
  define(Array.prototype, 'flatMap', function (fn, thisArg) {
    return Array.prototype.concat.apply([], this.map(fn, thisArg));
  });

  define(Promise.prototype, 'finally', function (fn) {
    return this.then(
      function (value) { return Promise.resolve(fn()).then(function () { return value; }); },
      function (error) { return Promise.resolve(fn()).then(function () { throw error; }); });
  });
  define(Promise, 'allSettled', function (items) {
    return Promise.all(Array.from(items, function (item) {
      return Promise.resolve(item).then(
        function (value) { return {status: 'fulfilled', value: value}; },
        function (reason) { return {status: 'rejected', reason: reason}; });
    }));
  });
  if (!g.queueMicrotask) {
    g.queueMicrotask = function (fn) { Promise.resolve().then(fn); };
  }

  // AbortController arrived in Chrome 66.
  if (!g.AbortController) {
    var AbortSignal = function () {
      this.aborted = false;
      this.reason = undefined;
      this.onabort = null;
      this._listeners = [];
    };
    AbortSignal.prototype.addEventListener = function (type, fn) {
      if (type === 'abort' && this._listeners.indexOf(fn) < 0) this._listeners.push(fn);
    };
    AbortSignal.prototype.removeEventListener = function (type, fn) {
      this._listeners = this._listeners.filter(function (l) { return l !== fn; });
    };
    AbortSignal.prototype.throwIfAborted = function () {
      if (this.aborted) throw this.reason;
    };
    g.AbortSignal = AbortSignal;
    g.AbortController = function () { this.signal = new AbortSignal(); };
    g.AbortController.prototype.abort = function (reason) {
      var signal = this.signal;
      if (signal.aborted) return;
      signal.aborted = true;
      signal.reason = reason !== undefined ? reason : new Error('Aborted');
      var event = {type: 'abort', target: signal};
      if (signal.onabort) signal.onabort(event);
      signal._listeners.slice().forEach(function (l) { l.call(signal, event); });
    };
  }
})();
