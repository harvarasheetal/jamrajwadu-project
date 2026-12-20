import { useEffect, useMemo, useState } from 'react';
import './App.css';

const API_URL = 'http://localhost:5008/api';

const categories = [
  { name: 'Electronics', icon: '⌁', image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?auto=format&fit=crop&w=700&q=85' },
  { name: 'Vehicles', icon: '▰', image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=700&q=85' },
  { name: 'Furniture', icon: '◫', image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=700&q=85' },
  { name: 'Fashion', icon: '♢', image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=700&q=85' },
  { name: 'Books', icon: '▤', image: 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&w=700&q=85' },
  { name: 'Sports', icon: '●', image: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?auto=format&fit=crop&w=700&q=85' },
  { name: 'Food', icon: '◒', image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=700&q=85' },
  { name: 'Medical', icon: '+', image: 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=700&q=85' },
  { name: 'Farming', icon: '♧', image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=85' },
  { name: 'Industries', icon: '▦', image: 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee827?auto=format&fit=crop&w=700&q=85' },
  { name: 'Education', icon: '▣', image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=700&q=85' },
];

const heroSlides = [
  {
    kicker: 'Your neighborhood marketplace',
    headline: 'Good finds.',
    highlight: 'Great new stories.',
    description: 'Discover pre-loved favorites and useful finds from people in your community.',
    action: 'Explore listings',
    label: 'A better kind of find',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=90',
  },
  {
    kicker: 'Make room for something new',
    headline: 'Loved before.',
    highlight: 'Ready for you.',
    description: 'Give quality items another life and find something that fits yours.',
    action: 'Browse furniture',
    label: 'Thoughtful finds nearby',
    image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1000&q=90',
  },
  {
    kicker: 'Find your everyday favorite',
    headline: 'A little style.',
    highlight: 'A lot of value.',
    description: 'Explore unique pieces and practical picks from local sellers.',
    action: 'Explore fashion',
    label: 'Find your own style',
    image: 'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1000&q=90',
  },
  {
    kicker: 'Your next adventure starts here',
    headline: 'Find the gear.',
    highlight: 'Make it yours.',
    description: 'Browse useful gear and great discoveries from your community.',
    action: 'See what is new',
    label: 'Ready for the next ride',
    image: 'https://images.unsplash.com/photo-1558981806-ec527fa84c39?auto=format&fit=crop&w=1000&q=90',
  },
];

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4 4" />
    </svg>
  );
}

function HeartIcon({ filled }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={filled ? 'heart-filled' : ''}>
      <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8z" />
    </svg>
  );
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(price);
}

function App() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [showAllCategories, setShowAllCategories] = useState(false);
  const [favorites, setFavorites] = useState([]);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [notification, setNotification] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [sellOpen, setSellOpen] = useState(false);
  const [sellLoading, setSellLoading] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [accountView, setAccountView] = useState('');
  const [myListings, setMyListings] = useState([]);
  const [accountLoading, setAccountLoading] = useState(false);
  const [accountError, setAccountError] = useState('');
  const [apiListings, setApiListings] = useState([]);
  const [activeHeroSlide, setActiveHeroSlide] = useState(0);
  const [listingsLoading, setListingsLoading] = useState(true);
  const [listingsError, setListingsError] = useState('');

  const loadListings = () => {
    setListingsLoading(true);
    setListingsError('');
    fetch(`${API_URL}/products/recent`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load listings.');
        setApiListings(data.products || []);
      })
      .catch((error) => {
        setApiListings([]);
        setListingsError(error.message);
      })
      .finally(() => setListingsLoading(false));
  };

  useEffect(() => {
    const token = localStorage.getItem('easysell_token');
    if (token) {
      fetch(`${API_URL}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      })
        .then((response) => response.ok ? response.json() : Promise.reject())
        .then((data) => {
          setIsLoggedIn(true);
          setCurrentUser(data.user);
        })
        .catch(() => {
          localStorage.removeItem('easysell_token');
        });
    }

    fetch(`${API_URL}/products/recent`)
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Unable to load listings.');
        setApiListings(data.products || []);
      })
      .catch((error) => {
        setApiListings([]);
        setListingsError(error.message);
      })
      .finally(() => setListingsLoading(false));
  }, []);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;

    const intervalId = window.setInterval(() => {
      setActiveHeroSlide((currentSlide) => (currentSlide + 1) % heroSlides.length);
    }, 5000);

    return () => window.clearInterval(intervalId);
  }, []);

  const filteredListings = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return apiListings.map((listing) => ({
      id: listing._id,
      title: listing.title,
      category: listing.category,
      price: listing.price,
      location: listing.city,
      time: listing.createdAt
        ? new Date(listing.createdAt).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
        : 'Recently',
      condition: 'For sale',
      image: listing.images?.[0]
        ? `${listing.images[0].startsWith('http') ? '' : 'http://localhost:5008'}${listing.images[0]}`
        : '',
    })).filter((listing) => {
      const matchesCategory = category === 'All' || listing.category === category;
      const matchesQuery =
        !normalizedQuery ||
        listing.title.toLowerCase().includes(normalizedQuery) ||
        listing.category.toLowerCase().includes(normalizedQuery) ||
        listing.location.toLowerCase().includes(normalizedQuery);
      return matchesCategory && matchesQuery;
    });
  }, [query, category, apiListings]);

  const toggleFavorite = (id) => {
    if (!isLoggedIn) {
      setAuthMode('login');
      setAuthOpen(true);
      return;
    }

    setFavorites((current) =>
      current.includes(id) ? current.filter((favoriteId) => favoriteId !== id) : [...current, id],
    );
  };

  const openAuth = (mode = 'login') => {
    setAuthMode(mode);
    setAuthOpen(true);
  };

  const openAccountView = async (view) => {
    setAccountMenuOpen(false);
    setAccountView(view);
    setAccountError('');
    if (view !== 'dashboard') return;

    setAccountLoading(true);
    try {
      const response = await fetch(`${API_URL}/products/my-listings`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('easysell_token')}` },
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to load your dashboard.');
      setMyListings(data.listings || []);
    } catch (error) {
      setAccountError(error.message);
    } finally {
      setAccountLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('easysell_token');
    setIsLoggedIn(false);
    setCurrentUser(null);
    setFavorites([]);
    setAccountMenuOpen(false);
    setAccountView('');
    setNotification('You have been logged out.');
  };

  const handleSell = () => {
    if (!isLoggedIn) {
      openAuth('register');
      return;
    }
    setSellOpen(true);
  };

  const handleAuthSubmit = async (event) => {
    event.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const form = new FormData(event.currentTarget);
    const email = form.get('email');
    const password = form.get('password');

    try {
      if (authMode === 'register') {
        const response = await fetch(`${API_URL}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: form.get('name'),
            email,
            password,
            mobile: form.get('mobile'),
          }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Registration failed');

        setAuthMode('login');
        setNotification('Account created. Please log in.');
      } else {
        const response = await fetch(`${API_URL}/auth/login-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password }),
        });
        const data = await response.json();
        if (!response.ok) throw new Error(data.message || 'Login failed');

        localStorage.setItem('easysell_token', data.token);
        setCurrentUser(data.user);
        setIsLoggedIn(true);
        setAuthOpen(false);
        setNotification(`Welcome back, ${data.user.name.split(' ')[0]}.`);
      }
    } catch (error) {
      setAuthError(error.message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSellSubmit = async (event) => {
    event.preventDefault();
    setSellLoading(true);

    const form = event.currentTarget;
    const formData = new FormData(form);
    const token = localStorage.getItem('easysell_token');

    try {
      const response = await fetch(`${API_URL}/products`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || 'Unable to create listing');

      setSellOpen(false);
      setNotification(data.message || 'Listing created successfully.');
      form.reset();

      loadListings();
    } catch (error) {
      setNotification(error.message);
    } finally {
      setSellLoading(false);
    }
  };

  return (
    <div className="app">
      <div className="topbar">
        <div className="topbar-inner">
          <nav className="topbar-links" aria-label="Information">
            <a href="#about">About</a>
            <a href="#contact">Contact</a>
            <a href="#privacy">Privacy Policy</a>
          </nav>
          <span className="topbar-message">Good finds are always close to home</span>
          <a className="topbar-help" href="#contact">Need help?</a>
        </div>
      </div>

      <header className="navbar">
        <a className="brand" href="#top" aria-label="Jamrajwadu home">
          <span className="brand-mark">J</span>
          <span>Jamrajwadu</span>
        </a>

        <form className="search-bar navbar-search" onSubmit={(event) => event.preventDefault()}>
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search products or categories"
            aria-label="Search listings"
          />
          <button type="submit" onClick={() => setCategory('All')} aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <div className="nav-actions">
          <button className="icon-button" type="button" aria-label="View favorites">
            <HeartIcon filled={favorites.length > 0} />
            {favorites.length > 0 && <span className="favorite-count">{favorites.length}</span>}
          </button>
          {isLoggedIn ? (
            <div className="account-menu">
              <button
                className="account-toggle"
                type="button"
                aria-expanded={accountMenuOpen}
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <span className="account-avatar">{currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
                <span>{currentUser?.name?.split(' ')[0] || 'Account'}</span>
                <span className="account-chevron">⌄</span>
              </button>
              {accountMenuOpen && (
                <div className="account-dropdown">
                  <button type="button" onClick={() => openAccountView('profile')}>My profile</button>
                  <button type="button" onClick={() => openAccountView('dashboard')}>Dashboard</button>
                  <button type="button" onClick={handleLogout}>Log out</button>
                </div>
              )}
            </div>
          ) : (
            <button className="button button-ghost" type="button" onClick={() => openAuth('login')}>Log in</button>
          )}
          <button className="button button-primary" type="button" onClick={handleSell}>Sell an item</button>
        </div>
      </header>

      <main id="top">
        <section className="hero-banner" id="about">
          <div
            className="hero-slides"
            style={{ transform: `translateX(-${activeHeroSlide * 25}%)` }}
          >
            {heroSlides.map((slide, index) => (
              <article className={`hero-slide hero-slide-${index + 1}`} key={slide.headline}>
                <div className="hero-banner-copy">
                  <p className="hero-kicker">{slide.kicker}</p>
                  <h1>{slide.headline}<br /><span>{slide.highlight}</span></h1>
                  <p className="hero-banner-description">{slide.description}</p>
                  <a className="hero-cta" href="#listings">
                    {slide.action} <span aria-hidden="true">→</span>
                  </a>
                </div>
                <div className="hero-banner-art" aria-hidden="true">
                  <div className="hero-art-glow" />
                  <img src={slide.image} alt="" />
                  <span className="hero-art-label">{slide.label}</span>
                </div>
              </article>
            ))}
          </div>
          <div className="hero-pagination" role="group" aria-label="Featured slides">
            {heroSlides.map((slide, index) => (
              <button
                type="button"
                key={slide.headline}
                className={index === activeHeroSlide ? 'selected' : ''}
                aria-label={`Show featured slide ${index + 1}`}
                aria-pressed={index === activeHeroSlide}
                onClick={() => setActiveHeroSlide(index)}
              />
            ))}
          </div>
        </section>

        <section className="section category-section" id="categories">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Find something you love</p>
              <h2>Best categories</h2>
            </div>
            <button
              type="button"
              className="text-button"
              aria-expanded={showAllCategories}
              onClick={() => {
                setCategory('All');
                setShowAllCategories((showAll) => !showAll);
              }}
            >
              {showAllCategories ? 'Show fewer categories ↑' : 'View all categories →'}
            </button>
          </div>

          <div className={`category-grid ${showAllCategories ? 'expanded' : 'collapsed'}`}>
            {(showAllCategories ? categories : categories.slice(0, 6)).map((item) => (
              <button
                type="button"
                className={category === item.name ? 'category-card active' : 'category-card'}
                key={item.name}
                onClick={() => setCategory(category === item.name ? 'All' : item.name)}
              >
                <span className="category-image">
                  <img src={item.image} alt="" loading="lazy" />
                </span>
                <span className="category-label">
                  <span className="category-icon">{item.icon}</span>
                  <strong>{item.name}</strong>
                </span>
              </button>
            ))}
          </div>
        </section>

        <section className="section listings-section" id="listings">
          <div className="section-heading">
            <div>
              <p className="eyebrow">Fresh finds</p>
              <h2>Recently listed</h2>
            </div>
            <button type="button" className="text-button" onClick={() => { setQuery(''); setCategory('All'); }}>
              Show everything →
            </button>
          </div>

          {listingsLoading ? (
            <div className="empty-state"><p>Loading approved listings...</p></div>
          ) : listingsError ? (
            <div className="empty-state">
              <h3>Listings are unavailable</h3>
              <p>{listingsError}</p>
              <button type="button" className="button button-primary" onClick={loadListings}>Try again</button>
            </div>
          ) : filteredListings.length > 0 ? (
            <div className="listing-grid">
              {filteredListings.map((listing) => (
                <article className="listing-card" key={listing.id}>
                  <div className="listing-image">
                    <img src={listing.image} alt={listing.title} />
                    <span className="condition-badge">{listing.condition}</span>
                    <button
                      type="button"
                      className={favorites.includes(listing.id) ? 'favorite-button active' : 'favorite-button'}
                      aria-label={favorites.includes(listing.id) ? 'Remove from favorites' : 'Add to favorites'}
                      onClick={() => toggleFavorite(listing.id)}
                    >
                      <HeartIcon filled={favorites.includes(listing.id)} />
                    </button>
                  </div>
                  <div className="listing-details">
                    <p className="listing-category">{listing.category}</p>
                    <h3>{listing.title}</h3>
                    <strong className="listing-price">{formatPrice(listing.price)}</strong>
                    <div className="listing-meta">
                      <span>⌖ {listing.location}</span>
                      <span>{listing.time}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <span>⌕</span>
              <h3>No listings found</h3>
              <p>Try another search or clear the selected category.</p>
              <button type="button" className="button button-primary" onClick={() => { setQuery(''); setCategory('All'); }}>
                Clear filters
              </button>
            </div>
          )}
        </section>

      </main>

      <footer className="footer" id="contact">
        <a className="brand" href="#top">
          <span className="brand-mark">J</span>
          <span>Jamrajwadu</span>
        </a>
        <p>© {new Date().getFullYear()} Jamrajwadu. Buy, sell, repeat.</p>
        <div className="footer-links">
          <a href="#top">Safety</a>
          <a href="#top">Help</a>
          <a href="#privacy" id="privacy">Privacy</a>
        </div>
      </footer>

      {notification && (
        <button className="toast" type="button" onClick={() => setNotification('')} aria-label="Dismiss notification">
          {notification}
          <span>×</span>
        </button>
      )}

      {accountView && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setAccountView('');
        }}>
          <section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-view-title">
            <button className="modal-close" type="button" aria-label="Close" onClick={() => setAccountView('')}>×</button>
            <p className="eyebrow">{accountView === 'profile' ? 'Your account' : 'Seller overview'}</p>
            <h2 id="account-view-title">{accountView === 'profile' ? 'My profile' : 'Dashboard'}</h2>
            <div className="account-tabs" role="tablist" aria-label="Account pages">
              <button
                type="button"
                className={accountView === 'profile' ? 'active' : ''}
                onClick={() => openAccountView('profile')}
              >
                Profile
              </button>
              <button
                type="button"
                className={accountView === 'dashboard' ? 'active' : ''}
                onClick={() => openAccountView('dashboard')}
              >
                Dashboard
              </button>
            </div>

            {accountView === 'profile' ? (
              <div className="profile-details">
                <div className="profile-avatar">{currentUser?.name?.charAt(0)?.toUpperCase() || 'U'}</div>
                <div><span>Name</span><strong>{currentUser?.name || '—'}</strong></div>
                <div><span>Email</span><strong>{currentUser?.email || '—'}</strong></div>
                <div><span>Mobile</span><strong>{currentUser?.mobile || 'Not provided'}</strong></div>
                <div><span>Account type</span><strong>{currentUser?.role || 'user'}</strong></div>
              </div>
            ) : accountLoading ? (
              <div className="account-message">Loading your listings...</div>
            ) : accountError ? (
              <div className="account-message account-error">{accountError}</div>
            ) : (
              <>
                <div className="dashboard-stats">
                  <div><strong>{myListings.length}</strong><span>Total listings</span></div>
                  <div><strong>{myListings.filter((item) => item.status === 'approved').length}</strong><span>Approved</span></div>
                  <div><strong>{myListings.filter((item) => item.status === 'pending').length}</strong><span>Pending</span></div>
                </div>
                <div className="dashboard-listings">
                  <h3>Your listings</h3>
                  {myListings.length ? myListings.map((item) => (
                    <div className="dashboard-listing" key={item._id}>
                      <span>{item.title}</span>
                      <strong className={`status-${item.status}`}>{item.status}</strong>
                    </div>
                  )) : <p>You have not listed any items yet.</p>}
                </div>
              </>
            )}
          </section>
        </div>
      )}

      {authOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setAuthOpen(false);
        }}>
          <section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title">
            <button className="modal-close" type="button" aria-label="Close" onClick={() => setAuthOpen(false)}>×</button>
            <p className="eyebrow">{authMode === 'login' ? 'Welcome back' : 'Join Jamrajwadu'}</p>
            <h2 id="auth-title">{authMode === 'login' ? 'Log in to continue' : 'Create your account'}</h2>
            <p className="auth-copy">
              {authMode === 'login'
                ? 'Log in to save favorites and sell items safely.'
                : 'Register to start creating listings and selling nearby.'}
            </p>

            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button type="button" className={authMode === 'login' ? 'active' : ''} onClick={() => setAuthMode('login')}>Log in</button>
              <button type="button" className={authMode === 'register' ? 'active' : ''} onClick={() => setAuthMode('register')}>Register</button>
            </div>

            <form className="auth-form" onSubmit={handleAuthSubmit}>
              {authMode === 'register' && (
                <>
                  <label>
                    Full name
                    <input type="text" name="name" placeholder="Your name" required />
                  </label>
                  <label>
                    Mobile number
                    <input type="tel" name="mobile" placeholder="10-digit mobile number" pattern="[0-9]{10}" required />
                  </label>
                </>
              )}
              <label>
                Email address
                <input type="email" name="email" placeholder="you@example.com" required />
              </label>
              <label>
                Password
                <input type="password" name="password" placeholder="At least 8 characters" minLength={8} required />
              </label>
              {authError && <p className="auth-error">{authError}</p>}
              <button type="submit" className="button button-primary auth-submit" disabled={authLoading}>
                {authLoading ? 'Please wait...' : authMode === 'login' ? 'Log in' : 'Create account'}
              </button>
            </form>
          </section>
        </div>
      )}

      {sellOpen && (
        <div className="modal-backdrop" role="presentation" onMouseDown={(event) => {
          if (event.target === event.currentTarget) setSellOpen(false);
        }}>
          <section className="sell-modal" role="dialog" aria-modal="true" aria-labelledby="sell-title">
            <button className="modal-close" type="button" aria-label="Close" onClick={() => setSellOpen(false)}>×</button>
            <p className="eyebrow">Create a listing</p>
            <h2 id="sell-title">Sell an item</h2>
            <form className="sell-form" onSubmit={handleSellSubmit}>
              <label>
                Item title
                <input type="text" name="title" placeholder="What are you selling?" required />
              </label>
              <div className="sell-form-grid">
                <label>
                  Price (₹)
                  <input type="number" name="price" min="0" placeholder="0" required />
                </label>
                <label>
                  Category
                  <select name="category" required>
                    {categories.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
                  </select>
                </label>
              </div>
              <label>
                Description
                <textarea name="description" placeholder="Condition, features, and anything buyers should know" maxLength={1000} required />
              </label>
              <div className="sell-form-grid">
                <label>
                  City
                  <input type="text" name="city" placeholder="Ahmedabad" required />
                </label>
                <label>
                  State
                  <input type="text" name="state" placeholder="Gujarat" required />
                </label>
              </div>
              <label>
                Seller mobile
                <input type="tel" name="sellerMobile" placeholder="10-digit mobile number" pattern="[0-9]{10}" required />
              </label>
              <label>
                Address
                <input type="text" name="sellerAddress" placeholder="Pickup or meeting area" required />
              </label>
              <label>
                Item photos
                <input type="file" name="images" accept="image/*" multiple required />
              </label>
              <button type="submit" className="button button-primary auth-submit" disabled={sellLoading}>
                {sellLoading ? 'Publishing...' : 'Publish listing'}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}

export default App;