const ACCOUNT_KEY = 'omar_shop_account';
const USERS_KEY = 'omar_shop_users';
const SESSION_KEY = 'omar_shop_unlocked';
const SESSION_USER_KEY = 'omar_shop_current_user';

export const DEFAULT_PERMISSIONS = {
  dashboard: true,
  loans: true,
  customers: true,
  supplies: true,  products: true,
  sales: true,  reports: true,
  settings: false,
  userManagement: false,
  dataManagement: false,
  tillShifts: false,
  stockReceiving: false,
  inventoryAdjustments: false,
};

export const ADMIN_PERMISSIONS = Object.fromEntries(
  Object.keys(DEFAULT_PERMISSIONS).map((permission) => [permission, true]),
);

export const CASHIER_PERMISSIONS = {
  ...DEFAULT_PERMISSIONS,
  dashboard: true,
  loans: true,
  customers: true,
  supplies: false,
  reports: false,
  tillShifts: true,
};

export const USER_ROLES = ['Admin', 'Staff', 'Cashier'];

const normalizeRole = (role) => USER_ROLES.includes(role) ? role : 'Staff';

const bytesToBase64 = (bytes) => btoa(String.fromCharCode(...bytes));

const base64ToBytes = (value) => Uint8Array.from(atob(value), (character) => character.charCodeAt(0));

const randomSalt = () => {
  const salt = new Uint8Array(16);
  window.crypto.getRandomValues(salt);
  return salt;
};

const hashPin = async (pin, salt, iterations = 120000) => {
  const encoder = new TextEncoder();
  const keyMaterial = await window.crypto.subtle.importKey(
    'raw',
    encoder.encode(pin),
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const derived = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  return bytesToBase64(new Uint8Array(derived));
};

export const getAccount = () => {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNT_KEY) || 'null');
  } catch {
    return null;
  }
};

export const hasAccount = () => Boolean(getAccount());

export const getUsers = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(USERS_KEY) || 'null');
    if (Array.isArray(saved) && saved.length) return saved;
  } catch {
    // Invalid stored data is repaired below.
  }

  const account = getAccount();
  if (!account) return [];
  const admin = {
    id: account.ownerId || 'admin',
    name: account.ownerName || 'Admin',
    role: 'Admin',
    permissions: { ...ADMIN_PERMISSIONS },
    salt: account.salt,
    pinHash: account.pinHash,
    iterations: account.iterations || 120000,
    createdAt: account.createdAt || new Date().toISOString(),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([admin]));
  return [admin];
};

export const getCurrentUser = () => {
  const id = sessionStorage.getItem(SESSION_USER_KEY);
  return getUsers().find((user) => user.id === id) || null;
};

export const hasPermission = (permission) => {
  const user = getCurrentUser();
  return Boolean(user?.role === 'Admin' || user?.permissions?.[permission]);
};

export const isUnlocked = () => {
  const account = getAccount();
  return Boolean(account && sessionStorage.getItem(SESSION_KEY) === 'true' && getCurrentUser());
};

export const unlockSession = (userId) => {
  sessionStorage.setItem(SESSION_KEY, 'true');
  sessionStorage.setItem(SESSION_USER_KEY, userId || getUsers()[0]?.id || 'admin');
};

export const lockSession = () => {
  sessionStorage.removeItem(SESSION_KEY);
  sessionStorage.removeItem(SESSION_USER_KEY);
};

export const createAccount = async ({ ownerName, shopName, pin }) => {
  const normalizedPin = String(pin);
  if (!/^\d{4,8}$/.test(normalizedPin)) {
    throw new Error('PIN must contain 4 to 8 digits.');
  }

  const salt = randomSalt();
  const account = {
    ownerName: ownerName.trim(),
    shopName: shopName.trim(),
    ownerId: 'admin',
    salt: bytesToBase64(salt),
    pinHash: await hashPin(normalizedPin, salt),
    iterations: 120000,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(ACCOUNT_KEY, JSON.stringify(account));
  localStorage.removeItem(USERS_KEY);
  getUsers();
  unlockSession('admin');
  return account;
};

export const verifyPin = async (pin, userId) => {
  const user = userId ? getUsers().find((item) => item.id === userId) : getUsers()[0];
  if (!user?.salt || !user?.pinHash) return false;
  const candidate = await hashPin(String(pin), base64ToBytes(user.salt), user.iterations || 120000);
  return candidate === user.pinHash;
};

export const createUser = async ({ name, role = 'Staff', permissions = DEFAULT_PERMISSIONS, pin }) => {
  if (!name?.trim()) throw new Error('Enter a user name.');
  if (!/^\d{4,8}$/.test(String(pin))) throw new Error('PIN must contain 4 to 8 digits.');
  const users = getUsers();
  if (users.some((user) => user.name.toLowerCase() === name.trim().toLowerCase())) {
    throw new Error('A user with this name already exists.');
  }
  const salt = randomSalt();
  const normalizedRole = normalizeRole(role);
  const user = {
    id: `user-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim(),
    role: normalizedRole,
    permissions: normalizedRole === 'Admin'
      ? { ...ADMIN_PERMISSIONS }
      : normalizedRole === 'Cashier'
        ? { ...CASHIER_PERMISSIONS }
        : { ...DEFAULT_PERMISSIONS, ...permissions },
    salt: bytesToBase64(salt),
    pinHash: await hashPin(String(pin), salt),
    iterations: 120000,
    createdAt: new Date().toISOString(),
  };
  localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
  return user;
};

export const updateUser = async (userId, { name, role, permissions, newPin = '' }) => {
  const users = getUsers();
  const index = users.findIndex((user) => user.id === userId);
  if (index < 0) throw new Error('User not found.');
  if (name?.trim() && users.some((user) => user.id !== userId && user.name.toLowerCase() === name.trim().toLowerCase())) {
    throw new Error('A user with this name already exists.');
  }
  let updated = { ...users[index] };
  if (name?.trim()) updated.name = name.trim();
  if (role) updated.role = normalizeRole(role);
  updated.permissions = updated.role === 'Admin'
    ? { ...ADMIN_PERMISSIONS }
    : updated.role === 'Cashier'
      ? { ...CASHIER_PERMISSIONS, ...permissions }
      : { ...DEFAULT_PERMISSIONS, ...permissions };
  if (newPin) {
    if (!/^\d{4,8}$/.test(String(newPin))) throw new Error('PIN must contain 4 to 8 digits.');
    const salt = randomSalt();
    updated.salt = bytesToBase64(salt);
    updated.pinHash = await hashPin(String(newPin), salt);
    updated.iterations = 120000;
  }
  users[index] = updated;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return updated;
};

export const deleteUser = (userId) => {
  const users = getUsers();
  if (users.length <= 1) throw new Error('The shop must keep at least one user.');
  if (users.find((user) => user.id === userId)?.role === 'Admin' && users.filter((user) => user.role === 'Admin').length <= 1) {
    throw new Error('The shop must keep at least one Admin.');
  }
  localStorage.setItem(USERS_KEY, JSON.stringify(users.filter((user) => user.id !== userId)));
};

export const changePin = async (currentPin, newPin) => {
  const currentUser = getCurrentUser();
  if (!currentUser || !(await verifyPin(currentPin, currentUser.id))) {
    throw new Error('The current PIN is incorrect.');
  }
  if (!/^\d{4,8}$/.test(String(newPin))) {
    throw new Error('New PIN must contain 4 to 8 digits.');
  }

  await updateUser(currentUser.id, { newPin });
  if (currentUser.id === 'admin') {
    const account = getAccount();
    const updatedAccount = { ...account, ...getUsers().find((user) => user.id === 'admin') };
    localStorage.setItem(ACCOUNT_KEY, JSON.stringify(updatedAccount));
  }
  return getCurrentUser();
};
