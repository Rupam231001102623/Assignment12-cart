import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Routes, Route, NavLink, Navigate, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  LogIn,
  LogOut,
  User,
  PackageCheck,
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  RotateCcw,
  Pause,
  Play,
  AlertTriangle,
  CheckCircle2,
  ShieldCheck,
  Activity,
  X,
  Star,
  Tag,
  CreditCard,
  Truck,
  Headphones,
  Shield,
  Flame,
  Clock,
  ChevronLeft,
  ChevronRight,
  Video,
  Layers,
} from 'lucide-react';
import {
  fetchProducts,
  setCategory,
  setSearchQuery,
  setSortBy,
  resetFilters,
  selectAllProducts,
  selectCategories,
  selectFilteredProducts,
} from './store/productsSlice';
import {
  addToCart,
  updateQuantity,
  removeFromCart,
  applyPromoCode,
  selectCartItems,
  selectCartSummary,
  selectPromoCode,
} from './store/cartSlice';
import { login, logout, selectUser, selectIsAuthenticated } from './store/authSlice';
import {
  placeOrderAsync,
  clearLastOrder,
  selectOrders,
  selectLastOrder,
  selectOrderStatus,
} from './store/ordersSlice';
import { getActionLogs, subscribeActionLogs } from './store/middleware';
import './App.css';

const formatINR = (num) =>
  new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(num);

const HERO_SLIDES = [
  {
    tag: 'TRENDING ACCESSORIES',
    title: 'Modern Fashion & Everyday Essentials',
    sub: 'Starting at ₹249 • Extra 10% off with code SAVE10',
    bg: 'linear-gradient(120deg, #fff1f3 0%, #ffe4e6 50%, #ffedd5 100%)',
    category: "men's clothing",
  },
  {
    tag: 'LUXURY COLLECTION',
    title: 'Fine Jewelery & Statement Pieces',
    sub: 'Curated gold & silver styles with express insured delivery',
    bg: 'linear-gradient(120deg, #fef3c7 0%, #fce7f3 55%, #ede9fe 100%)',
    category: 'jewelery',
  },
  {
    tag: 'SMART TECH DEALS',
    title: 'Next-Gen Drives & High-Speed Gear',
    sub: 'Up to 25% off on top-rated electronics this week',
    bg: 'linear-gradient(120deg, #e0f2fe 0%, #ede9fe 55%, #fae8ff 100%)',
    category: 'electronics',
  },
];

function ProtectedRoute({ children }) {
  const isAuth = useSelector(selectIsAuthenticated);
  const location = useLocation();
  if (!isAuth) {
    return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  }
  return children;
}

function ProductsPage({ onNotify }) {
  const dispatch = useDispatch();
  const allProducts = useSelector(selectAllProducts);
  const products = useSelector(selectFilteredProducts);
  const categories = useSelector(selectCategories);
  const { status, error, selectedCategory, sortBy } = useSelector((s) => s.products);

  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mediaTab, setMediaTab] = useState(0); // 0: Photo, 1: Video, 2: 3D Holo, 3: Specs
  const [videoPlaying, setVideoPlaying] = useState(true);
  const [videoProgress, setVideoProgress] = useState(0);
  const [autoRotate, setAutoRotate] = useState(true);
  const [manualAngle, setManualAngle] = useState(0);
  const [slideIdx, setSlideIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(31339);

  useEffect(() => {
    const slideTimer = setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(slideTimer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 31339));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!selectedProduct || mediaTab !== 1 || !videoPlaying) return;
    const vidTimer = setInterval(() => {
      setVideoProgress((p) => (p >= 100 ? 0 : p + 4));
    }, 250);
    return () => clearInterval(vidTimer);
  }, [selectedProduct, mediaTab, videoPlaying]);

  const openProductModal = (product) => {
    setSelectedProduct(product);
    setMediaTab(0);
    setVideoPlaying(true);
    setVideoProgress(0);
    setAutoRotate(true);
    setManualAngle(0);
  };

  const hrs = String(Math.floor(secondsLeft / 3600)).padStart(2, '0');
  const mins = String(Math.floor((secondsLeft % 3600) / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  const bestSellers = [...allProducts].sort((a, b) => (b.rating?.rate || 0) - (a.rating?.rate || 0)).slice(0, 3);
  const dealProduct = allProducts[2] || allProducts[0];
  const slide = HERO_SLIDES[slideIdx];
  const heroImg = allProducts.find((p) => p.category === slide.category)?.image || allProducts[0]?.image;

  const handleAdd = (product) => {
    dispatch(addToCart(product));
    onNotify(`Added "${product.title.slice(0, 26)}..." to cart`);
  };

  const videoCaption =
    videoProgress < 35
      ? 'Ready. Set. Explore Premium Craftsmanship'
      : videoProgress < 70
      ? `Top Rated ${selectedProduct?.rating?.rate || 4.5}★ by Verified Buyers`
      : 'Express Delivery & 100% Authentic Guarantee';

  return (
    <div>
      {/* Animated Hero Banner */}
      <div className="hero-card" style={{ background: slide.bg }}>
        <div>
          <span className="hero-tag">{slide.tag}</span>
          <h1 className="hero-title">{slide.title}</h1>
          <p className="hero-sub">{slide.sub}</p>
          <button className="hero-cta" onClick={() => dispatch(setCategory(slide.category))}>
            SHOP NOW <ArrowRight size={16} />
          </button>
        </div>

        <div className="hero-visual">
          {heroImg && <img src={heroImg} alt={slide.title} />}
        </div>

        <div className="hero-dots">
          {HERO_SLIDES.map((_, i) => (
            <button
              key={i}
              className={`hero-dot ${slideIdx === i ? 'active' : ''}`}
              onClick={() => setSlideIdx(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Mini Category Strip Cards */}
      <div className="mini-cats-grid">
        {categories
          .filter((c) => c !== 'all')
          .slice(0, 4)
          .map((cat) => {
            const count = allProducts.filter((p) => p.category === cat).length;
            return (
              <div
                key={cat}
                className={`mini-cat-card ${selectedCategory === cat ? 'active' : ''}`}
                onClick={() => dispatch(setCategory(cat))}
              >
                <div>
                  <div style={{ fontWeight: 700, fontSize: '0.86rem', textTransform: 'uppercase' }}>{cat}</div>
                  <div style={{ fontSize: '0.76rem', color: '#ff5a79', fontWeight: 600 }}>Show all</div>
                </div>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#64748b', background: '#f1f5f9', padding: '4px 9px', borderRadius: 999 }}>
                  ({count})
                </span>
              </div>
            );
          })}
      </div>

      {/* Main Layout: Sidebar + Products */}
      <div className="store-layout">
        <aside className="sidebar-box">
          <div className="white-card">
            <h3 className="sidebar-title">Category</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              {categories.map((cat) => {
                const count = cat === 'all' ? allProducts.length : allProducts.filter((p) => p.category === cat).length;
                return (
                  <button
                    key={cat}
                    className={`cat-list-btn ${selectedCategory === cat ? 'active' : ''}`}
                    onClick={() => dispatch(setCategory(cat))}
                  >
                    <span>{cat === 'all' ? 'All Products' : cat}</span>
                    <span style={{ fontSize: '0.76rem', opacity: 0.75 }}>{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {dealProduct && (
            <div className="white-card">
              <h3 className="sidebar-title" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Flame size={16} color="#ff5a79" /> Deal of the Day
              </h3>
              <div style={{ display: 'grid', placeItems: 'center', padding: 10, cursor: 'pointer' }} onClick={() => openProductModal(dealProduct)}>
                <img src={dealProduct.image} alt={dealProduct.title} style={{ height: 110, objectFit: 'contain' }} />
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', marginBottom: 4 }}>{dealProduct.title.slice(0, 38)}...</div>
              <div style={{ color: '#ff5a79', fontWeight: 800, fontSize: '1.05rem', marginBottom: 8 }}>
                {formatINR(dealProduct.priceINR)}
              </div>
              <button className="hero-cta" style={{ width: '100%', justifyContent: 'center', padding: '9px 12px', fontSize: '0.82rem' }} onClick={() => handleAdd(dealProduct)}>
                Add to Cart
              </button>
              <div className="countdown-row">
                <div className="countdown-pill"><strong>{hrs}</strong><span>Hours</span></div>
                <div className="countdown-pill"><strong>{mins}</strong><span>Min</span></div>
                <div className="countdown-pill"><strong>{secs}</strong><span>Sec</span></div>
              </div>
            </div>
          )}

          {bestSellers.length > 0 && (
            <div className="white-card">
              <h3 className="sidebar-title">Best Sellers</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {bestSellers.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => openProductModal(item)}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer' }}
                  >
                    <img src={item.image} alt={item.title} style={{ width: 46, height: 46, objectFit: 'contain', background: '#f8fafc', borderRadius: 8, padding: 4 }} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {item.title}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 4 }}>
                        <Star size={12} fill="#f59e0b" /> {item.rating?.rate} • <strong style={{ color: '#0f172a' }}>{formatINR(item.priceINR)}</strong>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>

        <section>
          <div className="toolbar-row">
            <div>
              <h2 style={{ margin: 0, fontSize: '1.3rem', fontWeight: 800 }}>New Arrivals & Store</h2>
              <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Click any product for Gallery, Video & 3D View • Showing {products.length} items</span>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <select className="anon-select" value={sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
                <option value="featured">Sort: Featured</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Top Rated</option>
              </select>

              <button className="icon-action-btn" onClick={() => dispatch(resetFilters())}>
                <RotateCcw size={14} /> Reset
              </button>

              <button className="icon-action-btn" onClick={() => dispatch(fetchProducts(true))} title="Test Redux rejected state">
                <AlertTriangle size={14} color="#f59e0b" /> Simulate Error
              </button>
            </div>
          </div>

          {status === 'loading' && (
            <div className="products-grid">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div key={n} className="skeleton-card" />
              ))}
            </div>
          )}

          {status === 'failed' && (
            <div className="white-card" style={{ textAlign: 'center', padding: 48, borderColor: '#fecdd3' }}>
              <AlertTriangle size={42} color="#f43f5e" style={{ marginBottom: 10 }} />
              <h3 style={{ margin: '0 0 8px' }}>Failed to Load Products</h3>
              <p style={{ color: '#64748b', marginBottom: 18 }}>{error}</p>
              <button className="hero-cta" onClick={() => dispatch(fetchProducts(false))}>
                <RotateCcw size={16} /> Retry API Fetch
              </button>
            </div>
          )}

          {status === 'succeeded' && products.length === 0 && (
            <div className="white-card" style={{ textAlign: 'center', padding: 48 }}>
              <h3>No matching products found</h3>
              <p style={{ color: '#64748b', marginBottom: 16 }}>Try clearing your search or category filter.</p>
              <button className="hero-cta" onClick={() => dispatch(resetFilters())}>Reset Filters</button>
            </div>
          )}

          {status === 'succeeded' && products.length > 0 && (
            <div className="products-grid">
              {products.map((product) => (
                <div key={product.id} className="product-card">
                  <span className="sale-ribbon">NEW</span>
                  <div className="product-img-wrap" onClick={() => openProductModal(product)}>
                    <img src={product.image} alt={product.title} loading="lazy" />
                  </div>
                  <div className="product-info">
                    <span className="product-cat">{product.category}</span>
                    <div className="product-name" onClick={() => openProductModal(product)}>
                      {product.title}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.78rem', color: '#f59e0b' }}>
                      <Star size={13} fill="#f59e0b" />
                      <strong>{product.rating?.rate}</strong>
                      <span style={{ color: '#94a3b8' }}>({product.rating?.count})</span>
                    </div>
                    <div className="product-price-row">
                      <div>
                        <span className="price-now">{formatINR(product.priceINR)}</span>
                        <span className="price-old">{formatINR(Math.round(product.priceINR * 1.2))}</span>
                      </div>
                      <button className="add-mini-btn" onClick={() => handleAdd(product)}>
                        <ShoppingCart size={14} /> Add
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Our Services Strip */}
      <div className="services-grid">
        {[
          { icon: <Truck size={22} />, title: 'Free Shipping', sub: 'Orders over ₹2,500' },
          { icon: <Clock size={22} />, title: 'Next Day Delivery', sub: 'Metro cities across India' },
          { icon: <Headphones size={22} />, title: '24/7 Live Support', sub: 'Instant order help' },
          { icon: <Shield size={22} />, title: 'Secure Checkout', sub: '100% protected payments' },
        ].map((srv) => (
          <div key={srv.title} className="service-card">
            <div className="service-icon">{srv.icon}</div>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{srv.title}</div>
              <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{srv.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Amazon-Style Product Carousel + Video + 3D Hologram Modal */}
      {selectedProduct && (
        <div className="modal-backdrop" onClick={() => setSelectedProduct(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 840 }}>
            <button
              className="icon-action-btn"
              onClick={() => setSelectedProduct(null)}
              style={{ position: 'absolute', top: 14, right: 14, zIndex: 12 }}
            >
              <X size={18} />
            </button>

            <div className="two-col" style={{ gridTemplateColumns: '1.05fr 1.25fr', alignItems: 'center' }}>
              <div className="amz-gallery">
                <div className="amz-stage">
                  <span className="amz-discount-badge">20% OFF</span>

                  <button className="amz-arrow left" onClick={() => setMediaTab((t) => (t + 3) % 4)}>
                    <ChevronLeft size={18} />
                  </button>
                  <button className="amz-arrow right" onClick={() => setMediaTab((t) => (t + 1) % 4)}>
                    <ChevronRight size={18} />
                  </button>

                  {mediaTab === 0 && (
                    <div style={{ padding: 24, display: 'grid', placeItems: 'center', height: 330 }}>
                      <img src={selectedProduct.image} alt={selectedProduct.title} style={{ maxHeight: 240, maxWidth: '100%', objectFit: 'contain' }} />
                    </div>
                  )}

                  {mediaTab === 1 && (
                    <div className="amz-video-stage">
                      <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: '#94a3b8' }}>
                        <span>PRODUCT SHOWCASE VIDEO</span>
                        <span>0:{String(Math.round((videoProgress / 100) * 30)).padStart(2, '0')} / 0:30</span>
                      </div>
                      <div className={`amz-video-visual ${videoPlaying ? 'playing' : ''}`}>
                        <img src={selectedProduct.image} alt={selectedProduct.title} />
                      </div>
                      <div>
                        <div className="amz-video-caption">{videoCaption}</div>
                        <div className="amz-video-bar">
                          <button className="holo-btn" onClick={() => setVideoPlaying((v) => !v)}>
                            {videoPlaying ? <Pause size={13} /> : <Play size={13} />}
                            {videoPlaying ? 'Pause' : 'Play'}
                          </button>
                          <div className="amz-progress-track">
                            <div className="amz-progress-fill" style={{ width: `${videoProgress}%` }} />
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {mediaTab === 2 && (
                    <div className="holo-chamber" style={{ minHeight: 330, borderRadius: 0, border: 'none' }}>
                      <div className="holo-hud-top">
                        <span className="holo-hud-dot"><span /> HOLO-360°</span>
                        <span>3D VIEW</span>
                      </div>
                      <div className="holo-viewport" style={{ height: 210 }}>
                        <div className="holo-beam" />
                        <div className="holo-scanline" />
                        <div
                          className="holo-object"
                          style={
                            autoRotate
                              ? undefined
                              : { animation: 'holoFloat 3.4s ease-in-out infinite', transform: `rotateX(6deg) rotateY(${manualAngle}deg)` }
                          }
                        >
                          <img src={selectedProduct.image} alt={selectedProduct.title} />
                        </div>
                      </div>
                      <div className="holo-controls">
                        <button className="holo-btn" onClick={() => setAutoRotate((r) => !r)}>
                          {autoRotate ? <Pause size={12} /> : <Play size={12} />}
                          {autoRotate ? 'Pause' : 'Spin'}
                        </button>
                        <input
                          type="range"
                          min="0"
                          max="360"
                          value={manualAngle}
                          onChange={(e) => {
                            setAutoRotate(false);
                            setManualAngle(Number(e.target.value));
                          }}
                          className="holo-slider"
                        />
                      </div>
                    </div>
                  )}

                  {mediaTab === 3 && (
                    <div style={{ padding: 28, height: 330, background: '#f8fafc', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12 }}>
                      <h4 style={{ margin: 0, color: '#0f172a' }}>Key Highlights & Specs</h4>
                      <div style={{ fontSize: '0.86rem', color: '#334155' }}>• Category: <strong>{selectedProduct.category}</strong></div>
                      <div style={{ fontSize: '0.86rem', color: '#334155' }}>• Customer Rating: <strong>{selectedProduct.rating?.rate} / 5.0 ({selectedProduct.rating?.count} reviews)</strong></div>
                      <div style={{ fontSize: '0.86rem', color: '#334155' }}>• Offer Price: <strong>{formatINR(selectedProduct.priceINR)}</strong> (MRP {formatINR(Math.round(selectedProduct.priceINR * 1.2))})</div>
                      <div style={{ fontSize: '0.86rem', color: '#10b981', fontWeight: 700 }}>✓ In Stock • Free Delivery Available</div>
                    </div>
                  )}
                </div>

                <div className="amz-thumbs">
                  {[
                    { id: 0, label: 'Photo', icon: null },
                    { id: 1, label: 'Video', icon: <Video size={13} /> },
                    { id: 2, label: '3D Holo', icon: <Layers size={13} /> },
                    { id: 3, label: 'Specs', icon: null },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      className={`amz-thumb-btn ${mediaTab === tab.id ? 'active' : ''}`}
                      onClick={() => setMediaTab(tab.id)}
                    >
                      {tab.icon} {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="product-cat">{selectedProduct.category}</span>
                <h2 style={{ margin: '8px 0 8px', fontSize: '1.25rem' }}>{selectedProduct.title}</h2>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#f59e0b', marginBottom: 12 }}>
                  <Star size={16} fill="#f59e0b" />
                  <strong>{selectedProduct.rating?.rate}</strong>
                  <span style={{ color: '#64748b', fontSize: '0.86rem' }}>({selectedProduct.rating?.count} verified ratings)</span>
                </div>
                <p style={{ color: '#475569', lineHeight: 1.6, fontSize: '0.88rem' }}>{selectedProduct.description}</p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 18 }}>
                  <div>
                    <span style={{ fontSize: '1.5rem', fontWeight: 800 }}>{formatINR(selectedProduct.priceINR)}</span>
                    <span className="price-old">{formatINR(Math.round(selectedProduct.priceINR * 1.2))}</span>
                  </div>
                  <button
                    className="hero-cta"
                    onClick={() => {
                      handleAdd(selectedProduct);
                      setSelectedProduct(null);
                    }}
                  >
                    <ShoppingCart size={17} /> Add to Cart
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const summary = useSelector(selectCartSummary);
  const promoCode = useSelector(selectPromoCode);
  const [promoInput, setPromoInput] = useState(promoCode);

  if (items.length === 0) {
    return (
      <div className="white-card" style={{ textAlign: 'center', padding: 56 }}>
        <ShoppingCart size={48} color="#ff5a79" style={{ marginBottom: 12 }} />
        <h2>Your Cart is Empty</h2>
        <p style={{ color: '#64748b', marginBottom: 20 }}>Your cart persists across browser refreshes via Redux middleware.</p>
        <button className="hero-cta" onClick={() => navigate('/')}>
          Explore Store <ArrowRight size={16} />
        </button>
      </div>
    );
  }

  return (
    <div className="two-col">
      <div className="white-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h2 style={{ margin: 0 }}>Shopping Cart ({summary.itemCount} items)</h2>
        {items.map((item) => (
          <div
            key={item.id}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 16,
              padding: 14,
              borderRadius: 12,
              background: '#f8fafc',
              border: '1px solid #e2e8f0',
              flexWrap: 'wrap',
            }}
          >
            <img src={item.image} alt={item.title} style={{ width: 64, height: 64, objectFit: 'contain', background: '#fff', borderRadius: 10, padding: 6 }} />
            <div style={{ flex: 1, minWidth: 180 }}>
              <div style={{ fontWeight: 700, fontSize: '0.92rem' }}>{item.title}</div>
              <div style={{ color: '#ff5a79', fontWeight: 700, marginTop: 4 }}>{formatINR(item.priceINR)}</div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button className="icon-action-btn" onClick={() => dispatch(updateQuantity({ id: item.id, delta: -1 }))}><Minus size={14} /></button>
              <strong style={{ minWidth: 24, textAlign: 'center' }}>{item.quantity}</strong>
              <button className="icon-action-btn" onClick={() => dispatch(updateQuantity({ id: item.id, delta: 1 }))}><Plus size={14} /></button>
              <button className="icon-action-btn" onClick={() => dispatch(removeFromCart(item.id))} style={{ color: '#f43f5e' }}><Trash2 size={15} /></button>
            </div>
          </div>
        ))}
      </div>

      <div className="white-card" style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        <h3 style={{ margin: 0 }}>Order Summary (Memoized)</h3>
        <div style={{ display: 'flex', gap: 8 }}>
          <input className="field" placeholder="Promo code: SAVE10" value={promoInput} onChange={(e) => setPromoInput(e.target.value)} />
          <button className="icon-action-btn" onClick={() => dispatch(applyPromoCode(promoInput))}><Tag size={15} /> Apply</button>
        </div>
        <div style={{ fontSize: '0.78rem', color: '#64748b' }}>
          Use <strong>SAVE10</strong> for 10% off (or 5% auto-discount over ₹5,000).
        </div>
        <hr style={{ borderColor: '#f1f5f9', width: '100%' }} />
        <Row label="Subtotal" value={formatINR(summary.subtotal)} />
        <Row label={`Discount (${Math.round(summary.discountRate * 100)}%)`} value={`- ${formatINR(summary.discount)}`} color="#10b981" />
        <Row label="GST Tax (18%)" value={formatINR(summary.tax)} />
        <hr style={{ borderColor: '#f1f5f9', width: '100%' }} />
        <Row label="Final Total" value={formatINR(summary.finalPrice)} bold color="#ff5a79" />
        <button className="hero-cta" style={{ width: '100%', justifyContent: 'center' }} onClick={() => navigate('/checkout')}>
          Proceed to Checkout <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}

function Row({ label, value, bold, color }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: bold ? 800 : 500, fontSize: bold ? '1.1rem' : '0.92rem' }}>
      <span style={{ color: '#475569' }}>{label}</span>
      <span style={{ color: color || '#0f172a' }}>{value}</span>
    </div>
  );
}

function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const [name, setName] = useState('Suraj Panja');
  const [email, setEmail] = useState('surajpanja569@gmail.com');

  const from = location.state?.from || '/';

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(login({ name, email }));
    navigate(from, { replace: true });
  };

  return (
    <div className="white-card" style={{ maxWidth: 440, margin: '36px auto' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
        <ShieldCheck size={26} color="#ff5a79" />
        <h2 style={{ margin: 0 }}>Sign In</h2>
      </div>
      <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 18 }}>
        Simulated authentication for protected Checkout & Order History routes.
      </p>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <input className="field" value={name} onChange={(e) => setName(e.target.value)} placeholder="Full Name" required />
        <input className="field" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email Address" required />
        <button className="hero-cta" type="submit" style={{ justifyContent: 'center' }}>
          <LogIn size={17} /> Sign In & Continue
        </button>
      </form>
    </div>
  );
}

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const summary = useSelector(selectCartSummary);
  const user = useSelector(selectUser);
  const orderStatus = useSelector(selectOrderStatus);

  const [shipping, setShipping] = useState({
    fullName: user?.name || '',
    address: 'Salt Lake Sector V',
    city: 'Kolkata',
    pincode: '700091',
    paymentMethod: 'UPI / Razorpay',
  });

  if (items.length === 0) return <Navigate to="/cart" replace />;

  const handleOrder = async (e) => {
    e.preventDefault();
    await dispatch(placeOrderAsync({ items, summary, shipping, user }));
    navigate('/orders');
  };

  return (
    <div className="two-col">
      <form className="white-card" onSubmit={handleOrder} style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h2 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Truck size={22} color="#ff5a79" /> Shipping & Payment
        </h2>
        <input className="field" value={shipping.fullName} onChange={(e) => setShipping({ ...shipping, fullName: e.target.value })} placeholder="Full Name" required />
        <input className="field" value={shipping.address} onChange={(e) => setShipping({ ...shipping, address: e.target.value })} placeholder="Street Address" required />
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          <input className="field" value={shipping.city} onChange={(e) => setShipping({ ...shipping, city: e.target.value })} placeholder="City" required />
          <input className="field" value={shipping.pincode} onChange={(e) => setShipping({ ...shipping, pincode: e.target.value })} placeholder="PIN Code" required />
        </div>
        <select className="field" value={shipping.paymentMethod} onChange={(e) => setShipping({ ...shipping, paymentMethod: e.target.value })}>
          <option value="UPI / Razorpay">UPI / Razorpay</option>
          <option value="Credit / Debit Card">Credit / Debit Card</option>
          <option value="Cash on Delivery">Cash on Delivery</option>
        </select>
        <button className="hero-cta" type="submit" disabled={orderStatus === 'loading'} style={{ justifyContent: 'center' }}>
          <CreditCard size={17} /> {orderStatus === 'loading' ? 'Processing Order...' : `Pay ${formatINR(summary.finalPrice)} & Place Order`}
        </button>
      </form>

      <div className="white-card" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h3 style={{ margin: 0 }}>Order Summary ({summary.itemCount} items)</h3>
        {items.map((i) => (
          <div key={i.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.88rem', color: '#475569' }}>
            <span>{i.title.slice(0, 30)}... × {i.quantity}</span>
            <strong>{formatINR(i.priceINR * i.quantity)}</strong>
          </div>
        ))}
        <hr style={{ borderColor: '#f1f5f9', width: '100%' }} />
        <Row label="Final Total (incl. 18% GST)" value={formatINR(summary.finalPrice)} bold color="#ff5a79" />
      </div>
    </div>
  );
}

function OrdersPage() {
  const dispatch = useDispatch();
  const orders = useSelector(selectOrders);
  const lastOrder = useSelector(selectLastOrder);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {lastOrder && (
        <div className="white-card" style={{ borderColor: '#a7f3d0', background: '#ecfdf5', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CheckCircle2 size={28} color="#10b981" />
            <div>
              <strong>Order Confirmed! ({lastOrder.id})</strong>
              <div style={{ color: '#475569', fontSize: '0.86rem' }}>
                Paid {formatINR(lastOrder.summary.finalPrice)} via {lastOrder.paymentMethod}
              </div>
            </div>
          </div>
          <button className="icon-action-btn" onClick={() => dispatch(clearLastOrder())}>Dismiss</button>
        </div>
      )}

      <div className="white-card">
        <h2 style={{ margin: '0 0 16px' }}>Order History ({orders.length})</h2>
        {orders.length === 0 ? (
          <p style={{ color: '#64748b' }}>No past orders yet.</p>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {orders.map((order) => (
              <div key={order.id} style={{ padding: 16, borderRadius: 12, background: '#f8fafc', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 6 }}>
                  <strong style={{ color: '#ff5a79' }}>{order.id}</strong>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>{order.status}</span>
                </div>
                <div style={{ fontSize: '0.84rem', color: '#64748b', marginBottom: 6 }}>
                  {new Date(order.date).toLocaleString()} • {order.address} • {order.paymentMethod}
                </div>
                <div style={{ fontWeight: 800 }}>
                  Total: {formatINR(order.summary.finalPrice)} ({order.summary.itemCount} items)
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { itemCount } = useSelector(selectCartSummary);
  const { selectedCategory, searchQuery } = useSelector((s) => s.products);
  const categories = useSelector(selectCategories);
  const user = useSelector(selectUser);

  const [showLogs, setShowLogs] = useState(false);
  const [logs, setLogs] = useState(getActionLogs());
  const [toast, setToast] = useState('');

  useEffect(() => {
    dispatch(fetchProducts(false));
    return subscribeActionLogs((updated) => setLogs([...updated]));
  }, [dispatch]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2400);
  };

  return (
    <div className="anon-shell">
      <div className="top-strip">
        <div className="top-strip-inner">
          <span>FREE SHIPPING THIS WEEK ON ORDERS OVER ₹2,500 • USE CODE: <strong>SAVE10</strong></span>
          <span className="pulse-badge">
            <span className="live-dot" /> LIVE STORE • INR (₹)
          </span>
        </div>
      </div>

      <header className="anon-header">
        <div className="header-main">
          <NavLink to="/" className="brand-logo">
            <div className="brand-mark"><ShoppingBag size={20} /></div>
            <span>Velora</span>
          </NavLink>

          <div className="search-box">
            <input
              className="search-input"
              placeholder="Enter your product name..."
              value={searchQuery}
              onChange={(e) => {
                dispatch(setSearchQuery(e.target.value));
                navigate('/');
              }}
            />
            <Search size={18} className="search-icon-btn" />
          </div>

          <div className="header-actions">
            <button className="icon-action-btn" onClick={() => setShowLogs(true)}>
              <Activity size={16} color="#ff5a79" /> Logs
            </button>
            <NavLink to="/orders" className="icon-action-btn">
              <PackageCheck size={16} /> Orders
            </NavLink>
            <NavLink to="/cart" className="icon-action-btn">
              <ShoppingCart size={16} />
              <span className="cart-count-pill">{itemCount}</span>
            </NavLink>
            {user ? (
              <button className="icon-action-btn" onClick={() => dispatch(logout())}>
                <User size={16} color="#10b981" /> {user.name.split(' ')[0]} <LogOut size={14} />
              </button>
            ) : (
              <NavLink to="/login" className="icon-action-btn">
                <LogIn size={16} /> Login
              </NavLink>
            )}
          </div>
        </div>

        <nav className="cat-navbar">
          {categories.map((c) => (
            <button
              key={c}
              className={`cat-nav-link ${selectedCategory === c ? 'active' : ''}`}
              onClick={() => {
                dispatch(setCategory(c));
                navigate('/');
              }}
            >
              {c === 'all' ? 'HOME / ALL' : c}
            </button>
          ))}
        </nav>
      </header>

      <main className="page-wrap">
        <Routes>
          <Route path="/" element={<ProductsPage onNotify={showToast} />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/checkout" element={<ProtectedRoute><CheckoutPage /></ProtectedRoute>} />
          <Route path="/orders" element={<ProtectedRoute><OrdersPage /></ProtectedRoute>} />
        </Routes>
      </main>

      {toast && (
        <div className="toast-pill">
          <CheckCircle2 size={17} color="#10b981" />
          <span>{toast}</span>
        </div>
      )}

      {showLogs && (
        <div className="modal-backdrop" onClick={() => setShowLogs(false)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 560 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
              <h3 style={{ margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Activity size={20} color="#ff5a79" /> Custom Redux Middleware Logs
              </h3>
              <button className="icon-action-btn" onClick={() => setShowLogs(false)}><X size={16} /></button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {logs.map((l) => (
                <div key={l.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, fontSize: '0.84rem' }}>
                  <code style={{ color: '#ff5a79', fontWeight: 600 }}>{l.type}</code>
                  <span style={{ color: '#64748b' }}>{l.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
