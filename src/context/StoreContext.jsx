import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { collectionsData as initialProducts } from '../data/products';
import {
  initialOrders,
  initialDiscounts,
  initialCustomers,
  initialStoreSettings,
  sampleHistoricalSales,
} from '../data/mockAdminData';
import {
  api,
  getStoredToken,
  setStoredToken,
  getStoredCustomerToken,
  setStoredCustomerToken,
  resolveProductImage,
} from '../api/client';

const StoreContext = createContext();

const normalizeProduct = (prod) => {
  const primaryImage = resolveProductImage(prod.image || prod.images?.[0]);
  const resolvedImages = Array.isArray(prod.images) && prod.images.length > 0
    ? prod.images.map(resolveProductImage)
    : [primaryImage];

  return {
    ...prod,
    id: prod.id || prod.slug || prod._id,
    image: primaryImage,
    images: resolvedImages,
  };
};

const normalizeDiscount = (disc) => ({
  ...disc,
  id: disc.id || disc._id,
  startDate: disc.startDate ? String(disc.startDate).slice(0, 10) : '',
  endDate: disc.endDate ? String(disc.endDate).slice(0, 10) : '',
});

const normalizeCustomer = (cust) => ({
  ...cust,
  id: cust.id || cust._id,
  lastOrderDate: cust.lastOrderDate ? String(cust.lastOrderDate).slice(0, 10) : '',
});

const normalizeOrder = (order) => ({
  ...order,
  id: order.id || order.orderNumber || order._id,
});

export const StoreProvider = ({ children }) => {
  // Backend connection indicator
  const [apiConnected, setApiConnected] = useState(false);

  // 1. Current View Mode: 'storefront' | 'admin'
  const [currentView, setCurrentView] = useState(() => {
    return localStorage.getItem('nfk_view_mode') || 'storefront';
  });

  // 2. Admin Authentication State
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return Boolean(getStoredToken()) || localStorage.getItem('nfk_admin_auth') === 'true';
  });

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_admin_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return {
      name: 'Estkhar Ansari',
      email: 'admin@nepalfashionktm.com',
      role: 'Super Admin',
      store: 'Kathmandu Store (New Road & Lazimpat)',
    };
  });

  // 2b. Customer Account Authentication, Orders & Wishlist State
  const [isCustomerAuthenticated, setIsCustomerAuthenticated] = useState(() => {
    return Boolean(getStoredCustomerToken()) || localStorage.getItem('nfk_customer_auth') === 'true';
  });

  const [customerUser, setCustomerUser] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_customer_user');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return null;
  });

  const [customerOrders, setCustomerOrders] = useState([]);

  const [wishlist, setWishlist] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_wishlist');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [];
  });

  // 3. Active Admin Navigation Tab
  const [adminTab, setAdminTab] = useState('overview');

  // 4. Dynamic Products State
  const [products, setProducts] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_products');
      if (saved) return JSON.parse(saved).map(normalizeProduct);
    } catch (e) {}
    return initialProducts;
  });

  // 5. Orders State
  const [orders, setOrders] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_orders');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return initialOrders;
  });

  // 6. Discounts & Offers State
  const [discounts, setDiscounts] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_discounts');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return initialDiscounts;
  });

  // 7. Customers CRM State
  const [customers, setCustomers] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_customers');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return initialCustomers;
  });

  // 8. Store Settings
  const [storeSettings, setStoreSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('nfk_settings');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return initialStoreSettings;
  });

  // 9. Shopping Cart State
  const [cartItems, setCartItems] = useState(() => {
    try {
      const saved = localStorage.getItem('nepal_fashion_cart');
      if (saved) return JSON.parse(saved);
    } catch (e) {}
    return [
      {
        ...initialProducts[1],
        selectedSize: 'M',
        selectedColor: '#E91E63',
        quantity: 1,
      },
    ];
  });

  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [isInvoiceOpen, setIsInvoiceOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

  // LocalStorage sync effects (acts as client cache / offline mirror)
  useEffect(() => {
    try {
      localStorage.setItem('nfk_view_mode', currentView);
    } catch (e) {}
  }, [currentView]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_admin_auth', isAdminAuthenticated ? 'true' : 'false');
    } catch (e) {}
  }, [isAdminAuthenticated]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_admin_user', JSON.stringify(adminUser));
    } catch (e) {}
  }, [adminUser]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_products', JSON.stringify(products));
    } catch (e) {}
  }, [products]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_orders', JSON.stringify(orders));
    } catch (e) {}
  }, [orders]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_discounts', JSON.stringify(discounts));
    } catch (e) {}
  }, [discounts]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_customers', JSON.stringify(customers));
    } catch (e) {}
  }, [customers]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_settings', JSON.stringify(storeSettings));
    } catch (e) {}
  }, [storeSettings]);

  useEffect(() => {
    try {
      localStorage.setItem('nepal_fashion_cart', JSON.stringify(cartItems));
    } catch (e) {}
  }, [cartItems]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_customer_auth', isCustomerAuthenticated ? 'true' : 'false');
      if (customerUser) {
        localStorage.setItem('nfk_customer_user', JSON.stringify(customerUser));
      } else {
        localStorage.removeItem('nfk_customer_user');
      }
    } catch (e) {}
  }, [isCustomerAuthenticated, customerUser]);

  useEffect(() => {
    try {
      localStorage.setItem('nfk_wishlist', JSON.stringify(wishlist));
    } catch (e) {}
  }, [wishlist]);

  const showToast = useCallback((msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage('');
    }, 4000);
  }, []);

  // Load authenticated admin datasets from backend
  const loadAdminData = useCallback(async () => {
    if (!getStoredToken()) return;
    try {
      const [ordersRes, discountsRes, customersRes] = await Promise.all([
        api.getOrders(),
        api.getDiscounts(),
        api.getCustomers(),
      ]);
      if (ordersRes?.orders) setOrders(ordersRes.orders.map(normalizeOrder));
      if (discountsRes?.discounts) setDiscounts(discountsRes.discounts.map(normalizeDiscount));
      if (customersRes?.customers) setCustomers(customersRes.customers.map(normalizeCustomer));
      setApiConnected(true);
    } catch (err) {
      if (err.status === 401) {
        setStoredToken('');
        setIsAdminAuthenticated(false);
      }
    }
  }, []);

  // Initial public storefront sync (products + store settings) and optional JWT session validation
  useEffect(() => {
    let active = true;

    const bootstrapFromBackend = async () => {
      try {
        const [prodRes, settingsRes] = await Promise.all([
          api.getProducts(),
          api.getSettings(),
        ]);

        if (!active) return;

        if (Array.isArray(prodRes?.products) && prodRes.products.length > 0) {
          setProducts(prodRes.products.map(normalizeProduct));
        }
        if (settingsRes?.settings) {
          setStoreSettings((prev) => ({ ...prev, ...settingsRes.settings }));
        }
        setApiConnected(true);

        if (getStoredToken()) {
          try {
            const meRes = await api.getMe();
            if (!active) return;
            if (meRes?.admin) {
              setAdminUser(meRes.admin);
              setIsAdminAuthenticated(true);
              await loadAdminData();
            }
          } catch (authErr) {
            if (authErr.status === 401) {
              setStoredToken('');
              setIsAdminAuthenticated(false);
            }
          }
        }

        if (getStoredCustomerToken()) {
          try {
            const custMe = await api.customerGetMe();
            if (!active) return;
            if (custMe?.customer) {
              setCustomerUser(custMe.customer);
              setIsCustomerAuthenticated(true);
              if (Array.isArray(custMe.orders)) {
                setCustomerOrders(custMe.orders.map(normalizeOrder));
              }
              if (Array.isArray(custMe.customer.wishlist)) {
                setWishlist(custMe.customer.wishlist);
              }
            }
          } catch (custErr) {
            if (custErr.status === 401) {
              setStoredCustomerToken('');
              setIsCustomerAuthenticated(false);
              setCustomerUser(null);
            }
          }
        }
      } catch (err) {
        // Backend offline -> stay on local demo state cleanly
        if (active) setApiConnected(false);
      }
    };

    bootstrapFromBackend();
    return () => {
      active = false;
    };
  }, [loadAdminData]);

  // --- Admin Authentication ---
  const loginAdmin = async (email, password) => {
    try {
      const res = await api.login(email, password);
      setStoredToken(res.token);
      setAdminUser(res.admin);
      setIsAdminAuthenticated(true);
      setApiConnected(true);
      await loadAdminData();
      showToast('Welcome back, Admin! Connected to MongoDB.');
      return { success: true };
    } catch (err) {
      if (err.isNetworkError) {
        // Offline demo fallback if Express server is not running
        const cleanEmail = email.trim().toLowerCase();
        if (
          (cleanEmail === 'admin@nepalfashionktm.com' || cleanEmail === 'admin') &&
          (password === 'admin123' || password === 'admin' || password === 'ktm2026')
        ) {
          setApiConnected(false);
          setIsAdminAuthenticated(true);
          showToast('Logged in using Offline Demo Mode (Backend offline).');
          return { success: true };
        }
        return {
          success: false,
          message: 'Invalid credentials. Use admin@nepalfashionktm.com / admin123',
        };
      }
      return {
        success: false,
        message: err.message || 'Invalid admin email or password.',
      };
    }
  };

  const logoutAdmin = () => {
    setStoredToken('');
    setIsAdminAuthenticated(false);
    showToast('Admin logged out successfully.');
  };

  // --- Customer Account Auth, Profile, Wishlist & Order Tracking ---
  const loginCustomer = async (identifier, password) => {
    try {
      const res = await api.customerLogin(identifier, password);
      setStoredCustomerToken(res.token);
      setCustomerUser(res.customer);
      setIsCustomerAuthenticated(true);
      setCustomerOrders((res.orders || []).map(normalizeOrder));
      if (Array.isArray(res.customer?.wishlist)) {
        setWishlist(res.customer.wishlist);
      }
      setApiConnected(true);
      showToast(res.message || `Welcome back, ${res.customer.name}!`);
      return { success: true, customer: res.customer };
    } catch (err) {
      if (err.isNetworkError) {
        const cleanId = identifier.trim().toLowerCase();
        const found = customers.find(
          (c) =>
            (c.email && c.email.toLowerCase() === cleanId) ||
            c.phone.replace(/[^0-9]/g, '').endsWith(cleanId.replace(/[^0-9]/g, ''))
        );
        if (found && (password === 'customer123' || password === 'demo123')) {
          setCustomerUser(found);
          setIsCustomerAuthenticated(true);
          const matchedOrders = orders.filter(
            (o) =>
              o.customer.phone === found.phone ||
              (o.customer.email && o.customer.email.toLowerCase() === found.email?.toLowerCase())
          );
          setCustomerOrders(matchedOrders);
          showToast(`Signed in (Offline Demo) as ${found.name}`);
          return { success: true, customer: found };
        }
        return {
          success: false,
          message: 'Backend offline. Try demo: pooja.shrestha@gmail.com / customer123',
        };
      }
      return {
        success: false,
        message: err.message || 'Invalid email/phone or password.',
      };
    }
  };

  const registerCustomer = async (payload) => {
    try {
      const res = await api.customerRegister(payload);
      setStoredCustomerToken(res.token);
      setCustomerUser(res.customer);
      setIsCustomerAuthenticated(true);
      setCustomerOrders((res.orders || []).map(normalizeOrder));
      setApiConnected(true);
      showToast(res.message || 'Customer account created!');
      return { success: true, customer: res.customer };
    } catch (err) {
      if (err.isNetworkError) {
        const demoCustomer = {
          id: 'cust-' + Date.now(),
          name: payload.name,
          phone: payload.phone,
          email: payload.email || '',
          city: payload.city || 'Kathmandu',
          address: payload.address || '',
          wishlist,
          totalOrders: 0,
          totalSpent: 0,
          tier: 'Bronze',
        };
        setCustomers((prev) => [demoCustomer, ...prev]);
        setCustomerUser(demoCustomer);
        setIsCustomerAuthenticated(true);
        setCustomerOrders([]);
        showToast(`Account created (Offline Demo) for ${demoCustomer.name}!`);
        return { success: true, customer: demoCustomer };
      }
      return {
        success: false,
        message: err.message || 'Could not create customer account.',
      };
    }
  };

  const logoutCustomer = () => {
    setStoredCustomerToken('');
    setIsCustomerAuthenticated(false);
    setCustomerUser(null);
    setCustomerOrders([]);
    showToast('Signed out of your customer account.');
  };

  const updateCustomerProfile = async (updates) => {
    try {
      if (getStoredCustomerToken()) {
        const res = await api.customerUpdateProfile(updates);
        setCustomerUser(res.customer);
        if (Array.isArray(res.customer?.wishlist)) {
          setWishlist(res.customer.wishlist);
        }
        showToast(res.message || 'Account profile updated!');
        return { success: true, customer: res.customer };
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to update profile.');
        return { success: false, message: err.message };
      }
    }

    const updated = { ...(customerUser || {}), ...updates };
    setCustomerUser(updated);
    showToast('Profile saved locally.');
    return { success: true, customer: updated };
  };

  const toggleWishlist = async (productId) => {
    const exists = wishlist.includes(productId);
    const nextWishlist = exists
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];

    setWishlist(nextWishlist);
    showToast(exists ? 'Removed from your Wishlist.' : 'Saved to your Wishlist ♡');

    if (getStoredCustomerToken()) {
      try {
        const res = await api.customerUpdateProfile({ wishlist: nextWishlist });
        if (res?.customer) setCustomerUser(res.customer);
      } catch {
        // keep optimistic local wishlist
      }
    }
  };

  const refreshCustomerOrders = async () => {
    if (getStoredCustomerToken()) {
      try {
        const res = await api.customerGetOrders();
        if (Array.isArray(res?.orders)) {
          setCustomerOrders(res.orders.map(normalizeOrder));
        }
      } catch {
        // ignore
      }
    } else if (customerUser) {
      const matched = orders.filter(
        (o) =>
          o.customer.phone === customerUser.phone ||
          (o.customer.email && o.customer.email.toLowerCase() === customerUser.email?.toLowerCase())
      );
      setCustomerOrders(matched);
    }
  };

  const cancelCustomerOrder = async (orderId) => {
    try {
      if (getStoredCustomerToken()) {
        const res = await api.customerCancelOrder(orderId);
        const updated = normalizeOrder(res.order);
        setCustomerOrders((prev) =>
          prev.map((o) => (o.id === orderId || o._id === orderId ? updated : o))
        );
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o._id === orderId ? updated : o))
        );
        showToast(res.message || `Order ${orderId} cancelled.`);
        return { success: true, order: updated };
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Could not cancel order.');
        return { success: false, message: err.message };
      }
    }

    setCustomerOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, orderStatus: 'Cancelled' } : o))
    );
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, orderStatus: 'Cancelled' } : o))
    );
    showToast(`Order ${orderId} cancelled.`);
    return { success: true };
  };

  // --- Product CRUD Actions ---
  const addProduct = async (newProduct) => {
    try {
      if (getStoredToken()) {
        const res = await api.createProduct(newProduct);
        const created = normalizeProduct(res.product);
        setProducts((prev) => [created, ...prev]);
        setApiConnected(true);
        showToast(`Product "${created.name}" saved to MongoDB!`);
        return created;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to add product.');
        throw err;
      }
    }

    const id =
      newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') +
      '-' +
      Date.now().toString().slice(-4);
    const productToAdd = normalizeProduct({
      ...newProduct,
      id,
      rating: newProduct.rating || 5.0,
      reviewsCount: newProduct.reviewsCount || 1,
      price: Number(newProduct.price) || 0,
      originalPrice: Number(newProduct.originalPrice) || Number(newProduct.price) || 0,
      stock: Number(newProduct.stock) || 10,
    });
    setProducts((prev) => [productToAdd, ...prev]);
    showToast(`Product "${productToAdd.name}" added successfully!`);
    return productToAdd;
  };

  const updateProduct = async (updatedProduct) => {
    try {
      if (getStoredToken()) {
        const targetId = updatedProduct._id || updatedProduct.id;
        const res = await api.updateProduct(targetId, updatedProduct);
        const normalized = normalizeProduct(res.product);
        setProducts((prev) =>
          prev.map((p) => (p.id === updatedProduct.id || p._id === targetId ? normalized : p))
        );
        setApiConnected(true);
        showToast(`Product "${normalized.name}" updated in MongoDB!`);
        return normalized;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to update product.');
        return;
      }
    }

    const normalized = normalizeProduct(updatedProduct);
    setProducts((prev) =>
      prev.map((p) => (p.id === normalized.id ? { ...p, ...normalized } : p))
    );
    showToast(`Product "${normalized.name}" updated successfully!`);
  };

  const deleteProduct = async (id) => {
    const target = products.find((item) => item.id === id || item._id === id);
    try {
      if (getStoredToken() && target) {
        await api.deleteProduct(target._id || target.id);
        setProducts((prev) => prev.filter((item) => item.id !== id && item._id !== id));
        setApiConnected(true);
        showToast(`Product "${target.name}" deleted from MongoDB.`);
        return;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to delete product.');
        return;
      }
    }

    setProducts((prev) => prev.filter((item) => item.id !== id));
    showToast(`Product "${target?.name || 'Item'}" deleted.`);
  };

  // --- Order CRUD Actions ---
  const createOrder = async (orderData) => {
    const isAdminBooking = Boolean(orderData.isAdminManualOrder);

    if (!isAdminBooking && !isCustomerAuthenticated) {
      const msg = 'Please sign in or create a customer account to confirm your order.';
      showToast(msg);
      throw new Error(msg);
    }

    try {
      const res = await api.createOrder(
        {
          customer: orderData.customer,
          items: orderData.items.map((item) => ({
            productId: item._id,
            id: item.id,
            slug: item.slug || item.id,
            name: item.name,
            subtitle: item.subtitle,
            price: item.price,
            quantity: item.quantity,
            selectedSize: item.selectedSize,
            selectedColor: item.selectedColor,
          })),
          discountCode: orderData.discountCode || '',
          manualDiscountAmount:
            orderData.discountCode === 'MANUAL' ? orderData.discountAmount : 0,
          paymentMethod: orderData.paymentMethod || 'Cash On Delivery',
          paymentStatus: orderData.paymentStatus || 'Pending',
          notes: orderData.notes || '',
        },
        isAdminBooking ? 'admin' : 'customer'
      );

      const created = normalizeOrder(res.order);
      setOrders((prev) => [created, ...prev]);
      if (isCustomerAuthenticated) {
        setCustomerOrders((prev) => [created, ...prev]);
      }
      setApiConnected(true);

      // Refresh product stock and CRM if admin is authenticated
      api.getProducts().then((pRes) => {
        if (pRes?.products) setProducts(pRes.products.map(normalizeProduct));
      }).catch(() => {});

      if (getStoredToken()) {
        api.getCustomers().then((cRes) => {
          if (cRes?.customers) setCustomers(cRes.customers.map(normalizeCustomer));
        }).catch(() => {});
      }

      return created;
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to place order.');
        throw err;
      }
    }

    // Offline fallback
    const orderId =
      'NFKTM-' + new Date().getFullYear() + '-' + Math.floor(1000 + Math.random() * 9000);
    const newOrder = {
      id: orderId,
      date: new Date().toISOString(),
      customer: orderData.customer,
      items: orderData.items,
      subtotal: orderData.subtotal,
      discountCode: orderData.discountCode || '',
      discountAmount: orderData.discountAmount || 0,
      deliveryFee: orderData.deliveryFee || 0,
      total: orderData.total,
      paymentMethod: orderData.paymentMethod || 'Cash On Delivery',
      paymentStatus: orderData.paymentStatus || 'Pending',
      orderStatus: 'Pending',
      notes: orderData.notes || '',
    };

    setOrders((prev) => [newOrder, ...prev]);
    if (isCustomerAuthenticated) {
      setCustomerOrders((prev) => [newOrder, ...prev]);
    }
    setCustomers((prev) => {
      const existing = prev.find(
        (c) => c.phone === orderData.customer.phone || c.email === orderData.customer.email
      );
      if (existing) {
        return prev.map((c) =>
          c.id === existing.id
            ? {
                ...c,
                totalOrders: c.totalOrders + 1,
                totalSpent: c.totalSpent + newOrder.total,
                lastOrderDate: new Date().toISOString().slice(0, 10),
              }
            : c
        );
      }
      return [
        {
          id: 'cust-' + Date.now(),
          name: orderData.customer.name,
          phone: orderData.customer.phone,
          email: orderData.customer.email,
          city: orderData.customer.city || 'Kathmandu',
          totalOrders: 1,
          totalSpent: newOrder.total,
          tier: newOrder.total > 15000 ? 'VIP Gold' : 'Silver',
          lastOrderDate: new Date().toISOString().slice(0, 10),
        },
        ...prev,
      ];
    });

    return newOrder;
  };

  const updateOrderStatus = async (orderId, status, paymentStatus) => {
    try {
      if (getStoredToken()) {
        const res = await api.updateOrderStatus(orderId, {
          orderStatus: status,
          paymentStatus,
        });
        const updated = normalizeOrder(res.order);
        setOrders((prev) =>
          prev.map((o) => (o.id === orderId || o._id === orderId ? updated : o))
        );
        setApiConnected(true);
        showToast(`Order ${updated.id} status changed to "${updated.orderStatus}"`);
        return;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to update order status.');
        return;
      }
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? {
              ...o,
              orderStatus: status || o.orderStatus,
              paymentStatus: paymentStatus || o.paymentStatus,
            }
          : o
      )
    );
    showToast(`Order ${orderId} status changed to "${status}"`);
  };

  const deleteOrder = async (orderId) => {
    try {
      if (getStoredToken()) {
        await api.deleteOrder(orderId);
        setOrders((prev) => prev.filter((o) => o.id !== orderId && o._id !== orderId));
        setApiConnected(true);
        showToast(`Order ${orderId} deleted from MongoDB.`);
        return;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to delete order.');
        return;
      }
    }

    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    showToast(`Order ${orderId} deleted.`);
  };

  // --- Discount & Offers Actions ---
  const addDiscount = async (disc) => {
    try {
      if (getStoredToken()) {
        const res = await api.createDiscount(disc);
        const created = normalizeDiscount(res.discount);
        setDiscounts((prev) => [created, ...prev]);
        setApiConnected(true);
        showToast(`Offer coupon "${created.code}" created in MongoDB!`);
        return created;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to create coupon.');
        return;
      }
    }

    const newDisc = {
      ...disc,
      id: 'disc-' + Date.now(),
      usedCount: 0,
      isActive: true,
    };
    setDiscounts((prev) => [newDisc, ...prev]);
    showToast(`Offer coupon "${newDisc.code}" created!`);
  };

  const toggleDiscount = async (id) => {
    const target = discounts.find((d) => d.id === id || d._id === id);
    try {
      if (getStoredToken() && target) {
        const res = await api.toggleDiscount(target._id || target.id);
        const updated = normalizeDiscount(res.discount);
        setDiscounts((prev) =>
          prev.map((d) => (d.id === id || d._id === id ? updated : d))
        );
        setApiConnected(true);
        return;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to toggle coupon.');
        return;
      }
    }

    setDiscounts((prev) =>
      prev.map((d) => (d.id === id ? { ...d, isActive: !d.isActive } : d))
    );
  };

  const deleteDiscount = async (id) => {
    const target = discounts.find((d) => d.id === id || d._id === id);
    try {
      if (getStoredToken() && target) {
        await api.deleteDiscount(target._id || target.id);
        setDiscounts((prev) => prev.filter((d) => d.id !== id && d._id !== id));
        setApiConnected(true);
        showToast('Coupon offer removed from MongoDB.');
        return;
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to delete coupon.');
        return;
      }
    }

    setDiscounts((prev) => prev.filter((d) => d.id !== id));
    showToast('Coupon offer removed.');
  };

  const applyCouponCode = async (code, subtotal) => {
    try {
      const res = await api.validateCoupon(code, subtotal);
      setAppliedCoupon(res.coupon);
      setApiConnected(true);
      return {
        success: true,
        discountAmount: res.coupon.discountAmount,
        message: res.message,
      };
    } catch (err) {
      if (!err.isNetworkError) {
        return { success: false, message: err.message };
      }
    }

    // Offline fallback
    const cleanCode = code.trim().toUpperCase();
    const found = discounts.find((d) => d.code === cleanCode && d.isActive);
    if (!found) {
      return { success: false, message: 'Invalid or expired coupon code.' };
    }
    if (subtotal < found.minOrder) {
      return {
        success: false,
        message: `Coupon requires a minimum order of Rs. ${found.minOrder.toLocaleString()}.`,
      };
    }

    let discountAmount = 0;
    if (found.type === 'percentage') {
      discountAmount = Math.round((subtotal * found.value) / 100);
      if (found.maxDiscount && discountAmount > found.maxDiscount) {
        discountAmount = found.maxDiscount;
      }
    } else {
      discountAmount = found.value;
    }

    setAppliedCoupon({
      code: found.code,
      discountAmount,
      title: found.title,
    });

    return {
      success: true,
      discountAmount,
      message: `Coupon "${found.code}" applied! You saved Rs. ${discountAmount.toLocaleString()}.`,
    };
  };

  const removeCouponCode = () => {
    setAppliedCoupon(null);
    showToast('Coupon removed.');
  };

  // --- Settings Update (persists to MongoDB when authenticated) ---
  const updateStoreSettings = async (nextSettings) => {
    try {
      if (getStoredToken()) {
        const res = await api.updateSettings(nextSettings);
        if (res?.settings) {
          setStoreSettings((prev) => ({ ...prev, ...res.settings }));
          setApiConnected(true);
          return res.settings;
        }
      }
    } catch (err) {
      if (!err.isNetworkError) {
        showToast(err.message || 'Failed to save store settings.');
        return;
      }
    }
    setStoreSettings(nextSettings);
    return nextSettings;
  };

  // --- Invoice Modal Opener ---
  const openInvoiceForOrder = (order) => {
    setInvoiceOrder(order);
    setIsInvoiceOpen(true);
  };

  const closeInvoice = () => {
    setIsInvoiceOpen(false);
    setInvoiceOrder(null);
  };

  // --- Cart Actions ---
  const addToCart = (newItem) => {
    setCartItems((prev) => {
      const existingIndex = prev.findIndex(
        (i) =>
          i.id === newItem.id &&
          i.selectedSize === newItem.selectedSize &&
          (i.selectedColor || '') === (newItem.selectedColor || '')
      );
      if (existingIndex > -1) {
        const updated = [...prev];
        updated[existingIndex].quantity += newItem.quantity || 1;
        return updated;
      }
      return [...prev, newItem];
    });
    showToast(`Added ${newItem.name} (${newItem.selectedSize}) to your bag!`);
  };

  const updateCartQuantity = (id, size, newQty, color) => {
    if (newQty <= 0) {
      removeFromCart(id, size, color);
      return;
    }
    setCartItems((prev) =>
      prev.map((item) =>
        item.id === id &&
        item.selectedSize === size &&
        (color === undefined || (item.selectedColor || '') === (color || ''))
          ? { ...item, quantity: newQty }
          : item
      )
    );
  };

  const removeFromCart = (id, size, color) => {
    setCartItems((prev) =>
      prev.filter(
        (item) =>
          !(
            item.id === id &&
            item.selectedSize === size &&
            (color === undefined || (item.selectedColor || '') === (color || ''))
          )
      )
    );
    showToast('Item removed from bag.');
  };

  const clearCart = () => {
    setCartItems([]);
    setAppliedCoupon(null);
  };

  // Reset to default sample data
  const resetToSampleData = () => {
    setProducts(initialProducts);
    setOrders(initialOrders);
    setDiscounts(initialDiscounts);
    setCustomers(initialCustomers);
    setStoreSettings(initialStoreSettings);
    showToast('Local cache reset to default demo records.');
  };

  return (
    <StoreContext.Provider
      value={{
        apiConnected,
        // View & Navigation
        currentView,
        setCurrentView,
        adminTab,
        setAdminTab,
        // Authentication
        isAdminAuthenticated,
        adminUser,
        loginAdmin,
        logoutAdmin,
        // Customer Account Auth, Orders & Wishlist
        isCustomerAuthenticated,
        customerUser,
        customerOrders,
        wishlist,
        loginCustomer,
        registerCustomer,
        logoutCustomer,
        updateCustomerProfile,
        toggleWishlist,
        refreshCustomerOrders,
        cancelCustomerOrder,
        // Products
        products,
        addProduct,
        updateProduct,
        deleteProduct,
        // Orders
        orders,
        createOrder,
        updateOrderStatus,
        deleteOrder,
        // Invoices
        invoiceOrder,
        isInvoiceOpen,
        openInvoiceForOrder,
        closeInvoice,
        // Discounts
        discounts,
        addDiscount,
        toggleDiscount,
        deleteDiscount,
        appliedCoupon,
        applyCouponCode,
        removeCouponCode,
        // Customers
        customers,
        // Settings
        storeSettings,
        setStoreSettings: updateStoreSettings,
        updateStoreSettings,
        // Cart
        cartItems,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        // Analytics
        sampleHistoricalSales,
        // Toast
        toastMessage,
        showToast,
        setToastMessage,
        // Utilities
        resetToSampleData,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export const useStore = () => {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};
