import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import api from '../api/client';
import { ALL_CATEGORIES, mergeCategories } from '../utils/categories';
import { BANGLA_TRANSLATIONS } from '../utils/translations';

const AppContext = createContext(null);

function safeParse(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getInitialLanguage() {
  const savedLanguage = localStorage.getItem('tp_language');
  if (savedLanguage === 'bn' || savedLanguage === 'en') return savedLanguage;
  const browserLanguages = navigator.languages?.length ? navigator.languages : [navigator.language];
  return browserLanguages.some((language) => language?.toLowerCase().startsWith('bn')) ? 'bn' : 'en';
}

export function AppProvider({ children }) {
  const [theme, setTheme] = useState(() => localStorage.getItem('tp_theme') || 'light');
  const [language, setLanguage] = useState(getInitialLanguage);
  const [user, setUser] = useState(() => safeParse('tp_user', null));
  const [token, setToken] = useState(() => localStorage.getItem('tp_token') || '');
  const [cart, setCart] = useState(() => safeParse('tp_cart', []));
  const [compareList, setCompareList] = useState(() => safeParse('tp_compare', []));
  const [wishlistIds, setWishlistIds] = useState(() => safeParse('tp_wishlist', []));
  const [categories, setCategories] = useState(ALL_CATEGORIES);
  const [cartOpen, setCartOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  // Sync dark mode class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
    localStorage.setItem('tp_theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem('tp_language', language);
  }, [language]);

  useEffect(() => {
    localStorage.setItem('tp_cart', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('tp_compare', JSON.stringify(compareList));
  }, [compareList]);

  useEffect(() => {
    localStorage.setItem('tp_wishlist', JSON.stringify(wishlistIds));
  }, [wishlistIds]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  const t = useCallback(
    (text) => (language === 'bn' ? BANGLA_TRANSLATIONS[text] || text : text),
    [language]
  );

  const refreshCategories = useCallback(async () => {
    const response = await api.get('/store/categories');
    setCategories(mergeCategories(response.data.categories || []));
  }, []);

  useEffect(() => {
    refreshCategories().catch(() => {
      setCategories(ALL_CATEGORIES);
    });
  }, [refreshCategories]);

  // Rehydrate user profile on load if token exists
  useEffect(() => {
    if (!token) return;
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        localStorage.setItem('tp_user', JSON.stringify(res.data.user));
        if (Array.isArray(res.data.user.wishlist)) {
          setWishlistIds(res.data.user.wishlist.map((w) => (typeof w === 'string' ? w : w._id)));
        }
      })
      .catch(() => {
        localStorage.removeItem('tp_token');
        localStorage.removeItem('tp_user');
        setToken('');
        setUser(null);
      });
  }, [token]);

  const toggleTheme = () => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));

  const login = async (email, password) => {
    const res = await api.post('/auth/login', { email, password });
    localStorage.setItem('tp_token', res.data.token);
    localStorage.setItem('tp_user', JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    showToast(`Welcome back, ${res.data.user.name}!`);
    return res.data.user;
  };

  const register = async (payload) => {
    const res = await api.post('/auth/register', payload);
    localStorage.setItem('tp_token', res.data.token);
    localStorage.setItem('tp_user', JSON.stringify(res.data.user));
    setToken(res.data.token);
    setUser(res.data.user);
    showToast(`Account created! Welcome to Business Story BD, ${res.data.user.name}!`);
    return res.data.user;
  };

  const logout = () => {
    localStorage.removeItem('tp_token');
    localStorage.removeItem('tp_user');
    setToken('');
    setUser(null);
    showToast('Signed out successfully', 'info');
  };

  const addToCart = (product, qty = 1, openDrawer = true) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.slug === product.slug);
      if (existing) {
        return prev.map((i) => (i.slug === product.slug ? { ...i, quantity: i.quantity + qty } : i));
      }
      return [
        ...prev,
        {
          product: product._id || product.productId,
          slug: product.slug,
          name: product.name,
          brand: product.brand,
          price: product.price,
          regularPrice: product.regularPrice || product.price,
          image: product.images?.[0] || product.image || '',
          quantity: qty,
        },
      ];
    });
    showToast(`Added "${product.name.slice(0, 36)}..." to cart`);
    if (openDrawer) setCartOpen(true);
  };

  const addManyToCart = (items) => {
    setCart((prev) => {
      let next = [...prev];
      for (const item of items) {
        const idx = next.findIndex((x) => x.slug === item.slug);
        if (idx > -1) {
          next[idx] = { ...next[idx], quantity: next[idx].quantity + (item.quantity || 1) };
        } else {
          next.push({
            product: item._id || item.productId,
            slug: item.slug,
            name: item.name,
            brand: item.brand || '',
            price: item.price,
            regularPrice: item.regularPrice || item.price,
            image: item.images?.[0] || item.image || '',
            quantity: item.quantity || 1,
          });
        }
      }
      return next;
    });
    showToast(`Added ${items.length} PC components to your cart!`);
    setCartOpen(true);
  };

  const updateCartQty = (slug, qty) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.slug !== slug));
    } else {
      setCart((prev) => prev.map((i) => (i.slug === slug ? { ...i, quantity: qty } : i)));
    }
  };

  const removeFromCart = (slug) => {
    setCart((prev) => prev.filter((i) => i.slug !== slug));
  };

  const clearCart = () => setCart([]);

  const addToCompare = (product) => {
    const exists = compareList.some((p) => p.slug === product.slug);
    if (exists) {
      setCompareList((prev) => prev.filter((p) => p.slug !== product.slug));
      showToast('Removed from Compare list', 'info');
      return;
    }
    if (compareList.length >= 4) {
      showToast('You can compare up to 4 products at once', 'error');
      return;
    }
    setCompareList((prev) => [...prev, product]);
    showToast(`Added "${product.name.slice(0, 32)}..." to Compare`);
  };

  const removeFromCompare = (slug) => {
    setCompareList((prev) => prev.filter((p) => p.slug !== slug));
  };

  const clearCompare = () => setCompareList([]);

  const toggleWishlist = async (product) => {
    const id = product._id;
    const isIn = wishlistIds.includes(id);
    setWishlistIds((prev) => (isIn ? prev.filter((x) => x !== id) : [...prev, id]));
    showToast(isIn ? 'Removed from Wishlist' : 'Saved to Wishlist ❤️', isIn ? 'info' : 'success');

    if (token && id) {
      try {
        await api.post(`/auth/wishlist/${id}`);
      } catch {
        // Keep local wishlist smooth
      }
    }
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + i.price * i.quantity, 0);

  return (
    <AppContext.Provider
      value={{
        theme,
        toggleTheme,
        language,
        setLanguage,
        t,
        user,
        setUser,
        token,
        login,
        register,
        logout,
        cart,
        cartCount,
        cartSubtotal,
        cartOpen,
        setCartOpen,
        addToCart,
        addManyToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        compareList,
        addToCompare,
        removeFromCompare,
        clearCompare,
        wishlistIds,
        categories,
        refreshCategories,
        toggleWishlist,
        showToast,
      }}
    >
      {children}

      {/* Global Toast Stack */}
      <div className="fixed bottom-5 right-5 z-[100] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto animate-fade-in-up px-4 py-3 rounded-xl shadow-xl border text-sm font-medium flex items-center gap-2.5 backdrop-blur-md ${
              t.type === 'error'
                ? 'bg-rose-600 text-white border-rose-500'
                : t.type === 'info'
                ? 'bg-slate-900 text-white border-slate-700'
                : 'bg-[#081621] text-white border-orange-500/40'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full shrink-0 ${
                t.type === 'error' ? 'bg-white' : t.type === 'info' ? 'bg-sky-400' : 'bg-[#EF4A23]'
              }`}
            />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
