import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest, mapCartItemFromApi, mapOrderFromApi } from "../utils/api";
import {
  DEFAULT_CUSTOM_COMPONENTS,
  resolvePackageSpecMeta,
} from "../data/componentCatalog";
import { useAuth } from "./AuthContext";
import { useCatalog } from "./CatalogContext";

const CartOrderContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

export function CartOrderProvider({ children }) {
  const { currentUser } = useAuth();
  const { products, refreshProducts } = useCatalog();

  const [cart, setCart] = useState(() => loadStorage("vs_cart", []));
  const [customCartItems, setCustomCartItems] = useState(() =>
    loadStorage("vs_custom_cart_v1", [])
  );
  const [directCheckoutItem, setDirectCheckoutItem] = useState(() =>
    loadStorage("vs_direct_checkout_v1", null)
  );
  const [orders, setOrders] = useState(() => loadStorage("vs_orders", []));
  const [selectedBaseProductId, setSelectedBaseProductId] = useState(() =>
    loadStorage("vs_base_product_id", null)
  );
  const [customComponents, setCustomComponents] = useState(() =>
    loadStorage("vs_custom_components_v3", DEFAULT_CUSTOM_COMPONENTS)
  );
  const [checkoutMode, setCheckoutMode] = useState(() =>
    loadStorage("vs_checkout_mode_v1", "cart")
  ); // "cart" | "direct" | "custom"

  const resolvedBaseProductId =
    selectedBaseProductId &&
      products.some((p) => Number(p.id) === Number(selectedBaseProductId))
      ? Number(selectedBaseProductId)
      : products[0]?.id ?? null;

  useEffect(() => {
    localStorage.setItem("vs_cart", JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem("vs_custom_cart_v1", JSON.stringify(customCartItems));
  }, [customCartItems]);

  useEffect(() => {
    localStorage.setItem(
      "vs_direct_checkout_v1",
      JSON.stringify(directCheckoutItem)
    );
  }, [directCheckoutItem]);

  useEffect(() => {
    localStorage.setItem("vs_checkout_mode_v1", JSON.stringify(checkoutMode));
  }, [checkoutMode]);

  useEffect(() => {
    localStorage.setItem("vs_orders", JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(
      "vs_base_product_id",
      JSON.stringify(selectedBaseProductId)
    );
  }, [selectedBaseProductId]);

  useEffect(() => {
    localStorage.setItem(
      "vs_custom_components_v3",
      JSON.stringify(customComponents)
    );
  }, [customComponents]);

  const selectBasePackage = useCallback((product, overrideSelection = null) => {
    if (!product) return;
    const { baseCounts } = resolvePackageSpecMeta(product);
    setSelectedBaseProductId(product.id);
    setCustomComponents(overrideSelection || baseCounts);
  }, []);

  const refreshCart = useCallback(async () => {
    if (currentUser?.role === "admin") {
      setCart([]);
      setCustomCartItems([]);
      return [];
    }
    const cartRes = await apiRequest("/api/cart");
    const mappedCart = (cartRes.cart?.items || []).map(mapCartItemFromApi);
    setCart(mappedCart);
    return mappedCart;
  }, [currentUser]);

  const refreshOrders = useCallback(async () => {
    if (!currentUser || !localStorage.getItem("vs_token")) return [];
    const ordersPath =
      currentUser?.role === "admin" ? "/api/admin/orders" : "/api/orders";
    const ordersRes = await apiRequest(ordersPath);
    const mapped = (ordersRes.orders?.data || []).map(mapOrderFromApi);
    setOrders(mapped);
    return mapped;
  }, [currentUser]);

  const loadUserCartAndOrders = useCallback(async () => {
    if (currentUser?.role === "admin") {
      setCart([]);
      setCustomCartItems([]);
      setDirectCheckoutItem(null);
      await refreshOrders();
      return;
    }
    await Promise.all([refreshCart(), refreshOrders()]);
  }, [currentUser, refreshCart, refreshOrders]);

  useEffect(() => {
    if (!currentUser || !localStorage.getItem("vs_token")) {
      setCart([]);
      setCustomCartItems([]);
      setOrders([]);
      return;
    }

    loadUserCartAndOrders().catch((err) =>
      console.error("Gagal memuat keranjang/pesanan:", err)
    );
  }, [currentUser, loadUserCartAndOrders]);

  const buildOrderSnapshot = useCallback((baseProduct, build, qty = 1) => {
    const safeQty = Math.min(20, Math.max(1, Number(qty) || 1));
    const effectiveType = build?.purchaseType || "package";
    const activeComponents = (build?.breakdown || []).filter((c) => c.qty > 0);
    const counts = {
      solar_panel: Number(build?.counts?.solar_panel || 0),
      inverter: Number(build?.counts?.inverter || 0),
      battery: Number(build?.counts?.battery || 0),
      inverter_tier: build?.counts?.inverter_tier || "6300",
      battery_tier: build?.counts?.battery_tier || "100ah",
      purchase_type: effectiveType,
    };

    const formatVariantSuffix = (comp) => {
      if (comp.key === "inverter") {
        return comp.tierKey === "8300" ? "8300 VA" : "6300 VA";
      }
      if (comp.key === "battery") {
        return (comp.tierKey || "100ah").toUpperCase();
      }
      return "650W";
    };

    let title = baseProduct?.name || "Paket PLTS Custom";
    let subtitle = `${build?.totalWp ? `${Number(build.totalWp).toLocaleString("id-ID")} Wp • ` : ""
      }${baseProduct?.category_name || "PLTS Off-Grid Hybrid"}`;
    let baseProductId = baseProduct?.id ? Number(baseProduct.id) : null;
    let productSnapshot = baseProduct
      ? {
        id: baseProduct.id,
        name: baseProduct.name,
        img: baseProduct.img || null,
        img_url: baseProduct.img_url || null,
        updated_at: baseProduct.updated_at || null,
        capacity_wp: baseProduct.capacity_wp || 0,
      }
      : { name: title };

    if (effectiveType === "component") {
      baseProductId = null;
      if (activeComponents.length === 1) {
        const only = activeComponents[0];
        title = `${only.name} (${formatVariantSuffix(only)})`;
        productSnapshot = {
          name: title,
          img_url: only.image || null,
        };
      } else {
        const shortParts = activeComponents.map((c) => {
          const shortName =
            c.key === "solar_panel"
              ? "Panel Surya"
              : c.key === "inverter"
                ? "Inverter"
                : "Baterai";
          return `${c.qty}× ${shortName}`;
        });
        title = `Komponen Satuan (${shortParts.join(", ")})`;
        productSnapshot = {
          name: title,
          img_url: activeComponents[0]?.image || null,
        };
      }
      subtitle = activeComponents
        .map((c) => `${c.qty}× ${c.name} ${formatVariantSuffix(c)}`)
        .join(" • ");
    } else if (build?.isCustomized) {
      title = `${baseProduct?.name || "Paket PLTS"} (Custom)`;
      subtitle = activeComponents
        .map((c) => `${c.qty}× ${c.name}`)
        .join(" • ");
    } else {
      subtitle = `${baseProduct?.capacity_wp
        ? `${Number(baseProduct.capacity_wp).toLocaleString("id-ID")} Wp • `
        : ""
        }${baseProduct?.category_name || "Paket Standar"}`;
    }

    return {
      signature: JSON.stringify({ baseProductId, counts }),
      base_product_id: baseProductId,
      base_product_name: baseProduct?.name || null,
      product_snapshot: productSnapshot,
      category:
        effectiveType === "component"
          ? "Komponen Satuan"
          : baseProduct?.category_name || "Paket PLTS",
      title,
      subtitle,
      is_customized: Boolean(build?.isCustomized),
      purchase_type: effectiveType,
      unit_price: Number(build?.totalPrice || baseProduct?.price || 0),
      qty: safeQty,
      max_qty:
        !build?.isCustomized && baseProduct?.stock
          ? Math.max(1, Number(baseProduct.stock))
          : 20,
      total_wp: Number(build?.totalWp || 0),
      total_kwh: Number(build?.totalKwh || 0),
      counts,
      components: activeComponents.map((comp) => ({
        key: comp.key,
        name: comp.name,
        subtitle: comp.subtitle,
        qty: comp.qty,
        price: comp.price,
        subtotal: comp.subtotal,
        image: comp.image,
        tierKey: comp.tierKey,
      })),
    };
  }, []);

  const addToCart = async (product, qty = 1) => {
    if (currentUser?.role === "admin") {
      alert("Akun Admin hanya dapat melihat produk dan tidak dapat membeli.");
      return false;
    }
    if (!localStorage.getItem("vs_token")) {
      alert(
        "Silakan Masuk atau Daftar akun terlebih dahulu untuk menambah ke keranjang."
      );
      return false;
    }
    try {
      await apiRequest("/api/cart", {
        method: "POST",
        body: JSON.stringify({ product_id: product.id, quantity: qty }),
      });
      await refreshCart();
      return true;
    } catch (err) {
      alert(err.message);
      return false;
    }
  };

  const addCustomToCart = (baseProduct, build, qty = 1) => {
    if (currentUser?.role === "admin") {
      alert("Akun Admin hanya dapat melihat produk dan tidak dapat membeli.");
      return false;
    }
    if (!localStorage.getItem("vs_token")) {
      alert(
        "Silakan Masuk atau Daftar akun terlebih dahulu untuk menambah ke keranjang."
      );
      return false;
    }
    if (!build || Number(build.totalItems || 0) <= 0) {
      alert("Pilih minimal 1 komponen untuk ditambahkan ke keranjang.");
      return false;
    }

    const snapshot = buildOrderSnapshot(baseProduct, build, qty);
    setCustomCartItems((prev) => {
      const existing = prev.find(
        (item) => item.signature === snapshot.signature
      );
      if (existing) {
        return prev.map((item) =>
          item.custom_id === existing.custom_id
            ? {
              ...item,
              qty: Math.min(20, item.qty + snapshot.qty),
            }
            : item
        );
      }
      return [
        ...prev,
        {
          ...snapshot,
          custom_id: `custom-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
        },
      ];
    });
    return true;
  };

  const updateCustomCartQty = (customId, nextQty) => {
    setCustomCartItems((prev) => {
      if (nextQty <= 0) {
        return prev.filter((item) => item.custom_id !== customId);
      }
      return prev.map((item) =>
        item.custom_id === customId
          ? { ...item, qty: Math.min(item.max_qty || 20, Math.max(1, nextQty)) }
          : item
      );
    });
  };

  const removeCustomCartItem = (customId) => {
    setCustomCartItems((prev) =>
      prev.filter((item) => item.custom_id !== customId)
    );
  };

  const updateCustomCartItemConfig = (customId, baseProduct, build) => {
    if (!build || Number(build.totalItems || 0) <= 0) return;
    setCustomCartItems((prev) =>
      prev.map((item) => {
        if (item.custom_id !== customId) return item;
        const updated = buildOrderSnapshot(baseProduct, build, item.qty);
        return { ...updated, custom_id: item.custom_id };
      })
    );
  };

  const startDirectCheckout = (baseProduct, build, qty = 1) => {
    if (!build || Number(build.totalItems || 0) <= 0) return null;
    const snapshot = buildOrderSnapshot(baseProduct, build, qty);
    const nextDirect = {
      ...snapshot,
      direct_id: `direct-${Date.now()}`,
    };
    if (baseProduct?.id) {
      setSelectedBaseProductId(baseProduct.id);
    }
    setCustomComponents(snapshot.counts);
    setDirectCheckoutItem(nextDirect);
    setCheckoutMode("direct");
    return nextDirect;
  };

  const updateDirectCheckoutItem = (baseProduct, build, qty = null) => {
    if (!build || Number(build.totalItems || 0) <= 0) return;
    setDirectCheckoutItem((prev) => {
      const targetQty = qty ?? prev?.qty ?? 1;
      const snapshot = buildOrderSnapshot(baseProduct, build, targetQty);
      return {
        ...snapshot,
        direct_id: prev?.direct_id || `direct-${Date.now()}`,
      };
    });
  };

  const clearDirectCheckout = () => {
    setDirectCheckoutItem(null);
    setCheckoutMode("cart");
  };

  const buildComponentSnapshot = useCallback(
    (component, variant, qty = 1, note = "") => {
      const maxStock = Math.min(500, Math.max(1, Number(component?.stock || 20)));
      const safeQty = Math.min(maxStock, Math.max(1, Number(qty) || 1));
      const cleanNote = String(note || "").trim();
      const variantLabel = variant?.label || "";
      const title = `${component.shortName || component.name} — ${variantLabel}`;
      const subtitleParts = [component.category, component.subCategory];
      if (cleanNote) {
        subtitleParts.push(`Catatan: ${cleanNote}`);
      }

      return {
        item_kind: "catalog_component",
        signature: JSON.stringify({
          item_kind: "catalog_component",
          component_slug: component.slug,
          variant_key: variant.key,
          note: cleanNote,
        }),
        component_slug: component.slug,
        variant_key: variant.key,
        variant_label: variantLabel,
        note: cleanNote,
        base_product_id: null,
        product_snapshot: {
          name: component.name,
          component_slug: component.slug,
          img_url: component.image || null,
        },
        category: component.category,
        title,
        subtitle: subtitleParts.join(" • "),
        is_customized: false,
        purchase_type: "component",
        unit_price: Number(variant.price || 0),
        qty: safeQty,
        max_qty: maxStock,
        components: [
          {
            key: component.slug,
            name: component.shortName || component.name,
            subtitle: variantLabel,
            qty: 1,
            price: Number(variant.price || 0),
            subtotal: Number(variant.price || 0),
            image: component.image || null,
          },
        ],
      };
    },
    []
  );

  const addComponentToCart = (component, variant, qty = 1, note = "") => {
    if (currentUser?.role === "admin") {
      alert("Akun Admin hanya dapat melihat produk dan tidak dapat membeli.");
      return false;
    }
    if (!localStorage.getItem("vs_token")) {
      alert(
        "Silakan Masuk atau Daftar akun terlebih dahulu untuk menambah ke keranjang."
      );
      return false;
    }
    if (!component || !variant) return false;
    const snapshot = buildComponentSnapshot(component, variant, qty, note);
    setCustomCartItems((prev) => {
      const existing = prev.find(
        (item) => item.signature === snapshot.signature
      );
      if (existing) {
        return prev.map((item) =>
          item.custom_id === existing.custom_id
            ? {
              ...item,
              qty: Math.min(snapshot.max_qty, item.qty + snapshot.qty),
            }
            : item
        );
      }
      return [
        ...prev,
        {
          ...snapshot,
          custom_id: `comp-${Date.now()}-${Math.random()
            .toString(36)
            .slice(2, 6)}`,
        },
      ];
    });
    return true;
  };

  const startComponentDirectCheckout = (
    component,
    variant,
    qty = 1,
    note = ""
  ) => {
    if (currentUser?.role === "admin") {
      alert("Akun Admin hanya dapat melihat produk dan tidak dapat membeli.");
      return null;
    }
    if (!component || !variant) return null;
    const snapshot = buildComponentSnapshot(component, variant, qty, note);
    const nextDirect = {
      ...snapshot,
      direct_id: `direct-${Date.now()}`,
    };
    setDirectCheckoutItem(nextDirect);
    setCheckoutMode("direct");
    return nextDirect;
  };

  const updateCartQty = async (productId, qty) => {
    const target = cart.find((item) => item.product.id === productId);
    if (!target?.cart_item_id) return;

    try {
      if (qty <= 0) {
        await apiRequest(`/api/cart/items/${target.cart_item_id}`, {
          method: "DELETE",
        });
      } else {
        await apiRequest(`/api/cart/items/${target.cart_item_id}`, {
          method: "PUT",
          body: JSON.stringify({
            quantity: Math.min(target.product.stock, qty),
          }),
        });
      }
      await refreshCart();
    } catch (err) {
      alert(err.message);
    }
  };

  const toApiCustomItemPayload = (item) => {
    if (item.item_kind === "catalog_component" || item.component_slug) {
      return {
        item_kind: "catalog_component",
        component_slug: item.component_slug,
        variant_key: item.variant_key,
        quantity: Math.min(500, Math.max(1, Number(item.qty || 1))),
        ...(item.note ? { note: String(item.note).slice(0, 200) } : {}),
      };
    }

    return {
      base_product_id: item.base_product_id
        ? Number(item.base_product_id)
        : null,
      purchase_type: item.purchase_type || "package",
      solar_panel: Number(item.counts?.solar_panel || 0),
      inverter: Number(item.counts?.inverter || 0),
      battery: Number(item.counts?.battery || 0),
      inverter_tier: item.counts?.inverter_tier || "6300",
      battery_tier: item.counts?.battery_tier || "100ah",
      quantity: Math.min(20, Math.max(1, Number(item.qty || 1))),
    };
  };

  const createOrder = async ({
    customerName,
    phone,
    address,
    city,
    province,
    postalCode,
    paymentMethod,
    shippingCourier = null,
    notes,
    baseProductId = null,
    customComponents: customPayload = null,
    directItem = null,
    customItems = null,
    directCheckout = false,
  }) => {
    if (currentUser?.role === "admin") {
      throw new Error(
        "Akun Admin hanya dapat melihat produk dan mengelola pesanan, tidak dapat membeli."
      );
    }

    const isDirect = Boolean(directCheckout || directItem);
    const apiCustomItems = directItem
      ? [toApiCustomItemPayload(directItem)]
      : Array.isArray(customItems) && customItems.length > 0
        ? customItems.map(toApiCustomItemPayload)
        : [];

    const res = await apiRequest("/api/checkout", {
      method: "POST",
      body: JSON.stringify({
        customer_name: customerName,
        phone,
        address,
        city,
        province,
        postal_code: postalCode,
        payment_method: paymentMethod || "transfer_manual",
        ...(shippingCourier ? { shipping_courier: shippingCourier } : {}),
        notes,
        direct_checkout: isDirect,
        ...(apiCustomItems.length > 0 ? { custom_items: apiCustomItems } : {}),
        ...(isDirect && !directItem && baseProductId
          ? { base_product_id: Number(baseProductId) }
          : {}),
        ...(isDirect && !directItem && customPayload
          ? { custom_components: customPayload }
          : {}),
        ...(!isDirect && baseProductId && customPayload
          ? {
            base_product_id: Number(baseProductId),
            custom_components: customPayload,
          }
          : {}),
      }),
    });

    const newOrder = mapOrderFromApi(res.order);
    setOrders((prev) => [newOrder, ...prev]);

    if (isDirect) {
      setDirectCheckoutItem(null);
    } else {
      setCart([]);
      setCustomCartItems([]);
    }
    setCheckoutMode("cart");

    await refreshProducts();

    return { ok: true, order: newOrder };
  };

  // Meminta token pembayaran online dari backend berdasarkan ID pesanan.
  const createMidtransPayment = useCallback(
    async (orderId, { paymentMethod = null, forceNew = false } = {}) => {
      if (!orderId) {
        throw new Error("ID pesanan tidak ditemukan.");
      }

      const bodyPayload = {};
      if (paymentMethod) bodyPayload.payment_method = paymentMethod;
      if (forceNew) bodyPayload.force_new = true;

      const res = await apiRequest(`/api/orders/${orderId}/payment`, {
        method: "POST",
        ...(Object.keys(bodyPayload).length > 0
          ? { body: JSON.stringify(bodyPayload) }
          : {}),
      });

      if (res?.payment_method) {
        setOrders((prev) =>
          prev.map((order) =>
            Number(order.order_id) === Number(orderId)
              ? {
                  ...order,
                  payment_method: res.payment_method,
                  midtrans_payment_type: forceNew
                    ? null
                    : order.midtrans_payment_type,
                  has_snap_token: Boolean(
                    res.snap_token || order.has_snap_token
                  ),
                  payment_url: res.payment_url || order.payment_url,
                }
              : order
          )
        );
      }

      return res;
    },
    []
  );

  // Menyinkronkan status pembayaran langsung ke Midtrans API agar responsif di lokal/webhook delay.
  const syncMidtransPayment = useCallback(async (orderId) => {
    if (!orderId) {
      throw new Error("ID pesanan tidak ditemukan.");
    }

    const res = await apiRequest(`/api/orders/${orderId}/payment/sync`, {
      method: "POST",
    });
    const syncedOrder = res.order ? mapOrderFromApi(res.order) : null;

    if (syncedOrder) {
      setOrders((prev) =>
        prev.map((order) =>
          Number(order.order_id) === Number(syncedOrder.order_id)
            ? syncedOrder
            : order
        )
      );
    }

    return {
      order: syncedOrder,
      midtrans_status: res.midtrans_status || null,
      message: res.message || "",
    };
  }, []);

  // Membuka popup pembayaran online dan menyinkronkan status pesanan segera setelah selesai.
  const openMidtransSnap = useCallback(
    async (
      orderId,
      { paymentMethod = null, forceNew = false, onComplete } = {}
    ) => {
      if (!window.snap || typeof window.snap.pay !== "function") {
        throw new Error(
          "Layanan pembayaran online belum siap. Muat ulang halaman dan coba kembali."
        );
      }

      const paymentResult = await createMidtransPayment(orderId, {
        paymentMethod,
        forceNew,
      });
      const snapToken = paymentResult?.token || paymentResult?.snap_token;

      if (!snapToken) {
        throw new Error(
          "Sesi pembayaran belum diterima dari server. Pesanan Anda tersimpan sebagai belum dibayar."
        );
      }

      const finalizeResult = async (resultType) => {
        let syncResult = null;
        try {
          syncResult = await syncMidtransPayment(orderId);
        } catch {
          await refreshOrders().catch(() => { });
        }
        if (typeof onComplete === "function") {
          onComplete({
            resultType,
            orderId,
            order: syncResult?.order || null,
            midtransStatus: syncResult?.midtrans_status || null,
            message: syncResult?.message || "",
          });
        }
      };

      window.snap.pay(snapToken, {
        onSuccess: () => finalizeResult("success"),
        onPending: () => finalizeResult("pending"),
        onError: () => finalizeResult("error"),
        onClose: () => finalizeResult("closed"),
      });

      return paymentResult;
    },
    [createMidtransPayment, syncMidtransPayment, refreshOrders]
  );

  const updateOrderStatus = async (orderId, status) => {
    const target = orders.find(
      (o) => o.order_id === orderId || o.id === orderId
    );
    const numericId = target?.order_id ?? orderId;
    const res = await apiRequest(`/api/admin/orders/${numericId}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    const updated = mapOrderFromApi(res.order);
    setOrders((prev) =>
      prev.map((order) =>
        order.order_id === numericId || order.id === orderId ? updated : order
      )
    );
    if (status === "cancelled") {
      await refreshProducts();
    }
    return updated;
  };

  const updateOrderPaymentStatus = async (orderId, paymentStatus) => {
    const target = orders.find(
      (o) => o.order_id === orderId || o.id === orderId
    );
    const numericId = target?.order_id ?? orderId;
    const res = await apiRequest(
      `/api/admin/orders/${numericId}/payment-status`,
      {
        method: "PATCH",
        body: JSON.stringify({ payment_status: paymentStatus }),
      }
    );
    const updated = mapOrderFromApi(res.order);
    setOrders((prev) =>
      prev.map((order) =>
        order.order_id === numericId || order.id === orderId ? updated : order
      )
    );
    return updated;
  };

  const cartCount =
    cart.reduce((sum, item) => sum + item.qty, 0) +
    customCartItems.reduce((sum, item) => sum + item.qty, 0);

  return (
    <CartOrderContext.Provider
      value={{
        cart,
        setCart,
        customCartItems,
        setCustomCartItems,
        directCheckoutItem,
        setDirectCheckoutItem,
        cartCount,
        orders,
        setOrders,
        selectedBaseProductId: resolvedBaseProductId,
        setSelectedBaseProductId,
        selectBasePackage,
        customComponents,
        setCustomComponents,
        checkoutMode,
        setCheckoutMode,
        refreshCart,
        refreshOrders,
        loadUserCartAndOrders,
        addToCart,
        addCustomToCart,
        addComponentToCart,
        updateCartQty,
        updateCustomCartQty,
        removeCustomCartItem,
        updateCustomCartItemConfig,
        startDirectCheckout,
        startComponentDirectCheckout,
        updateDirectCheckoutItem,
        clearDirectCheckout,
        createOrder,
        createMidtransPayment,
        syncMidtransPayment,
        openMidtransSnap,
        updateOrderStatus,
        updateOrderPaymentStatus,
      }}
    >
      {children}
    </CartOrderContext.Provider>
  );
}

export const useCartOrder = () => useContext(CartOrderContext);