import argon2 from 'argon2';

const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_LENGTH = 128;

export const PASSWORD_HASH_OPTIONS = Object.freeze({
  type: argon2.argon2id,
  memoryCost: 65536,
  timeCost: 3,
  parallelism: 1,
});

const validatePlainPassword = (plainPassword) => {
  if (typeof plainPassword !== 'string') {
    throw new TypeError('Password must be a string');
  }
  if (plainPassword.length < MIN_PASSWORD_LENGTH || plainPassword.length > MAX_PASSWORD_LENGTH) {
    throw new RangeError(
      `Password length must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`
    );
  }
};

/**
 * Hash a plaintext credential using Argon2id with OWASP-recommended parameters.
 * Does not persist anything; caller stores the returned hash in a user repository.
 * @param {string} plainPassword
 * @returns {Promise<string>}
 */
export const hashPassword = async (plainPassword) => {
  validatePlainPassword(plainPassword);
  return argon2.hash(plainPassword, PASSWORD_HASH_OPTIONS);
};

/**
 * Verify a plaintext password against a stored Argon2id hash cleanly.
 * Returns false rather than throwing on malformed hashes.
 * @param {string} storedHash
 * @param {string} plainPassword
 * @returns {Promise<boolean>}
 */
export const verifyPassword = async (storedHash, plainPassword) => {
  if (
    typeof storedHash !== 'string' ||
    !storedHash.startsWith('$argon2id$') ||
    typeof plainPassword !== 'string' ||
    plainPassword.length === 0
  ) {
    return false;
  }

  try {
    return await argon2.verify(storedHash, plainPassword);
  } catch {
    return false;
  }
};

/**
 * Determine whether a stored hash should be upgraded to current cost parameters on next login.
 * @param {string} storedHash
 * @returns {boolean}
 */
export const needsRehash = (storedHash) => {
  if (typeof storedHash !== 'string' || !storedHash.startsWith('$argon2id$')) {
    return true;
  }

  try {
    return argon2.needsRehash(storedHash, PASSWORD_HASH_OPTIONS);
  } catch {
    return true;
  }
};
