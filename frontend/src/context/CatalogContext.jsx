import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { CATEGORIES, INITIAL_PRODUCTS, INITIAL_REVIEWS } from "../data/velasolarisData";
import {
  apiRequest,
  mapCategoryFromApi,
  mapProductFromApi,
  mapReviewFromApi,
} from "../utils/api";
import { useAuth } from "./AuthContext";

const CatalogContext = createContext(null);

const loadStorage = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
};

const syncProductsWithInitial = (savedProducts, initialProducts) => {
  if (!Array.isArray(savedProducts) || savedProducts.length === 0) {
    return initialProducts;
  }

  const initialMap = new Map(initialProducts.map((item) => [item.id, item]));
  const merged = savedProducts.map((savedItem) => {
    const initialItem = initialMap.get(savedItem.id);
    if (!initialItem) return savedItem;

    return {
      ...initialItem,
      ...savedItem,
      price: initialItem.price,
      stock:
        typeof savedItem.stock === "number" ? savedItem.stock : initialItem.stock,
    };
  });

  initialProducts.forEach((initialItem) => {
    if (!merged.some((item) => item.id === initialItem.id)) {
      merged.push(initialItem);
    }
  });

  return merged;
};

export function CatalogProvider({ children }) {
  const { currentUser } = useAuth();

  const [categories, setCategories] = useState(CATEGORIES);
  const [products, setProducts] = useState(() => {
    const saved = loadStorage("vs_products", INITIAL_PRODUCTS);
    return syncProductsWithInitial(saved, INITIAL_PRODUCTS);
  });
  const [reviews, setReviews] = useState(() =>
    loadStorage("vs_reviews", INITIAL_REVIEWS)
  );

  useEffect(() => {
    localStorage.setItem("vs_products", JSON.stringify(products));
  }, [products]);

  useEffect(() => {
    localStorage.setItem("vs_reviews", JSON.stringify(reviews));
  }, [reviews]);

  const refreshCategories = useCallback(async () => {
    const res = await apiRequest("/api/categories");
    const list = (res.data || []).map(mapCategoryFromApi);
    if (list.length > 0) {
      setCategories(list);
    }
    return list;
  }, []);

  const fetchProductReviews = useCallback(async (productId) => {
    const res = await apiRequest(`/api/products/${productId}/reviews`);
    const list = (res.data?.data || []).map(mapReviewFromApi);
    setReviews((prev) => [
      ...list,
      ...prev.filter((rev) => Number(rev.product_id) !== Number(productId)),
    ]);
    return list;
  }, []);

  const refreshProducts = useCallback(async () => {
    const res = await apiRequest("/api/products?per_page=100");
    const list = (res.data || []).map(mapProductFromApi);
    if (list.length > 0) {
      setProducts(list);
      const packageItems = list.filter(
        (prod) => prod.product_type !== "component"
      );
      const reviewResults = await Promise.allSettled(
        packageItems.map((prod) => apiRequest(`/api/products/${prod.id}/reviews`))
      );
      const allReviews = reviewResults.flatMap((result) =>
        result.status === "fulfilled"
          ? (result.value.data?.data || []).map(mapReviewFromApi)
          : []
      );
      setReviews(allReviews);
    }
    return list;
  }, []);

  const refreshAdminReviews = useCallback(async () => {
    const res = await apiRequest("/api/admin/reviews");
    const list = (res.data || []).map(mapReviewFromApi);
    setReviews(list);
    return list;
  }, []);

  useEffect(() => {
    refreshCategories().catch((err) =>
      console.error("Gagal memuat kategori:", err)
    );
    refreshProducts().catch((err) =>
      console.error("Gagal memuat produk:", err)
    );
  }, [refreshCategories, refreshProducts]);

  useEffect(() => {
    if (currentUser?.role === "admin" && localStorage.getItem("vs_token")) {
      refreshAdminReviews().catch((err) =>
        console.error("Gagal memuat ulasan admin:", err)
      );
    }
  }, [currentUser, refreshAdminReviews]);

  const addProduct = async (payload) => {
    const isFormData = payload instanceof FormData;
    const res = await apiRequest("/api/products", {
      method: "POST",
      body: isFormData ? payload : JSON.stringify(payload),
    });
    const created = mapProductFromApi(res.data || res);
    await refreshProducts();
    return created;
  };

  const updateProduct = async (productId, payload) => {
    const isFormData = payload instanceof FormData;
    if (isFormData) {
      payload.append("_method", "PUT");
    }
    const res = await apiRequest(`/api/products/${productId}`, {
      method: isFormData ? "POST" : "PUT",
      body: isFormData ? payload : JSON.stringify(payload),
    });
    const updated = mapProductFromApi(res.data || res);
    await refreshProducts();
    return updated;
  };

  const deleteProduct = async (productId) => {
    await apiRequest(`/api/products/${productId}`, {
      method: "DELETE",
    });
    setProducts((prev) => prev.filter((p) => Number(p.id) !== Number(productId)));
  };

  const addReview = async ({ productId, rating, comment }) => {
    const res = await apiRequest("/api/reviews", {
      method: "POST",
      body: JSON.stringify({
        product_id: Number(productId),
        rating: Number(rating),
        review: comment,
      }),
    });
    const mapped = mapReviewFromApi(res.data);
    setReviews((prev) => [mapped, ...prev]);
    return mapped;
  };

  const deleteReview = async (reviewId) => {
    const path =
      currentUser?.role === "admin"
        ? `/api/admin/reviews/${reviewId}`
        : `/api/reviews/${reviewId}`;
    await apiRequest(path, { method: "DELETE" });
    setReviews((prev) => prev.filter((rev) => Number(rev.id) !== Number(reviewId)));
  };

  return (
    <CatalogContext.Provider
      value={{
        categories,
        setCategories,
        products,
        setProducts,
        reviews,
        setReviews,
        refreshCategories,
        refreshProducts,
        fetchProductReviews,
        refreshAdminReviews,
        addProduct,
        updateProduct,
        deleteProduct,
        addReview,
        deleteReview,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export const useCatalog = () => useContext(CatalogContext);