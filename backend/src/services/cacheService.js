const store = new Map();
exports.get = (k) => {
  const v = store.get(k);
  if (!v) return null;
  if (v.exp < Date.now()) { store.delete(k); return null; }
  return v.data;
};
exports.set = (k, data, ttlMs = 60000) => store.set(k, { data, exp: Date.now() + ttlMs });
exports.del = (k) => store.delete(k);
