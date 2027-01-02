const databaseKey = 'estoria';
const sessionKey = 'estoria.session';
const passwordIterations = 600000;

// Read the saved Estoria data wihttps://www.gravatar.com/avatar/8a6d314feeca19ab7b7b212d35b07741?s=64&d=robohashthout replacing the existing users.
function getDatabase() {
  const savedData = localStorage.getItem(databaseKey);

  if (savedData === null) {
    return { users: [] };
  }

  let database;
  try {
    database = JSON.parse(savedData);
  } catch {
    throw new Error('Saved account data is invalid.');
  }

  if (!database || typeof database !== 'object') {
    throw new Error('Saved account data has an unexpected format.');
  }

  if (!Array.isArray(database.users)) {
    database.users = [];
  }

  for (let i = 0; i < database.users.length; i++) {
    if (!database.users[i] || typeof database.users[i] !== 'object') {
      throw new Error('Saved account data has an unexpected format.');
    }
  }

  return database;
}

function saveDatabase(database) {
  localStorage.setItem(databaseKey, JSON.stringify(database));
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

function showMessage(form, message) {
  form.querySelector('[data-auth-status]').textContent = message;
}

function makeUniqueId(users) {
  let id;
  let isUsed;

  do {
    id = Math.floor(Math.random() * 900000) + 100000;
    isUsed = false;

    for (let i = 0; i < users.length; i++) {
      if (String(users[i].id) === String(id)) {
        isUsed = true;
        break;
      }
    }
  } while (isUsed);

  return id;
}

function bytesToHex(bytes) {
  let hex = '';

  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }

  return hex;
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2);

  for (let i = 0; i < hex.length; i += 2) {
    bytes[i / 2] = parseInt(hex.substring(i, i + 2), 16);
  }

  return bytes;
}

// PBKDF2 makes the saved password value harder to use if the data is copied.
async function hashPassword(password, salt) {
  if (!window.crypto || !window.crypto.subtle) {
    throw new Error('Please open the site using HTTPS or localhost.');
  }

  const passwordBytes = new TextEncoder().encode(password);
  const key = await window.crypto.subtle.importKey(
    'raw',
    passwordBytes,
    'PBKDF2',
    false,
    ['deriveBits'],
  );
  const hashBytes = await window.crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      hash: 'SHA-256',
      salt: hexToBytes(salt),
      iterations: passwordIterations,
    },
    key,
    256,
  );

  return bytesToHex(new Uint8Array(hashBytes));
}

function createSalt() {
  const randomBytes = window.crypto.getRandomValues(new Uint8Array(16));
  return bytesToHex(randomBytes);
}

function startSession(userId, rememberMe) {
  localStorage.removeItem(sessionKey);
  sessionStorage.removeItem(sessionKey);

  if (rememberMe) {
    localStorage.setItem(sessionKey, userId);
  } else {
    sessionStorage.setItem(sessionKey, userId);
  }
}

function findUserByEmail(users, email) {
  for (let i = 0; i < users.length; i++) {
    if (users[i].email && normalizeEmail(users[i].email) === email) {
      return users[i];
    }
  }

  return null;
}

const signUpForm = document.querySelector('[data-sign-up-form]');
const signInForm = document.querySelector('[data-sign-in-form]');

if (signUpForm) {
  signUpForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!signUpForm.reportValidity()) {
      return;
    }

    const firstName = signUpForm.elements['first-name'].value.trim();
    const lastName = signUpForm.elements['last-name'].value.trim();
    const email = normalizeEmail(signUpForm.elements.email.value);
    const password = signUpForm.elements.password.value;
    const confirmPassword = signUpForm.elements['confirm-password'].value;

    if (firstName === '' || lastName === '') {
      showMessage(signUpForm, 'Please enter your first and last name.');
      return;
    }

    if (password.length < 8 || password.length > 128) {
      showMessage(signUpForm, 'Password must be between 8 and 128 characters.');
      return;
    }

    if (
      !/[a-z]/.test(password) ||
      !/[A-Z]/.test(password) ||
      !/[0-9]/.test(password)
    ) {
      showMessage(
        signUpForm,
        'Use a lowercase letter, an uppercase letter, and a number.',
      );
      return;
    }

    if (password !== confirmPassword) {
      showMessage(signUpForm, 'Passwords do not match.');
      return;
    }

    try {
      const database = getDatabase();

      if (findUserByEmail(database.users, email)) {
        showMessage(signUpForm, 'An account with this email already exists.');
        return;
      }

      const salt = createSalt();
      const passwordHash = await hashPassword(password, salt);
      const newUser = {
        id: makeUniqueId(database.users),
        firstName: firstName,
        lastName: lastName,
        email: email,
        password: {
          algorithm: 'PBKDF2-SHA-256',
          iterations: passwordIterations,
          salt: salt,
          hash: passwordHash,
        },
        subscribed: signUpForm.elements.subscribe.checked,
        createdAt: new Date().toISOString(),
      };

      database.users.push(newUser);
      saveDatabase(database);
      startSession(newUser.id, true);
      window.location.href = './profile.html';
    } catch (error) {
      showMessage(signUpForm, error.message);
    }
  });
}

if (signInForm) {
  signInForm.addEventListener('submit', async function (event) {
    event.preventDefault();

    if (!signInForm.reportValidity()) {
      return;
    }

    const email = normalizeEmail(signInForm.elements.email.value);
    const password = signInForm.elements.password.value;

    try {
      const database = getDatabase();
      const user = findUserByEmail(database.users, email);

      if (
        !user ||
        !user.password ||
        !user.password.salt ||
        !user.password.hash
      ) {
        showMessage(signInForm, 'Email or password is incorrect.');
        return;
      }

      const passwordHash = await hashPassword(password, user.password.salt);

      if (passwordHash !== user.password.hash) {
        showMessage(signInForm, 'Email or password is incorrect.');
        return;
      }

      const rememberMe = signInForm.elements['remember-me'].checked;
      startSession(user.id, rememberMe);
      window.location.href = './profile.html';
    } catch (error) {
      showMessage(signInForm, error.message);
    }
  });
}

const accountName = document.querySelector('[data-account-name]');
if (accountName) {
  let sessionUserId = localStorage.getItem(sessionKey);

  if (!sessionUserId) {
    sessionUserId = sessionStorage.getItem(sessionKey);
  }

  if (sessionUserId) {
    try {
      const database = getDatabase();
      let currentUser = null;

      for (let i = 0; i < database.users.length; i++) {
        if (String(database.users[i].id) === sessionUserId) {
          currentUser = database.users[i];
          break;
        }
      }

      if (currentUser) {
        accountName.textContent = 'Hello, ' + currentUser.firstName;
        document.querySelector('[data-account-email]').textContent =
          currentUser.email;
      } else {
        window.location.href = './sign-in.html';
      }
    } catch {
      window.location.href = './sign-in.html';
    }
  } else {
    window.location.href = './sign-in.html';
  }
}

const signOutButton = document.querySelector('[data-sign-out]');
if (signOutButton) {
  signOutButton.addEventListener('click', function () {
    localStorage.removeItem(sessionKey);
    sessionStorage.removeItem(sessionKey);
    window.location.href = './sign-in.html';
  });
}
