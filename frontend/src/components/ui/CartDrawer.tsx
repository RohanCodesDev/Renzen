import { useEffect, useState } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import { ShoppingCart, Leaf, Sun, ArrowRight, Tag, Truck } from 'lucide-react';
import { EASE_EDITORIAL } from '@/lib/motion';
import { useAuth } from '@/context/AuthContext';
import { useCart } from '@/context/CartContext';
import { useToast } from '@/context/ToastContext';
import styles from './CartDrawer.module.css';

export default function CartDrawer() {
  const {
    items,
    totalCount,
    subtotal,
    discount,
    totalPrice,
    isFreeShipping,
    shippingFee,
    amountNeededForFreeShipping,
    freeShippingThreshold,
    appliedCoupon,
    applyCoupon,
    removeCoupon,
    isOpen,
    closeCart,
    removeItem,
    updateQty,
    clearCart
  } = useCart();

  const { isAuthenticated, user, openAuthModal } = useAuth();
  const { showToast } = useToast();
  const [couponInput, setCouponInput] = useState('');
  const [couponMsg, setCouponMsg] = useState<{ text: string; isError?: boolean } | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [showCheckoutForm, setShowCheckoutForm] = useState(false);
  const [customerInfo, setCustomerInfo] = useState({ name: '', email: '', address: '' });

  useEffect(() => {
    if (!showCheckoutForm || !isAuthenticated || !user) return;
    let cancelled = false;

    fetch('/api/account/me')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { user?: { name?: string; email?: string; address?: string | null } } | null) => {
        if (cancelled) return;
        setCustomerInfo((prev) => ({
          name: prev.name || data?.user?.name || user.name || '',
          email: prev.email || data?.user?.email || user.email || '',
          address: prev.address || data?.user?.address || '',
        }));
      })
      .catch(() => {
        if (cancelled) return;
        setCustomerInfo((prev) => ({
          name: prev.name || user.name || '',
          email: prev.email || user.email || '',
          address: prev.address,
        }));
      });

    return () => {
      cancelled = true;
    };
  }, [showCheckoutForm, isAuthenticated, user]);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    const res = await applyCoupon(couponInput);
    if (res.success) {
      setCouponMsg({ text: res.message });
      setCouponInput('');
      showToast(res.message, <Tag size={16} />);
    } else {
      setCouponMsg({ text: res.message, isError: true });
    }
  };

  const handleCheckout = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!showCheckoutForm) {
      setShowCheckoutForm(true);
      return;
    }

    const finalTotal = totalPrice + shippingFee;

    setIsCheckingOut(true);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerInfo.name.trim(),
          customerEmail: customerInfo.email.trim(),
          customerAddress: customerInfo.address.trim(),
          couponCode: appliedCoupon,
          total: finalTotal,
          items: items.map((item) => ({
            productName: item.product.name,
            qty: item.quantity,
            price: item.product.price,
          })),
        }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok) {
        const orderLabel = data?.id ? `Order #${data.id}` : 'Order';
        showToast(`${orderLabel} placed successfully! Check your email for confirmation.`);
        if (clearCart) clearCart();
        setShowCheckoutForm(false);
        setCustomerInfo({ name: '', email: '', address: '' });
        closeCart();
      } else {
        showToast(data?.error || 'Could not place order. Please review your details and try again.');
      }
    } catch {
      showToast('Unable to reach order service right now. Your cart has been saved.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeCart();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeCart]);

  const progressPercent =
    freeShippingThreshold <= 0
      ? 100
      : Math.min(100, Math.round((totalPrice / freeShippingThreshold) * 100));

  return (
    <>
      {/* Backdrop */}
      <div
        className={`${styles.backdrop} ${isOpen ? styles.backdropVisible : ''}`}
        onClick={closeCart}
        aria-hidden="true"
      />

      {/* Drawer */}
      <aside
        className={`${styles.drawer} ${isOpen ? styles.drawerOpen : ''}`}
        role="dialog"
        aria-modal={isOpen}
        aria-hidden={!isOpen}
        aria-label="Shopping Cart"
      >
        {/* Header */}
        <div className={styles.header}>
          <div className={styles.headerLeft}>
            <span className={styles.headerEmoji}><ShoppingCart size={19} /></span>
            <div>
              <h2 className={styles.headerTitle}>Your Cart</h2>
              <span className={styles.headerSub}>The House of Paramanna</span>
            </div>
            {totalCount > 0 && (
              <span className={styles.headerCount}>{totalCount}</span>
            )}
          </div>
          <button className={styles.closeBtn} onClick={closeCart} aria-label="Close cart">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Free Shipping Progress Meter */}
        {items.length > 0 && (
          <div className={styles.shippingMeter}>
            <div className={styles.meterText}>
              <Truck size={15} />
              {isFreeShipping ? (
                <span className={styles.meterSuccess}>You unlocked <strong>FREE Express Shipping!</strong></span>
              ) : (
                <span>Add <strong>₹{amountNeededForFreeShipping}</strong> more for <strong>FREE Shipping</strong></span>
              )}
            </div>
            <div className={styles.meterBar}>
              <div
                className={styles.meterFill}
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Items List */}
        <div className={styles.items}>
          {items.length === 0 ? (
            <div className={styles.empty}>
              <span className={styles.emptyEmoji}><Leaf size={44} /></span>
              <p className={styles.emptyTitle}>Your cart is empty</p>
              <p className={styles.emptySubtitle}>
                Explore artisan beverages from <strong>Renzen</strong> or sacred harvest from <strong>Paramanna</strong>.
              </p>
              <button className={`btn btn-primary ${styles.emptyBtn}`} onClick={closeCart}>
                Start Shopping <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            items.map(({ product, quantity }, idx) => (
              <motion.div
                key={product.id}
                className={styles.item}
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: isOpen ? 1 : 0, x: isOpen ? 0 : 14 }}
                transition={{
                  duration: 0.3,
                  delay: isOpen ? idx * 0.04 : 0,
                  ease: EASE_EDITORIAL,
                }}
              >
                <div className={styles.itemImg}>
                  <Image
                    src={product.image}
                    alt={product.name}
                    fill
                    className={styles.itemImgEl}
                    sizes="80px"
                  />
                </div>

                <div className={styles.itemInfo}>
                  <div className={styles.brandTagRow}>
                    <span className={product.brand === 'renzen' ? styles.tagRenzen : styles.tagParamanno}>
                      {product.brand === 'renzen' ? <Leaf size={10} /> : <Sun size={10} />}
                      {product.brand === 'renzen' ? 'Renzen' : 'Paramanna'}
                    </span>
                    <span className={styles.itemCategory}>{product.category}</span>
                  </div>
                  <h3 className={styles.itemName}>{product.name}</h3>
                  <div className={styles.itemPriceRow}>
                    <span className={styles.itemPrice}>₹{product.price}</span>
                    {product.originalPrice && (
                      <span className={styles.itemOriginalPrice}>₹{product.originalPrice}</span>
                    )}
                  </div>
                </div>

                <div className={styles.itemControls}>
                  <div className={styles.stepper}>
                    <button
                      className={styles.stepBtn}
                      onClick={() => updateQty(product.id, quantity - 1)}
                      aria-label="Decrease quantity"
                    >−</button>
                    <span className={styles.stepCount}>{quantity}</span>
                    <button
                      className={styles.stepBtn}
                      onClick={() => updateQty(product.id, quantity + 1)}
                      aria-label="Increase quantity"
                    >+</button>
                  </div>

                  <button
                    className={styles.removeBtn}
                    onClick={() => removeItem(product.id)}
                    aria-label="Remove item"
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" /><path d="M9 6V4h6v2" />
                    </svg>
                  </button>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Footer & Checkout */}
        {items.length > 0 && (
          <div className={styles.footer}>
            {/* Coupon Code Engine */}
            {!showCheckoutForm && (
              <div className={styles.couponSection}>
                {appliedCoupon ? (
                  <div className={styles.appliedCouponBadge}>
                    <span>Coupon <strong>{appliedCoupon}</strong> active</span>
                    <button onClick={removeCoupon} className={styles.removeCouponBtn}>Remove</button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className={styles.couponForm}>
                    <input
                      type="text"
                      placeholder="Coupon (RENZEN20 / PARAMANNA10)"
                      value={couponInput}
                      onChange={e => setCouponInput(e.target.value)}
                      className={styles.couponInput}
                    />
                    <button type="submit" className={styles.couponBtn}>Apply</button>
                  </form>
                )}
                {couponMsg && (
                  <p className={`${styles.couponMsg} ${couponMsg.isError ? styles.couponMsgError : ''}`}>
                    {couponMsg.text}
                  </p>
                )}
              </div>
            )}

            {/* Calculations */}
            <div className={styles.priceBreakdown}>
              <div className={styles.calcRow}>
                <span>Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              {discount > 0 && (
                <div className={`${styles.calcRow} ${styles.discountRow}`}>
                  <span>Discount ({appliedCoupon})</span>
                  <span>-₹{discount}</span>
                </div>
              )}
              <div className={styles.calcRow}>
                <span>Delivery</span>
                <span>{isFreeShipping ? <strong style={{ color: '#4A7D1B' }}>FREE</strong> : `₹${shippingFee}`}</span>
              </div>
              <div className={styles.totalRow}>
                <span>Total Due</span>
                <span className={styles.totalAmount}>₹{totalPrice + shippingFee}</span>
              </div>
            </div>

            {!showCheckoutForm ? (
              <>
                <button
                  className={`btn btn-primary ${styles.checkoutBtn}`}
                  onClick={() => handleCheckout()}
                >
                  Proceed to Checkout — ₹{totalPrice + shippingFee}
                </button>
                <button className={`btn btn-ghost ${styles.continueBtn}`} onClick={closeCart}>
                  Continue Shopping
                </button>
              </>
            ) : (
              <form onSubmit={handleCheckout} className={styles.checkoutForm}>
                <h4 className={styles.formTitle}>Shipping &amp; Delivery Details</h4>
                {!isAuthenticated && (
                  <p style={{ fontSize: '0.78rem', color: 'var(--brown-mid)', margin: '0 0 0.35rem' }}>
                    Have an account?{' '}
                    <button
                      type="button"
                      onClick={() => openAuthModal('signin')}
                      style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: 'inherit',
                        fontWeight: 700,
                        textDecoration: 'underline',
                        cursor: 'pointer',
                      }}
                    >
                      Sign in
                    </button>{' '}
                    to autofill and save your order.
                  </p>
                )}
                <input
                  required
                  type="text"
                  placeholder="Full Name"
                  className={styles.inputField}
                  value={customerInfo.name}
                  onChange={e => setCustomerInfo({ ...customerInfo, name: e.target.value })}
                />
                <input
                  required
                  type="email"
                  placeholder="Email Address (for order updates)"
                  className={styles.inputField}
                  value={customerInfo.email}
                  onChange={e => setCustomerInfo({ ...customerInfo, email: e.target.value })}
                />
                <textarea
                  required
                  placeholder="Complete Delivery Address &amp; Pincode"
                  rows={2}
                  className={styles.inputField}
                  value={customerInfo.address}
                  onChange={e => setCustomerInfo({ ...customerInfo, address: e.target.value })}
                />
                <button
                  type="submit"
                  className={`btn btn-primary ${styles.checkoutBtn}`}
                  disabled={isCheckingOut}
                >
                  {isCheckingOut ? 'Securing Order...' : `Confirm Order (₹${totalPrice + shippingFee})`}
                </button>
                <button
                  type="button"
                  className={`btn btn-ghost ${styles.continueBtn}`}
                  onClick={() => setShowCheckoutForm(false)}
                >
                  ← Back to Cart
                </button>
              </form>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
