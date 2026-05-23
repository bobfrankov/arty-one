// ─── Arty-one · Data Layer ──────────────────────────────────────────────────
// All persistence via localStorage.
// Keys: arty_users, arty_artworks, arty_current_user

const Data = (() => {

  // ── helpers ────────────────────────────────────────────────────────────────
  function uid() {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }

  function safeSet(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      if (e.name === 'QuotaExceededError' || e.code === 22) {
        alert('⚠️  Your browser storage is almost full. Try deleting some artworks or clearing old data before saving more.');
      }
      return false;
    }
  }

  function safeGet(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  // ── slug generation ────────────────────────────────────────────────────────
  function generateSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .trim()
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .slice(0, 60) + '-' + uid().slice(0, 6);
  }

  // ── artwork URL (works on file:// and http://) ─────────────────────────────
  function getArtworkUrl(artwork) {
    const base = window.location.href.replace(/\/[^/]*$/, '/');
    return base + 'artwork.html?id=' + artwork.id;
  }

  // ── users ──────────────────────────────────────────────────────────────────
  function getUsers() {
    return safeGet('arty_users') || [];
  }

  function saveUsers(users) {
    return safeSet('arty_users', users);
  }

  function getUser(id) {
    return getUsers().find(u => u.id === id) || null;
  }

  function getUserByEmail(email) {
    return getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()) || null;
  }

  function updateUser(id, updates) {
    const users = getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    users[idx] = { ...users[idx], ...updates };
    return saveUsers(users);
  }

  function createUser(data) {
    const users = getUsers();
    const user = {
      id: uid(),
      name: data.name,
      email: data.email,
      password: data.password,
      bio: '',
      location: '',
      website: '',
      instagram: '',
      photo: null,
      createdAt: new Date().toISOString(),
    };
    users.push(user);
    saveUsers(users);
    return user;
  }

  // ── artworks ───────────────────────────────────────────────────────────────
  function getArtworks() {
    return safeGet('arty_artworks') || [];
  }

  function saveArtworks(artworks) {
    return safeSet('arty_artworks', artworks);
  }

  function getArtwork(id) {
    return getArtworks().find(a => a.id === id) || null;
  }

  function getArtworksByArtist(artistId) {
    return getArtworks().filter(a => a.artistId === artistId);
  }

  function saveArtwork(artwork) {
    const artworks = getArtworks();
    const idx = artworks.findIndex(a => a.id === artwork.id);
    if (idx === -1) {
      artworks.push(artwork);
    } else {
      artworks[idx] = artwork;
    }
    return saveArtworks(artworks);
  }

  function deleteArtwork(id) {
    const artworks = getArtworks().filter(a => a.id !== id);
    return saveArtworks(artworks);
  }

  function createArtwork(artistId, data) {
    const artwork = {
      id: uid(),
      slug: generateSlug(data.title),
      artistId,
      title: data.title || 'Untitled',
      medium: data.medium || '',
      dimensions: data.dimensions || '',
      year: data.year || '',
      price: data.price || '',
      description: data.description || '',
      available: data.available !== undefined ? data.available : true,
      image: data.image || null,
      createdAt: new Date().toISOString(),
    };
    saveArtwork(artwork);
    return artwork;
  }

  // ── session ────────────────────────────────────────────────────────────────
  function getSession() {
    return safeGet('arty_current_user');
  }

  function setSession(user) {
    // Never store password in session
    const { password, ...safe } = user;
    return safeSet('arty_current_user', safe);
  }

  function clearSession() {
    localStorage.removeItem('arty_current_user');
  }

  // ── public API ─────────────────────────────────────────────────────────────
  return {
    uid,
    generateSlug,
    getArtworkUrl,
    // users
    getUsers, saveUsers, getUser, getUserByEmail, updateUser, createUser,
    // artworks
    getArtworks, saveArtworks, getArtwork, getArtworksByArtist,
    saveArtwork, deleteArtwork, createArtwork,
    // session
    getSession, setSession, clearSession,
  };
})();
