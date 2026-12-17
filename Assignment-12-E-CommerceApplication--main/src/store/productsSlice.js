import { createSlice, createAsyncThunk, createEntityAdapter, createSelector } from '@reduxjs/toolkit';

const productsAdapter = createEntityAdapter({
  selectId: (product) => product.id,
});

const makeProductSvg = (brand, name, badge, c1, c2) =>
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 260 260">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect x="44" y="24" width="172" height="212" rx="20" fill="url(#g)"/>
      <rect x="60" y="42" width="140" height="52" rx="10" fill="rgba(255,255,255,0.18)"/>
      <text x="130" y="75" text-anchor="middle" fill="#ffffff" font-family="Arial, sans-serif" font-size="18" font-weight="bold">${brand}</text>
      <text x="130" y="130" text-anchor="middle" fill="#f8fafc" font-family="Arial, sans-serif" font-size="14" font-weight="bold">${name}</text>
      <rect x="78" y="168" width="104" height="32" rx="16" fill="rgba(255,255,255,0.92)"/>
      <text x="130" y="189" text-anchor="middle" fill="${c2}" font-family="Arial, sans-serif" font-size="12" font-weight="bold">${badge}</text>
    </svg>
  `);

const CUSTOM_PRODUCTS = [
  {
    id: 101,
    title: 'Durex Air Ultra Thin Condoms (Pack of 10)',
    price: 2.93,
    priceINR: 249,
    category: 'personal care',
    description: 'Ultra-thin transparent natural rubber latex condoms with extra lubrication. Dermatologically tested with discreet express packaging.',
    image: 'https://www.durexindia.com/cdn/shop/files/1_32.webp?v=1747752563',
    rating: { rate: 4.8, count: 1420 },
  },
  {
    id: 102,
    title: 'Kohinoor Xtra Time Condoms (Pack of 10)',
    price: 2.34,
    priceINR: 199,
    category: 'personal care',
    description: 'Classic Kohinoor dotted & ribbed latex condoms designed for extended comfort and reliable protection.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRC03jkBB3jDoVIQXVolvb2av00obKTUh_9SeRPwSUcaA&s=10',
    rating: { rate: 4.6, count: 980 },
  },
  {
    id: 103,
    title: 'ComfortFit Seamless Everyday Bra',
    price: 9.4,
    priceINR: 799,
    category: 'innerwear',
    description: 'Breathable stretch-cotton seamless padded bra with soft adjustable straps for all-day comfort.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcT3m8p00OauBIDF55J3L7VQcfY9rni54KK727GzTHRQxg&s=10',
    //makeProductSvg('VELORA', 'SEAMLESS BRA', 'ALL-DAY FIT', '#ec4899', '#831843'),
    rating: { rate: 4.7, count: 640 },
  },
  {
    id: 104,
    title: 'SoftCotton Hipster Panty (Pack of 3)',
    price: 5.87,
    priceINR: 499,
    category: 'innerwear',
    description: 'Ultra-soft combed cotton hipster panties with breathable waistband and tag-free comfort.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcR6aTp7N_qmk-JFBAQBwgSoSmYBg-EeZinjBrRUDubzCw&s=10',
    //makeProductSvg('VELORA', 'COTTON PANTY', 'PACK OF 3', '#f43f5e', '#9f1239'),
    rating: { rate: 4.6, count: 520 },
  },
  {
    id: 105,
    title: "AeroFlex Men's Trunk Underpant (Pack of 2)",
    price: 6.45,
    priceINR: 549,
    category: 'innerwear',
    description: 'Moisture-wicking micromodal men’s trunk underpants with anti-roll elastic waistband.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTj3h--vUZ_QwQ40ix_VZzPk7BnyYhvGnkVRvhCAeCsAg&s=10',
    //makeProductSvg('AEROFLEX', "MEN'S UNDERPANT", 'PACK OF 2', '#334155', '#0f172a'),
    rating: { rate: 4.5, count: 410 },
  },
  {
    id: 106,
    title: 'Summer Resort Two-Piece Bikini Set',
    price: 17.63,
    priceINR: 1499,
    category: "women's clothing",
    description: 'Quick-dry UV-resistant swimwear two-piece bikini set tailored for beach and poolside comfort.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRcnijgD44QHUvu0Mv40u1T5Eo_sk5mApygIA929CuteM8zGaHLXLj5fKM&s=10',
    //makeProductSvg('RESORT', 'BIKINI SET', 'SWIMWEAR', '#fb7185', '#be123c'),
    rating: { rate: 4.7, count: 315 },
  },
  {
    id: 107,
    title: 'Silicone Personal Pleasure Vibrator Massager',
    price: 22.34,
    priceINR: 1899,
    category: 'wellness',
    description: 'Waterproof body-safe medical-grade silicone personal massager with 10 quiet vibration modes and USB magnetic charging.',
    image: 'https://www.mystore.in/s/62ea2c599d1398fa16dbae0a/g/68b99a4b27c8c2c7f47d657e/picsart_25-09-03_18-50-34-848-640x640.jpg', //makeProductSvg('PULSE', 'SILICONE MASSAGER', 'WATERPROOF', '#9333ea', '#4c1d95'),
    rating: { rate: 4.8, count: 460 },
  },
  {
    id: 108,
    title: 'Ayurvedic Japani Herbal Massage Oil (15ml)',
    price: 4.69,
    priceINR: 399,
    category: 'wellness',
    description: 'Traditional Ayurvedic herbal blend massage oil formulated for vitality, relaxation, and topical wellness.',
    image: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQoZXe0grMp0Net_RNK1PK9it_FPxlO6LWrztS4A1N7xA&s=10', //makeProductSvg('AYURVEDA', 'JAPANI OIL', '15ML HERBAL', '#d97706', '#78350f'),
    rating: { rate: 4.4, count: 730 },
  },
  {
    id: 109,
    title: 'Horse Power Herbal Vitality Tablets (30 Tabs)',
    price: 8.22,
    priceINR: 699,
    category: 'wellness',
    description: 'Natural Ashwagandha, Shilajit & Safed Musli herbal stamina and energy support tablets (30 count).',
    image: 'https://m.media-amazon.com/images/I/41lu-ZwsMTL._AC_UF1000,1000_QL80_.jpg', //makeProductSvg('VITALITY', 'HORSE POWER', '30 TABLETS', '#059669', '#064e3b'),
    rating: { rate: 4.5, count: 590 },
  },
];

export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (simulateFailure = false, { rejectWithValue }) => {
    try {
      if (simulateFailure) {
        throw new Error('Simulated API failure: Unable to reach Fake Store API.');
      }
      const res = await fetch('https://fakestoreapi.com/products');
      if (!res.ok) throw new Error(`HTTP ${res.status}: Failed to load products`);
      const data = await res.json();
      const mapped = data.map((item) => ({
        ...item,
        priceINR: Math.round(item.price * 85),
      }));
      return [...mapped, ...CUSTOM_PRODUCTS];
    } catch (err) {
      return rejectWithValue(err.message || 'Network error while fetching products');
    }
  }
);

const savedPrefs = (() => {
  try {
    return JSON.parse(localStorage.getItem('shoppulse_prefs')) || {};
  } catch {
    return {};
  }
})();

const initialState = productsAdapter.getInitialState({
  status: 'idle',
  error: null,
  selectedCategory: savedPrefs.selectedCategory || 'all',
  searchQuery: '',
  sortBy: savedPrefs.sortBy || 'featured',
});

const productsSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    setCategory(state, action) {
      state.selectedCategory = action.payload;
    },
    setSearchQuery(state, action) {
      state.searchQuery = action.payload;
    },
    setSortBy(state, action) {
      state.sortBy = action.payload;
    },
    resetFilters(state) {
      state.selectedCategory = 'all';
      state.searchQuery = '';
      state.sortBy = 'featured';
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        productsAdapter.setAll(state, action.payload);
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || 'Failed to fetch products';
      });
  },
});

export const { setCategory, setSearchQuery, setSortBy, resetFilters } = productsSlice.actions;

export const {
  selectAll: selectAllProducts,
  selectById: selectProductById,
} = productsAdapter.getSelectors((state) => state.products);

export const selectCategories = createSelector([selectAllProducts], (products) => {
  const cats = new Set(products.map((p) => p.category));
  return ['all', ...Array.from(cats)];
});

export const selectFilteredProducts = createSelector(
  [
    selectAllProducts,
    (state) => state.products.selectedCategory,
    (state) => state.products.searchQuery,
    (state) => state.products.sortBy,
  ],
  (products, category, query, sortBy) => {
    let list = [...products];
    if (category !== 'all') {
      list = list.filter((p) => p.category === category);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q)
      );
    }
    if (sortBy === 'price-asc') list.sort((a, b) => a.priceINR - b.priceINR);
    if (sortBy === 'price-desc') list.sort((a, b) => b.priceINR - a.priceINR);
    if (sortBy === 'rating') list.sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0));
    return list;
  }
);

export default productsSlice.reducer;
