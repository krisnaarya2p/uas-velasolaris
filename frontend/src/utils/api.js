export const API_BASE_URL = (
    import.meta.env.VITE_API_BASE_URL || ""
).replace(/\/+$/, "");

export function resolveApiUrl(path = "") {
    const value = String(path || "");
    if (!value) return API_BASE_URL || "";
    if (value.startsWith("http://") || value.startsWith("https://")) {
        return value;
    }
    const normalizedPath = value.startsWith("/") ? value : `/${value}`;
    return `${API_BASE_URL}${normalizedPath}`;
}

export async function apiRequest(path, options = {}) {
    const token = localStorage.getItem("vs_token");
    const headers = {
        Accept: "application/json",
        ...(options.body instanceof FormData
            ? {}
            : { "Content-Type": "application/json" }),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers,
    };

    const res = await fetch(resolveApiUrl(path), { ...options, headers });
    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
        const firstValidationError = data.errors
            ? Object.values(data.errors).flat()[0]
            : null;
        throw new Error(
            firstValidationError ||
                data.message ||
                "Terjadi kesalahan pada server."
        );
    }
    return data;
}

export const ORDER_STATUS_LABELS = {
    pending: "Menunggu Konfirmasi Teknis",
    processing: "Survei Lokasi",
    shipped: "Proses Instalasi",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

export const COMPONENT_ORDER_STATUS_LABELS = {
    pending: "Menunggu Diproses",
    processing: "Sedang Dikemas",
    shipped: "Dalam Pengiriman",
    completed: "Selesai",
    cancelled: "Dibatalkan",
};

export function getOrderStatusLabelsMap(orderScope = "package") {
    return orderScope === "component"
        ? COMPONENT_ORDER_STATUS_LABELS
        : ORDER_STATUS_LABELS;
}

export function getOrderStatusLabel(rawStatus, orderScope = "package") {
    const labels = getOrderStatusLabelsMap(orderScope);
    return labels[rawStatus] || rawStatus;
}

export const PAYMENT_STATUS_LABELS = {
    unpaid: "Belum Dibayar",
    paid: "Sudah Dibayar",
    failed: "Gagal",
};

export const CONSULTATION_STATUS_LABELS = {
    pending: "Baru",
    contacted: "Sudah Dihubungi",
    quoted: "Penawaran Dikirim",
    accepted: "Disetujui",
    rejected: "Ditolak",
    completed: "Selesai",
};

export function mapCategoryFromApi(item) {
    return {
        id: item.id ?? item.category_id,
        name: item.category ?? item.name ?? "",
        description: item.description || "",
    };
}

// Menerjemahkan format JSON Laravel -> format kartu produk frontend
export function mapProductFromApi(item) {
    const specs = item.specifications || {};
    const productType =
        item.product_type === "component" ||
        specs.variants ||
        specs.specs_list
            ? "component"
            : "package";
    const capacityMatch = item.name?.replace(/\./g, "").match(/(\d+)\s*wp/i);

    const formatSpecPart = (label, count) => {
        if (!label) return "-";
        return count ? `${count}x ${label}` : label;
    };

    if (productType === "component") {
        const variantsList =
            Array.isArray(specs.variants) && specs.variants.length > 0
                ? specs.variants.map((v, idx) => ({
                      key: String(v.key || `varian-${idx + 1}`),
                      label: String(v.label || item.name),
                      price: Number(v.price ?? item.price ?? 0),
                  }))
                : [
                      {
                          key: "standard",
                          label: specs.short_name || item.name,
                          price: Number(item.price || 0),
                      },
                  ];

        const minVariantPrice = Math.min(
            ...variantsList.map((v) => Number(v.price || 0))
        );

        return {
            id: item.id ?? item.product_id,
            category_id: item.category_id,
            category_name: item.category || "Komponen Utama",
            category: item.category || "Komponen Utama",
            product_type: "component",
            name: item.name,
            shortName: specs.short_name || item.name,
            slug: item.slug || "",
            subCategory: specs.sub_category || "Perangkat PLTS",
            unitLabel: specs.unit_label || "unit",
            price:
                Number(item.price) > 0
                    ? Number(item.price)
                    : Number(minVariantPrice || 0),
            stock: Number(item.stock || 0),
            img: item.img || null,
            img_url: item.img_url || null,
            updated_at: item.updated_at || null,
            summary: specs.summary || item.description || "",
            description: item.description || specs.summary || "",
            highlights: Array.isArray(specs.highlights) ? specs.highlights : [],
            specs: Array.isArray(specs.specs_list) ? specs.specs_list : [],
            defaultVariantKey:
                specs.default_variant_key || variantsList[0]?.key || "standard",
            variants: variantsList,
            specifications: specs,
        };
    }

    return {
        id: item.id ?? item.product_id,
        category_id: item.category_id,
        category_name: item.category || "PLTS Off-Grid Hybrid",
        product_type: "package",
        name: item.name,
        slug: item.slug || "",
        capacity_wp: capacityMatch ? Number(capacityMatch[1]) : 0,
        system_type: item.category?.includes("Off-Grid") ? "Off-Grid" : "Hybrid",
        price: Number(item.price || 0),
        stock: Number(item.stock || 0),
        img: item.img || null,
        img_url: item.img_url || null,
        updated_at: item.updated_at || null,
        badge: item.category || "Paket PLTS",
        summary: item.description || "",
        energy_per_day: item.energy_per_day ?? null,
        estimated_savings_month: item.estimated_savings_month ?? null,
        specifications: specs,
        specs: {
            panels: formatSpecPart(specs.panel, specs.jumlah_panel),
            inverter: formatSpecPart(specs.inverter, specs.jumlah_inverter),
            battery: formatSpecPart(specs.baterai, specs.jumlah_baterai),
            daily_est: item.energy_per_day
                ? `± ${item.energy_per_day} kWh / hari`
                : specs.daily_est || "-",
        },
    };
}

export function mapCartItemFromApi(item) {
    const rawProduct = item.product || {};
    const mappedProduct = mapProductFromApi({
        ...rawProduct,
        id: rawProduct.product_id ?? rawProduct.id,
        category: rawProduct.category?.category ?? rawProduct.category,
    });

    return {
        cart_item_id: item.cart_item_id,
        product: mappedProduct,
        qty: Number(item.quantity || 1),
    };
}

export function mapOrderFromApi(order) {
    const mappedItems = (order.items || []).map((item) => {
        const linkedType = item.product?.product_type || null;
        const nameLower = String(item.product_name || "").toLowerCase();
        const inferredPackage =
            linkedType === "package" ||
            (!linkedType &&
                ((Boolean(item.product_id) && nameLower.includes("paket")) ||
                    nameLower.includes("paket plts")));
        const itemType =
            linkedType || (inferredPackage ? "package" : "component");
        const capMatch =
            itemType === "package"
                ? item.product_name?.replace(/\./g, "").match(/(\d+)\s*wp/i)
                : null;

        return {
            product_id: item.product_id,
            product_slug: item.product?.slug || null,
            item_type: itemType,
            name: item.product_name,
            capacity_wp: capMatch ? Number(capMatch[1]) : 0,
            qty: Number(item.quantity || 1),
            price: Number(item.price || 0),
        };
    });

    const hasPackageItems = mappedItems.some(
        (item) => item.item_type === "package"
    );
    const orderScope =
        mappedItems.length > 0 && !hasPackageItems ? "component" : "package";

    return {
        id: order.order_number || order.order_id,
        order_id: order.order_id,
        user_id: order.user_id ?? null,
        customer_name: order.customer_name,
        phone: order.phone,
        address: [order.address, order.city, order.province, order.postal_code]
            .filter(Boolean)
            .join(", "),
        notes: order.notes || "",
        order_scope: orderScope,
        raw_status: order.status,
        status: getOrderStatusLabel(order.status, orderScope),
        raw_payment_status: order.payment_status,
        payment_status:
            PAYMENT_STATUS_LABELS[order.payment_status] || order.payment_status,
        payment_method: order.payment_method || "transfer_manual",
        shipping_courier: order.shipping_courier || null,
        midtrans_payment_type: order.midtrans_payment_type || null,
        has_snap_token: Boolean(order.midtrans_snap_token),
        payment_url: order.midtrans_payment_url || null,
        subtotal: Number(order.subtotal ?? order.total ?? 0),
        shipping_cost: Number(order.shipping_cost ?? 0),
        total_price: Number(order.total || 0),
        items: mappedItems,
        created_at: order.created_at
            ? new Date(order.created_at).toLocaleDateString("id-ID")
            : "",
    };
}

export function mapReviewFromApi(rev) {
    return {
        id: rev.review_id ?? rev.id,
        product_id: Number(rev.product_id),
        product_name: rev.product?.name || "",
        user_id: rev.user_id,
        author: rev.user?.name || rev.author || "Pelanggan",
        rating: Number(rev.rating || 0),
        comment: rev.review ?? rev.comment ?? "",
        created_at: rev.created_at
            ? new Date(rev.created_at).toISOString().slice(0, 10)
            : "",
    };
}

export function mapConsultationFromApi(c) {
    return {
        id: c.consultation_id ?? c.id,
        user_id: c.user_id,
        product_id: c.product_id,
        product_name: c.product_name || "",
        name: c.customer_name || c.name || "",
        email: c.email || "",
        phone: c.phone || "",
        contact: [c.phone, c.email].filter(Boolean).join(" / "),
        address: c.address || "",
        city: c.city || "",
        province: c.province || "",
        system_type: c.system_type || "",
        monthly_bill: c.monthly_electricity_bill ?? c.monthly_bill ?? "",
        message: c.message || "",
        raw_status: c.status || "pending",
        status: CONSULTATION_STATUS_LABELS[c.status] || c.status || "Baru",
        estimated_price: c.estimated_price ?? null,
        admin_notes: c.admin_notes || "",
        created_at: c.created_at
            ? new Date(c.created_at).toLocaleDateString("id-ID")
            : "",
    };
}