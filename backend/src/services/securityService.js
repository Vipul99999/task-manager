const commonBreached = new Set(['password', '12345678', 'qwerty123']);

exports.isBreachedPassword = (pwd) => commonBreached.has((pwd || '').toLowerCase());
exports.generateOtp = () => String(Math.floor(100000 + Math.random() * 900000));
