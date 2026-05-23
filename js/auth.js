// ─── Arty-one · Auth Layer ───────────────────────────────────────────────────
// Depends on data.js being loaded first.

const Auth = (() => {

  function getCurrentUser() {
    return Data.getSession();
  }

  function login(email, password) {
    if (!email || !password) {
      return { success: false, error: 'Please enter your email and password.' };
    }
    const user = Data.getUserByEmail(email);
    if (!user) {
      return { success: false, error: 'No account found with that email.' };
    }
    if (user.password !== password) {
      return { success: false, error: 'Incorrect password. Please try again.' };
    }
    Data.setSession(user);
    return { success: true, user };
  }

  function register(name, email, password) {
    if (!name || !email || !password) {
      return { success: false, error: 'Please fill in all fields.' };
    }
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters.' };
    }
    const existing = Data.getUserByEmail(email);
    if (existing) {
      return { success: false, error: 'An account with that email already exists.' };
    }
    const user = Data.createUser({ name, email, password });
    Data.setSession(user);
    return { success: true, user };
  }

  function logout() {
    Data.clearSession();
    window.location.href = 'login.html';
  }

  function requireAuth() {
    const user = getCurrentUser();
    if (!user) {
      window.location.href = 'login.html';
      return null;
    }
    return user;
  }

  return { getCurrentUser, login, register, logout, requireAuth };
})();
