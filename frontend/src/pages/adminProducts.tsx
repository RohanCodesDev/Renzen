import { useState, useEffect, useMemo } from 'react';
import AdminLayout from '@/components/layout/AdminLayout';
import { Product } from '@/components/ui/ProductCard';
import { Plus, Edit2, Trash2, X, Search, AlertTriangle } from 'lucide-react';
import styles from '@/styles/Admin.module.css';
import Image from 'next/image';
import { useToast } from '@/context/ToastContext';
import { invalidateCatalogProductsCache } from '@/lib/productCache';

interface AdminProductRecord extends Product {
  stock?: number;
  status?: string;
}

type BrandFilter = 'All' | 'Paramanna' | 'Renzen' | 'LowStock' | 'OutOfStock';

const STOCK_STATUS_OPTIONS = ['In Stock', 'Low Stock', 'Out of Stock', 'Hidden'] as const;

export default function AdminProducts() {
  const [products, setProducts] = useState<AdminProductRecord[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [, setIsLoading] = useState(true);
  const { showToast } = useToast();
  const [brandFilter, setBrandFilter] = useState<BrandFilter>('All');
  const [skuSearch, setSkuSearch] = useState('');
  const [updatingStockId, setUpdatingStockId] = useState<number | null>(null);
  const [isAddingNewSubCat, setIsAddingNewSubCat] = useState(false);
  const [isCategoryLocked, setIsCategoryLocked] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [cdnConfigured, setCdnConfigured] = useState<boolean | null>(null);
  const [uploadNotice, setUploadNotice] = useState('');
  const [formData, setFormData] = useState<Partial<AdminProductRecord>>({
    name: '',
    subtitle: '',
    price: 0,
    originalPrice: undefined,
    stock: 25,
    status: 'In Stock',
    badge: '',
    badgeType: 'matcha',
    image: '',
    category: 'Coffee',
    subCategory: '',
  });

  useEffect(() => {
    const fetchInitialData = async () => {
      try {
        const [productsRes, uploadStatusRes] = await Promise.all([
          fetch('/api/products', { cache: 'no-store' }),
          fetch('/api/uploads'),
        ]);
        if (productsRes.ok) {
          const data = await productsRes.json();
          setProducts(data);
        }
        if (uploadStatusRes.ok) {
          const statusData = await uploadStatusRes.json();
          setCdnConfigured(Boolean(statusData?.configured));
        }
      } catch (error) {
        console.error('Failed to fetch products', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchInitialData();
  }, []);

  const inventoryMetrics = useMemo(() => {
    let lowStockCount = 0;
    let outOfStockCount = 0;
    for (const p of products) {
      const st = typeof p.stock === 'number' ? p.stock : 0;
      if (p.status === 'Out of Stock' || st <= 0) {
        outOfStockCount += 1;
      } else if (p.status === 'Low Stock' || st <= 5) {
        lowStockCount += 1;
      }
    }
    return {
      total: products.length,
      lowStockCount,
      outOfStockCount,
    };
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = skuSearch.trim().toLowerCase();
    return products.filter((p) => {
      const cat = (p.category || '').trim().toLowerCase();
      const stockVal = typeof p.stock === 'number' ? p.stock : 0;

      if (brandFilter === 'Paramanna' && cat !== 'organic' && cat !== 'pantry') return false;
      if (brandFilter === 'Renzen' && cat !== 'tea' && cat !== 'matcha' && cat !== 'coffee') return false;
      if (brandFilter === 'LowStock' && !(stockVal > 0 && stockVal <= 5)) return false;
      if (brandFilter === 'OutOfStock' && !(p.status === 'Out of Stock' || stockVal <= 0)) return false;

      if (q) {
        const hay = `${p.name} ${p.subtitle || ''} ${p.category} ${p.subCategory || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, brandFilter, skuSearch]);

  const compressImageToWebp = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Unable to read image file.'));
      reader.onload = () => {
        const rawDataUrl = typeof reader.result === 'string' ? reader.result : '';
        if (!rawDataUrl) {
          reject(new Error('Empty image data.'));
          return;
        }
        if (file.type === 'image/svg+xml') {
          resolve(rawDataUrl);
          return;
        }

        const img = new window.Image();
        img.onerror = () => resolve(rawDataUrl);
        img.onload = () => {
          const maxDim = 1400;
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(img.width * scale));
          canvas.height = Math.max(1, Math.round(img.height * scale));
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(rawDataUrl);
            return;
          }
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          const webpUrl = canvas.toDataURL('image/webp', 0.82);
          resolve(webpUrl.startsWith('data:image/webp') ? webpUrl : canvas.toDataURL('image/jpeg', 0.84));
        };
        img.src = rawDataUrl;
      };
      reader.readAsDataURL(file);
    });

  const handleImageFileSelect = async (file: File) => {
    setUploadNotice('');
    setIsUploadingImage(true);
    const originalFileSizeKb = Math.max(1, Math.round(file.size / 1024));
    try {
      const preparedDataUrl = await compressImageToWebp(file);
      const res = await fetch('/api/uploads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dataUrl: preparedDataUrl }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.url) {
        const finalSizeKb = data?.webpBytes
          ? Math.max(1, Math.round(Number(data.webpBytes) / 1024))
          : originalFileSizeKb;
        setFormData((prev) => ({ ...prev, image: data.url }));
        const hostedLabel =
          data.hosted === 'cloudinary'
            ? 'Hosted on Cloudinary CDN'
            : 'Compressed WebP ready (CDN keys optional in backend/.env)';
        setCdnConfigured(data.hosted === 'cloudinary');
        setUploadNotice(`${hostedLabel} · ${originalFileSizeKb} KB → ${finalSizeKb} KB WebP`);
        showToast(
          data.hosted === 'cloudinary'
            ? `Uploaded as WebP (${finalSizeKb} KB) to CDN!`
            : `Converted to WebP (${originalFileSizeKb} KB → ${finalSizeKb} KB)!`
        );
      } else {
        showToast(data?.error || 'Image upload failed.');
      }
    } catch {
      showToast('Failed to process selected image.');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const adjustStock = async (product: AdminProductRecord, delta: number) => {
    const current = typeof product.stock === 'number' ? product.stock : 0;
    const nextStock = Math.max(0, current + delta);
    if (nextStock === current) return;

    setUpdatingStockId(product.id);
    try {
      const res = await fetch(`/api/products/${product.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stock: nextStock }),
      });
      if (res.ok) {
        invalidateCatalogProductsCache();
        const updated = await res.json();
        setProducts((prev) => prev.map((p) => (p.id === product.id ? updated : p)));
      } else {
        showToast('Failed to update stock');
      }
    } catch {
      showToast('Error updating stock');
    } finally {
      setUpdatingStockId(null);
    }
  };

  const openAddModal = (initialCategory?: string) => {
    setEditingId(null);
    setFormData({
      name: '',
      subtitle: '',
      price: 0,
      originalPrice: undefined,
      stock: 25,
      status: 'In Stock',
      badge: '',
      badgeType: 'matcha',
      image: '',
      category: initialCategory || 'Coffee',
      subCategory: '',
    });
    setUploadNotice('');
    setIsAddingNewSubCat(false);
    setIsCategoryLocked(!!initialCategory);
    setIsModalOpen(true);
  };

  const openEditModal = (product: AdminProductRecord) => {
    setEditingId(product.id);
    setUploadNotice('');
    setFormData({
      name: product.name,
      subtitle: product.subtitle,
      price: product.price,
      originalPrice: product.originalPrice ?? undefined,
      stock: typeof product.stock === 'number' ? product.stock : 0,
      status: product.status || 'In Stock',
      badge: product.badge || '',
      badgeType: product.badgeType || 'matcha',
      image: product.image,
      category: product.category,
      subCategory: product.subCategory,
    });
    setIsAddingNewSubCat(false);
    setIsCategoryLocked(false);
    setIsModalOpen(true);
  };

  const handleRemove = async (id: number) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: 'DELETE' });
      if (res.ok) {
        invalidateCatalogProductsCache();
        setProducts((prev) => prev.filter((p) => p.id !== id));
        showToast('Product removed successfully!');
      } else {
        showToast('Failed to remove product.');
      }
    } catch {
      showToast('Error occurred.');
    }
  };

  const handleLaunch = async (e: React.FormEvent) => {
    e.preventDefault();

    const payload = {
      ...formData,
      originalPrice:
        formData.originalPrice && Number(formData.originalPrice) > 0
          ? Number(formData.originalPrice)
          : null,
      stock: Math.max(0, Math.floor(Number(formData.stock) || 0)),
      badge: formData.badge?.trim() ? formData.badge.trim() : null,
      badgeType: formData.badge?.trim() ? formData.badgeType || 'matcha' : null,
      image:
        formData.image || 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=600&q=80',
    };

    try {
      if (editingId) {
        const res = await fetch(`/api/products/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          invalidateCatalogProductsCache();
          const updatedProduct = await res.json();
          setProducts((prev) => prev.map((p) => (p.id === editingId ? updatedProduct : p)));
          showToast('Product & inventory updated!');
        } else {
          const errData = await res.json().catch(() => null);
          showToast(errData?.error || 'Failed to update product.');
        }
      } else {
        const res = await fetch('/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          invalidateCatalogProductsCache();
          const newProduct = await res.json();
          setProducts((prev) => [newProduct, ...prev]);
          showToast('New product added to inventory!');
        } else {
          const errData = await res.json().catch(() => null);
          showToast(errData?.error || 'Failed to add product.');
        }
      }
    } catch {
      showToast('Error saving product.');
    }

    setIsModalOpen(false);
    setFormData({
      name: '',
      subtitle: '',
      price: 0,
      originalPrice: undefined,
      stock: 25,
      status: 'In Stock',
      badge: '',
      badgeType: 'matcha',
      image: '',
      category: 'Coffee',
      subCategory: '',
    });
  };

  const presetSubCategories: Record<string, string[]> = {
    Tea: ['First Flush', 'Matcha', 'Green Tea', 'Spiced & Floral'],
    Matcha: ['Matcha'],
    Coffee: ['Single Origin', 'Cold Brew', 'Dark Roast', 'Espresso'],
    Organic: ['Seeds', 'Ghee', 'Honey', 'Millets', 'Spices', 'Oils', 'Others'],
  };

  const availableSubCategories = Array.from(
    new Set([
      ...(presetSubCategories[formData.category || ''] || []),
      ...products
        .filter((p) => p.category === formData.category)
        .map((p) => p.subCategory)
        .filter((sc): sc is string => Boolean(sc)),
    ])
  );

  const groupedProducts = filteredProducts.reduce((acc, product) => {
    if (!acc[product.category]) {
      acc[product.category] = {};
    }
    const subCat = product.subCategory || 'General';
    if (!acc[product.category][subCat]) {
      acc[product.category][subCat] = [];
    }
    acc[product.category][subCat].push(product);
    return acc;
  }, {} as Record<string, Record<string, AdminProductRecord[]>>);

  const getStockBadgeStyle = (product: AdminProductRecord) => {
    const st = typeof product.stock === 'number' ? product.stock : 0;
    if (product.status === 'Hidden' || product.status === 'Archived') {
      return { bg: '#ece8df', color: '#5c4b3f', label: product.status };
    }
    if (product.status === 'Out of Stock' || st <= 0) {
      return { bg: '#fde8e8', color: '#9b1c1c', label: 'Out of Stock' };
    }
    if (product.status === 'Low Stock' || st <= 5) {
      return { bg: '#fef3c7', color: '#92400e', label: `Low (${st})` };
    }
    return { bg: '#e9f5df', color: '#2f5b14', label: `${st} in stock` };
  };

  return (
    <AdminLayout title="Products & Inventory">
      <div className={styles.pageHeader}>
        <div>
          <h1 className={styles.pageTitle}>Products &amp; Inventory</h1>
          <p className={styles.pageSub}>
            {inventoryMetrics.total} SKUs · {inventoryMetrics.lowStockCount} low stock ·{' '}
            {inventoryMetrics.outOfStockCount} out of stock
          </p>
        </div>
        <div className={styles.headerActions}>
          <button className={`${styles.btnAdmin} ${styles.btnPrimary}`} onClick={() => openAddModal()}>
            <Plus size={16} /> Add Product
          </button>
        </div>
      </div>

      {/* Storefront & Inventory Filters */}
      <div
        className={styles.sectionBlock}
        style={{
          padding: '1rem 1.25rem',
          marginBottom: '1.75rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.85rem',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {(
            [
              { id: 'All', label: `All (${inventoryMetrics.total})` },
              { id: 'Paramanna', label: 'Paramanna Organic' },
              { id: 'Renzen', label: 'Renzen Tea & Coffee' },
              { id: 'LowStock', label: `Low Stock (${inventoryMetrics.lowStockCount})` },
              { id: 'OutOfStock', label: `Out of Stock (${inventoryMetrics.outOfStockCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              className={`${styles.btnAdmin} ${brandFilter === tab.id ? styles.btnPrimary : ''}`}
              onClick={() => setBrandFilter(tab.id)}
            >
              {tab.id === 'LowStock' && inventoryMetrics.lowStockCount > 0 ? (
                <AlertTriangle size={14} />
              ) : null}
              {tab.label}
            </button>
          ))}
        </div>

        <div className={styles.searchBar} style={{ width: '280px', maxWidth: '100%' }}>
          <Search size={15} color="var(--brown-mid)" />
          <input
            type="text"
            value={skuSearch}
            onChange={(e) => setSkuSearch(e.target.value)}
            placeholder="Filter SKU, spice, roast..."
            className={styles.searchInput}
          />
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
        {Object.keys(groupedProducts).length === 0 ? (
          <div className={styles.sectionBlock} style={{ padding: '2.5rem', textAlign: 'center', color: 'var(--brown-mid)' }}>
            No inventory items matched your current filter.
          </div>
        ) : (
          Object.entries(groupedProducts).map(([category, subCategories]) => (
            <div key={category} className={styles.sectionBlock} style={{ padding: '2.25rem' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: '1.75rem',
                  borderBottom: '2px solid var(--brown-dark)',
                  paddingBottom: '0.75rem',
                }}
              >
                <h2
                  style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: '1.65rem',
                    fontWeight: 800,
                    color: 'var(--brown-dark)',
                  }}
                >
                  {category}
                </h2>
                <button className={styles.btnAdmin} onClick={() => openAddModal(category)}>
                  <Plus size={16} /> Add to {category}
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '2.5rem' }}>
                {Object.entries(subCategories).map(([subCat, items]) => (
                  <div key={subCat}>
                    <h3
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: '1.2rem',
                        fontWeight: 700,
                        color: 'var(--brown-mid)',
                        marginBottom: '1.25rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                      }}
                    >
                      {subCat}{' '}
                      <span
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          padding: '0.18rem 0.6rem',
                          background: 'var(--brown-dark)',
                          color: 'white',
                          borderRadius: '99px',
                        }}
                      >
                        {items.length} items
                      </span>
                    </h3>

                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(auto-fill, minmax(195px, 1fr))',
                        gap: '1.5rem',
                      }}
                    >
                      {items.map((product) => {
                        const stockBadge = getStockBadgeStyle(product);
                        const stockNum = typeof product.stock === 'number' ? product.stock : 0;
                        return (
                          <div key={product.id} style={{ display: 'flex', flexDirection: 'column' }}>
                            <div
                              style={{
                                position: 'relative',
                                width: '100%',
                                aspectRatio: '1/1',
                                border: '1px solid var(--brown-dark)',
                                borderRadius: '6px',
                                overflow: 'hidden',
                                backgroundColor: 'white',
                              }}
                            >
                              <Image
                                src={product.image}
                                alt={product.name}
                                fill
                                style={{
                                  objectFit: 'cover',
                                  opacity: product.status === 'Hidden' ? 0.55 : 1,
                                }}
                                unoptimized
                              />

                              <span
                                style={{
                                  position: 'absolute',
                                  top: '8px',
                                  left: '8px',
                                  padding: '0.2rem 0.5rem',
                                  borderRadius: '4px',
                                  fontSize: '0.7rem',
                                  fontWeight: 700,
                                  background: stockBadge.bg,
                                  color: stockBadge.color,
                                  border: '1px solid rgba(0,0,0,0.08)',
                                }}
                              >
                                {stockBadge.label}
                              </span>

                              <div
                                style={{
                                  position: 'absolute',
                                  top: '8px',
                                  right: '8px',
                                  display: 'flex',
                                  flexDirection: 'column',
                                  gap: '0.4rem',
                                  zIndex: 10,
                                }}
                              >
                                <button
                                  title="Edit Product"
                                  onClick={() => openEditModal(product)}
                                  style={{
                                    background: 'white',
                                    border: '1px solid var(--brown-dark)',
                                    borderRadius: '4px',
                                    width: '28px',
                                    height: '28px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: 'var(--brown-dark)',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                  }}
                                >
                                  <Edit2 size={14} />
                                </button>
                                <button
                                  title="Remove Product"
                                  onClick={() => handleRemove(product.id)}
                                  style={{
                                    background: 'white',
                                    border: '1px solid var(--brown-dark)',
                                    borderRadius: '4px',
                                    width: '28px',
                                    height: '28px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer',
                                    color: 'var(--orange-dark)',
                                    boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                                  }}
                                >
                                  <Trash2 size={14} />
                                </button>
                              </div>
                            </div>

                            <div style={{ marginTop: '0.75rem' }}>
                              <h3
                                style={{
                                  fontFamily: 'var(--font-display)',
                                  fontSize: '0.95rem',
                                  fontWeight: 700,
                                  color: 'var(--brown-dark)',
                                  whiteSpace: 'nowrap',
                                  overflow: 'hidden',
                                  textOverflow: 'ellipsis',
                                }}
                                title={product.name}
                              >
                                {product.name}
                              </h3>
                              <div
                                style={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'space-between',
                                  marginTop: '0.35rem',
                                  gap: '0.5rem',
                                }}
                              >
                                <p
                                  style={{
                                    fontFamily: 'var(--font-body)',
                                    fontSize: '0.88rem',
                                    fontWeight: 600,
                                    color: 'var(--brown-dark)',
                                    margin: 0,
                                  }}
                                >
                                  ₹{product.price}
                                  {product.originalPrice && product.originalPrice > product.price ? (
                                    <span
                                      style={{
                                        marginLeft: '0.35rem',
                                        fontSize: '0.76rem',
                                        color: 'var(--brown-mid)',
                                        textDecoration: 'line-through',
                                        fontWeight: 400,
                                      }}
                                    >
                                      ₹{product.originalPrice}
                                    </span>
                                  ) : null}
                                </p>

                                <div
                                  style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    border: '1px solid var(--border-strong)',
                                    borderRadius: '4px',
                                    background: 'white',
                                    overflow: 'hidden',
                                  }}
                                >
                                  <button
                                    type="button"
                                    title="Decrease stock by 1"
                                    disabled={updatingStockId === product.id || stockNum <= 0}
                                    onClick={() => void adjustStock(product, -1)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      padding: '0.15rem 0.45rem',
                                      cursor: stockNum <= 0 ? 'not-allowed' : 'pointer',
                                      fontWeight: 700,
                                      color: 'var(--brown-dark)',
                                    }}
                                  >
                                    −
                                  </button>
                                  <span
                                    style={{
                                      fontSize: '0.75rem',
                                      fontWeight: 700,
                                      padding: '0 0.35rem',
                                      minWidth: '24px',
                                      textAlign: 'center',
                                      color: 'var(--brown-dark)',
                                    }}
                                  >
                                    {stockNum}
                                  </span>
                                  <button
                                    type="button"
                                    title="Increase stock by 1"
                                    disabled={updatingStockId === product.id}
                                    onClick={() => void adjustStock(product, 1)}
                                    style={{
                                      border: 'none',
                                      background: 'transparent',
                                      padding: '0.15rem 0.45rem',
                                      cursor: 'pointer',
                                      fontWeight: 700,
                                      color: 'var(--brown-dark)',
                                    }}
                                  >
                                    +
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(28, 22, 18, 0.5)',
            zIndex: 1000,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              background: 'white',
              border: '1px solid var(--brown-dark)',
              borderRadius: '6px',
              padding: '2.25rem',
              width: '92%',
              maxWidth: '640px',
              maxHeight: '90vh',
              overflowY: 'auto',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setIsModalOpen(false)}
              style={{
                position: 'absolute',
                top: '1.25rem',
                right: '1.25rem',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--brown-dark)',
              }}
            >
              <X size={24} />
            </button>

            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: '1.65rem',
                color: 'var(--brown-dark)',
                marginBottom: '1.25rem',
              }}
            >
              {editingId ? 'Edit Product & Inventory' : 'Add New Product'}
            </h2>

            <form onSubmit={handleLaunch} style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Product Name
                  </label>
                  <input
                    required
                    type="text"
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.name || ''}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Selling Price (₹)
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.price ?? 0}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    MRP / Original Price (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    placeholder="Optional"
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.originalPrice ?? ''}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        originalPrice: e.target.value ? Number(e.target.value) : undefined,
                      })
                    }
                  />
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Stock Quantity
                  </label>
                  <input
                    required
                    type="number"
                    min={0}
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.stock ?? 0}
                    onChange={(e) => {
                      const nextStock = Math.max(0, Math.floor(Number(e.target.value) || 0));
                      setFormData((prev) => ({
                        ...prev,
                        stock: nextStock,
                        status:
                          prev.status === 'Hidden'
                            ? 'Hidden'
                            : nextStock <= 0
                            ? 'Out of Stock'
                            : nextStock <= 5
                            ? 'Low Stock'
                            : 'In Stock',
                      }));
                    }}
                  />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Visibility &amp; Status
                  </label>
                  <select
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.status || 'In Stock'}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    {STOCK_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Badge Label (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Bestseller, Small Batch"
                    className={styles.searchBar}
                    style={{ width: '100%' }}
                    value={formData.badge || ''}
                    onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                  Subtitle / Weight &amp; Tasting Notes
                </label>
                <input
                  required
                  type="text"
                  placeholder="e.g. Stone-ground ceremonial leaves (50 g)"
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                  value={formData.subtitle || ''}
                  onChange={(e) => setFormData({ ...formData, subtitle: e.target.value })}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1rem' }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Primary Category
                  </label>
                  {isCategoryLocked ? (
                    <div
                      className={styles.searchBar}
                      style={{ width: '100%', background: 'var(--bg-cream)', color: 'var(--brown-mid)' }}
                    >
                      {formData.category}
                    </div>
                  ) : (
                    <select
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={formData.category}
                      onChange={(e) => {
                        setFormData({ ...formData, category: e.target.value, subCategory: '' });
                        setIsAddingNewSubCat(false);
                      }}
                    >
                      <option value="Coffee">Coffee</option>
                      <option value="Tea">Tea</option>
                      <option value="Matcha">Matcha</option>
                      <option value="Organic">Organic</option>
                    </select>
                  )}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Sub-Category
                  </label>
                  {!isAddingNewSubCat && availableSubCategories.length > 0 ? (
                    <select
                      required
                      className={styles.searchBar}
                      style={{ width: '100%' }}
                      value={
                        availableSubCategories.includes(formData.subCategory || '') ? formData.subCategory : ''
                      }
                      onChange={(e) => {
                        if (e.target.value === '__NEW__') {
                          setIsAddingNewSubCat(true);
                          setFormData({ ...formData, subCategory: '' });
                        } else {
                          setFormData({ ...formData, subCategory: e.target.value });
                        }
                      }}
                    >
                      <option value="" disabled>
                        Select a sub-category
                      </option>
                      {availableSubCategories.map((sc) => (
                        <option key={sc} value={sc}>
                          {sc}
                        </option>
                      ))}
                      <option value="__NEW__">+ Add New Sub-Category</option>
                    </select>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <input
                        required
                        type="text"
                        className={styles.searchBar}
                        style={{ flex: 1 }}
                        placeholder="Type new sub-category"
                        value={formData.subCategory || ''}
                        onChange={(e) => setFormData({ ...formData, subCategory: e.target.value })}
                      />
                      {availableSubCategories.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingNewSubCat(false);
                            setFormData({ ...formData, subCategory: availableSubCategories[0] });
                          }}
                          style={{
                            background: 'none',
                            border: '1px solid var(--border)',
                            borderRadius: '4px',
                            padding: '0 0.5rem',
                            cursor: 'pointer',
                            fontSize: '0.8rem',
                            color: 'var(--brown-mid)',
                          }}
                        >
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--brown-dark)' }}>
                    Product Image URL or Upload
                  </label>
                  {cdnConfigured !== null && (
                    <span
                      style={{
                        fontSize: '0.72rem',
                        fontWeight: 600,
                        color: cdnConfigured ? 'var(--matcha)' : 'var(--brown-mid)',
                      }}
                    >
                      {cdnConfigured ? 'Auto WebP · Cloudinary CDN' : 'Auto WebP Active'}
                    </span>
                  )}
                </div>
                <input
                  type="url"
                  placeholder="https://res.cloudinary.com/... or https://images.unsplash.com/..."
                  className={styles.searchBar}
                  style={{ width: '100%' }}
                  value={formData.image && !formData.image.startsWith('data:') ? formData.image : ''}
                  onChange={(e) => {
                    setUploadNotice('');
                    setFormData({ ...formData, image: e.target.value });
                  }}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                  <input
                    type="file"
                    accept="image/*"
                    disabled={isUploadingImage}
                    className={styles.searchBar}
                    style={{ flex: 1, padding: '0.4rem 1rem' }}
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        void handleImageFileSelect(file);
                      }
                    }}
                  />
                  {formData.image && (
                    <div
                      style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '4px',
                        overflow: 'hidden',
                        border: '1px solid var(--brown-dark)',
                        flexShrink: 0,
                      }}
                    >
                      <Image
                        src={formData.image}
                        alt="Preview"
                        width={40}
                        height={40}
                        style={{ objectFit: 'cover' }}
                        unoptimized
                      />
                    </div>
                  )}
                </div>
                {(isUploadingImage || uploadNotice) && (
                  <p style={{ fontSize: '0.76rem', color: 'var(--brown-mid)', margin: 0 }}>
                    {isUploadingImage ? 'Converting to WebP & optimizing...' : uploadNotice}
                  </p>
                )}
              </div>

              <div style={{ display: 'flex', gap: '1rem', marginTop: '0.75rem' }}>
                <button type="button" className={styles.btnAdmin} onClick={() => setIsModalOpen(false)}>
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isUploadingImage}
                  className={`${styles.btnAdmin} ${styles.btnPrimary}`}
                >
                  {isUploadingImage ? 'Uploading Image...' : editingId ? 'Save Changes' : 'Launch Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
