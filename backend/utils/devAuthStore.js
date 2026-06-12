const bcrypt = require('bcryptjs');

const users = new Map();

const sanitizeUser = (user) => {
  const { passwordHash, ...safeUser } = user;
  return safeUser;
};

const createUser = async ({ name, email, password, phone }) => {
  const normalizedEmail = email.toLowerCase();
  if (users.has(normalizedEmail)) {
    const error = new Error('Email already registered');
    error.statusCode = 400;
    throw error;
  }

  const now = new Date();
  const user = {
    _id: `dev_${Date.now()}_${Math.random().toString(36).slice(2)}`,
    name,
    email: normalizedEmail,
    phone,
    passwordHash: await bcrypt.hash(password, 10),
    createdAt: now,
    updatedAt: now
  };

  users.set(normalizedEmail, user);
  return sanitizeUser(user);
};

const findByEmail = (email) => {
  return users.get(email.toLowerCase()) || null;
};

const findById = (userId) => {
  for (const user of users.values()) {
    if (user._id === userId) {
      return sanitizeUser(user);
    }
  }
  return null;
};

const validateLogin = async ({ email, password }) => {
  const user = findByEmail(email);
  if (!user) return null;

  const isValid = await bcrypt.compare(password, user.passwordHash);
  return isValid ? sanitizeUser(user) : null;
};

const seedDemoUser = async () => {
  if (!users.has('hire-me@anshumat.org')) {
    await createUser({
      name: 'Demo User',
      email: 'hire-me@anshumat.org',
      password: 'HireMe@2025!',
      phone: '9999999999'
    });
  }
};

module.exports = {
  createUser,
  findById,
  validateLogin,
  seedDemoUser
};
