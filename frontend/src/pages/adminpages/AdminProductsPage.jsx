import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Boxes, Package, Pencil, Plus, Search, Trash2, X } from "lucide-react";
import { useCatalog } from "../../context/StoreContext";
import { formatRupiah } from "../../utils/formatters";
import ProductImage from "../../components/ProductImage";
import ComponentIllustration from "../../components/ComponentIllustration";

const EMPTY_PACKAGE_FORM = {
  category_id: 1,
  name: "",
  capacity_wp: "",
  price: "",
  stock: "",
  badge: "",
  summary: "",
  inverter: "",
  jumlah_inverter: 1,
  battery: "",
  jumlah_baterai: 1,
  panels: "",
  jumlah_panel: 1,
  daily_est: "",
};

const EMPTY_COMPONENT_FORM = {
  category_id: 1,
  name: "",
  short_name: "",
  sub_category: "",
  unit_label: "unit",
  price: "",
  stock: "",
  summary: "",
  description: "",
  variants: [{ key: "standard", label: "Standar", price: "" }],
};

function slugifyKey(text, index) {
  const clean = String(text || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return clean || `varian-${index + 1}`;
}

export default function AdminProductsPage() {
  const { products, categories, addProduct, updateProduct, deleteProduct } =
    useCatalog();
  const [searchParams, setSearchParams] = useSearchParams();

  const activeTab =
    searchParams.get("tab") === "komponen" ? "komponen" : "paket";

  const [editingId, setEditingId] = useState(null);
  const [formType, setFormType] = useState("package"); // "package" | "component"
  const [showForm, setShowForm] = useState(false);
  const [pkgForm, setPkgForm] = useState(EMPTY_PACKAGE_FORM);
  const [compForm, setCompForm] = useState(EMPTY_COMPONENT_FORM);
  const [existingCompSpecs, setExistingCompSpecs] = useState({});
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [compSearch, setCompSearch] = useState("");
  const [compCategoryFilter, setCompCategoryFilter] = useState("Semua");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const packageProducts = useMemo(
    () => products.filter((p) => p.product_type !== "component"),
    [products]
  );

  const componentProducts = useMemo(
    () => products.filter((p) => p.product_type === "component"),
    [products]
  );

  const packageCategories = useMemo(() => {
    const filtered = categories.filter((c) =>
      String(c.name || "").toLowerCase().includes("plts")
    );
    return filtered.length > 0 ? filtered : categories;
  }, [categories]);

  const componentCategories = useMemo(() => {
    const filtered = categories.filter(
      (c) => !String(c.name || "").toLowerCase().includes("plts")
    );
    return filtered.length > 0 ? filtered : categories;
  }, [categories]);

  const componentFilterLabels = useMemo(() => {
    const unique = Array.from(
      new Set(
        componentProducts
          .map((c) => c.category_name || c.category)
          .filter(Boolean)
      )
    );
    return ["Semua", ...unique];
  }, [componentProducts]);

  const filteredComponents = useMemo(() => {
    const query = compSearch.trim().toLowerCase();
    return componentProducts.filter((comp) => {
      const catName = comp.category_name || comp.category || "";
      const matchesCat =
        compCategoryFilter === "Semua" || catName === compCategoryFilter;
      const matchesQuery =
        query === "" ||
        comp.name.toLowerCase().includes(query) ||
        (comp.shortName && comp.shortName.toLowerCase().includes(query)) ||
        (comp.subCategory && comp.subCategory.toLowerCase().includes(query)) ||
        catName.toLowerCase().includes(query);
      return matchesCat && matchesQuery;
    });
  }, [componentProducts, compCategoryFilter, compSearch]);

  const switchTab = (nextTab) => {
    setShowForm(false);
    setEditingId(null);
    setError("");
    if (nextTab === "komponen") {
      setSearchParams({ tab: "komponen" });
    } else {
      setSearchParams({});
    }
  };

  const openCreatePackage = () => {
    setError("");
    setEditingId(null);
    setFormType("package");
    setImageFile(null);
    setImagePreview("");
    setPkgForm({
      ...EMPTY_PACKAGE_FORM,
      category_id: packageCategories[0]?.id || categories[0]?.id || 1,
    });
    setShowForm(true);
  };

  const openCreateComponent = () => {
    setError("");
    setEditingId(null);
    setFormType("component");
    setExistingCompSpecs({});
    setImageFile(null);
    setImagePreview("");
    setCompForm({
      ...EMPTY_COMPONENT_FORM,
      category_id: componentCategories[0]?.id || categories[0]?.id || 1,
      variants: [{ key: "standard", label: "", price: "" }],
    });
    setShowForm(true);
  };

  const openEdit = (item) => {
    setError("");
    setEditingId(item.id);
    setImageFile(null);
    setImagePreview("");

    if (item.product_type === "component") {
      const specs = item.specifications || {};
      const variants =
        Array.isArray(item.variants) && item.variants.length > 0
          ? item.variants.map((v) => ({
              key: v.key,
              label: v.label,
              price: String(v.price ?? ""),
            }))
          : [{ key: "standard", label: item.name, price: String(item.price) }];

      setFormType("component");
      setExistingCompSpecs(specs);
      setCompForm({
        category_id:
          item.category_id ||
          componentCategories[0]?.id ||
          categories[0]?.id ||
          1,
        name: item.name || "",
        short_name: item.shortName || specs.short_name || item.name || "",
        sub_category: item.subCategory || specs.sub_category || "",
        unit_label: item.unitLabel || specs.unit_label || "unit",
        price: String(item.price ?? ""),
        stock: String(item.stock ?? ""),
        summary: item.summary || specs.summary || "",
        description: item.description || "",
        variants,
      });
    } else {
      setFormType("package");
      setPkgForm({
        category_id:
          item.category_id ||
          packageCategories[0]?.id ||
          categories[0]?.id ||
          1,
        name: item.name,
        capacity_wp: item.capacity_wp || "",
        price: item.price,
        stock: item.stock,
        badge: item.badge || "",
        summary: item.summary || "",
        inverter: item.specifications?.inverter || item.specs?.inverter || "",
        jumlah_inverter: item.specifications?.jumlah_inverter || 1,
        battery: item.specifications?.baterai || item.specs?.battery || "",
        jumlah_baterai: item.specifications?.jumlah_baterai || 1,
        panels: item.specifications?.panel || item.specs?.panels || "",
        jumlah_panel: item.specifications?.jumlah_panel || 1,
        daily_est:
          item.energy_per_day !== null && item.energy_per_day !== undefined
            ? String(item.energy_per_day)
            : item.specs?.daily_est || "",
      });
    }

    setShowForm(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0] || null;
    setImageFile(file);
    if (file) {
      setImagePreview(URL.createObjectURL(file));
    } else {
      setImagePreview("");
    }
  };

  const handleVariantChange = (idx, field, value) => {
    setCompForm((prev) => {
      const next = prev.variants.map((v, i) =>
        i === idx ? { ...v, [field]: value } : v
      );
      return { ...prev, variants: next };
    });
  };

  const handleAddVariantRow = () => {
    setCompForm((prev) => ({
      ...prev,
      variants: [
        ...prev.variants,
        { key: `varian-${prev.variants.length + 1}`, label: "", price: "" },
      ],
    }));
  };

  const handleRemoveVariantRow = (idx) => {
    setCompForm((prev) => {
      if (prev.variants.length <= 1) return prev;
      return {
        ...prev,
        variants: prev.variants.filter((_, i) => i !== idx),
      };
    });
  };

  const handleSubmitPackage = async (e) => {
    e.preventDefault();
    setError("");
    setSaving(true);

    const parsedEnergy = String(pkgForm.daily_est || "")
      .replace(",", ".")
      .match(/[\d.]+/);

    const specifications = {
      panel: pkgForm.panels.trim(),
      jumlah_panel: Number(pkgForm.jumlah_panel) || 1,
      inverter: pkgForm.inverter.trim(),
      jumlah_inverter: Number(pkgForm.jumlah_inverter) || 1,
      baterai: pkgForm.battery.trim(),
      jumlah_baterai: Number(pkgForm.jumlah_baterai) || 1,
    };

    let payload;
    if (imageFile) {
      payload = new FormData();
      payload.append("category_id", String(Number(pkgForm.category_id)));
      payload.append("product_type", "package");
      payload.append("name", pkgForm.name.trim());
      payload.append("description", pkgForm.summary.trim());
      payload.append("price", String(Number(pkgForm.price)));
      payload.append("stock", String(Number(pkgForm.stock)));
      if (parsedEnergy) {
        payload.append("energy_per_day", String(Number(parsedEnergy[0])));
      }
      payload.append("specifications_json", JSON.stringify(specifications));
      payload.append("img", imageFile);
    } else {
      payload = {
        category_id: Number(pkgForm.category_id),
        product_type: "package",
        name: pkgForm.name.trim(),
        description: pkgForm.summary.trim(),
        price: Number(pkgForm.price),
        stock: Number(pkgForm.stock),
        energy_per_day: parsedEnergy ? Number(parsedEnergy[0]) : null,
        specifications,
      };
    }

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setShowForm(false);
      setEditingId(null);
      setImageFile(null);
      setImagePreview("");
      setPkgForm(EMPTY_PACKAGE_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitComponent = async (e) => {
    e.preventDefault();
    setError("");

    const validVariants = compForm.variants
      .filter((v) => String(v.label || "").trim() !== "")
      .map((v, idx) => ({
        key:
          v.key && v.key !== "standard" && !v.key.startsWith("varian-")
            ? v.key
            : slugifyKey(v.label, idx),
        label: String(v.label).trim(),
        price: Math.max(0, Number(v.price || compForm.price || 0)),
      }));

    if (validVariants.length === 0) {
      setError("Tambahkan minimal 1 varian beserta harganya.");
      return;
    }

    const variantPrices = validVariants.map((v) => Number(v.price || 0));
    const minPrice =
      variantPrices.length > 0
        ? Math.min(...variantPrices)
        : Number(compForm.price || 0);
    const resolvedPrice =
      compForm.price !== "" && Number(compForm.price) > 0
        ? Math.min(Number(compForm.price), minPrice)
        : minPrice;

    const specifications = {
      ...existingCompSpecs,
      short_name: compForm.short_name.trim() || compForm.name.trim(),
      sub_category: compForm.sub_category.trim() || "Perangkat PLTS",
      unit_label: compForm.unit_label.trim() || "unit",
      summary: compForm.summary.trim(),
      highlights: Array.isArray(existingCompSpecs.highlights)
        ? existingCompSpecs.highlights
        : [],
      specs_list: Array.isArray(existingCompSpecs.specs_list)
        ? existingCompSpecs.specs_list
        : [],
      default_variant_key:
        validVariants.some(
          (v) => v.key === existingCompSpecs.default_variant_key
        )
          ? existingCompSpecs.default_variant_key
          : validVariants[0].key,
      variants: validVariants,
    };

    setSaving(true);
    let payload;
    if (imageFile) {
      payload = new FormData();
      payload.append("category_id", String(Number(compForm.category_id)));
      payload.append("product_type", "component");
      payload.append("name", compForm.name.trim());
      payload.append(
        "description",
        compForm.description.trim() || compForm.summary.trim()
      );
      payload.append("price", String(resolvedPrice));
      payload.append("stock", String(Math.max(0, Number(compForm.stock || 0))));
      payload.append("specifications_json", JSON.stringify(specifications));
      payload.append("img", imageFile);
    } else {
      payload = {
        category_id: Number(compForm.category_id),
        product_type: "component",
        name: compForm.name.trim(),
        description: compForm.description.trim() || compForm.summary.trim(),
        price: resolvedPrice,
        stock: Math.max(0, Number(compForm.stock || 0)),
        energy_per_day: null,
        estimated_savings_month: null,
        specifications,
      };
    }

    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await addProduct(payload);
      }
      setShowForm(false);
      setEditingId(null);
      setImageFile(null);
      setImagePreview("");
      setCompForm(EMPTY_COMPONENT_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (item) => {
    const label = item.product_type === "component" ? "komponen" : "paket";
    if (window.confirm(`Hapus ${label} "${item.name}" dari katalog SQL?`)) {
      setError("");
      try {
        await deleteProduct(item.id);
      } catch (err) {
        setError(err.message);
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Katalog PLTS
          </h1>
          <p className="text-sm text-slate-600">
            Kelola produk paket dan komponen satuan yang tersimpan di database
            SQL.
          </p>
        </div>

        <button
          type="button"
          onClick={
            activeTab === "komponen" ? openCreateComponent : openCreatePackage
          }
          className="inline-flex items-center gap-2 rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-400"
        >
          <Plus className="h-4 w-4" />
          {activeTab === "komponen" ? "Tambah Komponen" : "Tambah Paket"}
        </button>
      </div>

      {/* Tab Switcher Paket vs Komponen */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
        <button
          type="button"
          onClick={() => switchTab("paket")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "paket"
              ? "bg-slate-900 text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Package className="h-4 w-4" />
          <span>Produk Paket</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
              activeTab === "paket"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {packageProducts.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => switchTab("komponen")}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
            activeTab === "komponen"
              ? "bg-slate-900 text-white shadow-xs"
              : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          }`}
        >
          <Boxes className="h-4 w-4" />
          <span>Produk Komponen</span>
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-bold tabular-nums ${
              activeTab === "komponen"
                ? "bg-amber-500 text-slate-950"
                : "bg-slate-100 text-slate-600"
            }`}
          >
            {componentProducts.length}
          </span>
        </button>
      </div>

      {error && (
        <p className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-600">
          {error}
        </p>
      )}

      {/* Form Paket PLTS */}
      {showForm && formType === "package" && (
        <form
          onSubmit={handleSubmitPackage}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? "Edit Paket PLTS" : "Tambah Paket PLTS Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Paket
              </label>
              <input
                type="text"
                required
                value={pkgForm.name}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, name: e.target.value })
                }
                placeholder="Paket PLTS 3.900 Wp"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kategori Sistem
              </label>
              <select
                value={pkgForm.category_id}
                onChange={(e) =>
                  setPkgForm({
                    ...pkgForm,
                    category_id: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {packageCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kapasitas (Wp)
              </label>
              <input
                type="number"
                required
                min={100}
                value={pkgForm.capacity_wp}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, capacity_wp: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Harga (IDR)
              </label>
              <input
                type="number"
                required
                min={0}
                value={pkgForm.price}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, price: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Stok Unit
              </label>
              <input
                type="number"
                required
                min={0}
                value={pkgForm.stock}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, stock: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Badge
              </label>
              <input
                type="text"
                value={pkgForm.badge}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, badge: e.target.value })
                }
                placeholder="Terlaris Rumah Tangga"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Ringkasan Paket
            </label>
            <textarea
              rows={2}
              required
              value={pkgForm.summary}
              onChange={(e) =>
                setPkgForm({ ...pkgForm, summary: e.target.value })
              }
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Panel Surya
              </label>
              <input
                type="text"
                required
                value={pkgForm.panels}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, panels: e.target.value })
                }
                placeholder="Monocrystalline Tier 1 650W"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Inverter
              </label>
              <input
                type="text"
                required
                value={pkgForm.inverter}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, inverter: e.target.value })
                }
                placeholder="High Frequency 6300 VA"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Baterai
              </label>
              <input
                type="text"
                required
                value={pkgForm.battery}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, battery: e.target.value })
                }
                placeholder="LiFePO4 Smart BMS 51.2V 100Ah"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Estimasi Produksi Harian
              </label>
              <input
                type="text"
                required
                value={pkgForm.daily_est}
                onChange={(e) =>
                  setPkgForm({ ...pkgForm, daily_est: e.target.value })
                }
                placeholder="16.8"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Foto Contoh Paket (Opsional, JPG/PNG/WebP maks. 2 MB)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-4">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview produk"
                  className="h-16 w-24 rounded-lg border border-slate-200 object-cover"
                />
              ) : editingId ? (
                <div className="h-16 w-24 overflow-hidden rounded-lg border border-slate-200 bg-slate-100">
                  <ProductImage
                    product={products.find((p) => p.id === editingId)}
                    className="h-full w-full object-cover"
                  />
                </div>
              ) : null}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Paket"}
            </button>
          </div>
        </form>
      )}

      {/* Form Komponen PLTS */}
      {showForm && formType === "component" && (
        <form
          onSubmit={handleSubmitComponent}
          className="space-y-4 rounded-xl border border-slate-200 bg-white p-6"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-base font-bold text-slate-900">
              {editingId ? "Edit Komponen PLTS" : "Tambah Komponen PLTS Baru"}
            </h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Lengkap Komponen
              </label>
              <input
                type="text"
                required
                value={compForm.name}
                onChange={(e) =>
                  setCompForm({ ...compForm, name: e.target.value })
                }
                placeholder="MCB DC (Miniature Circuit Breaker DC)"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nama Singkat (Kartu)
              </label>
              <input
                type="text"
                value={compForm.short_name}
                onChange={(e) =>
                  setCompForm({ ...compForm, short_name: e.target.value })
                }
                placeholder="MCB DC Circuit Breaker"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Kategori Komponen
              </label>
              <select
                value={compForm.category_id}
                onChange={(e) =>
                  setCompForm({
                    ...compForm,
                    category_id: Number(e.target.value),
                  })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                {componentCategories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Sub-Kategori
              </label>
              <input
                type="text"
                value={compForm.sub_category}
                onChange={(e) =>
                  setCompForm({ ...compForm, sub_category: e.target.value })
                }
                placeholder="Pemutus Sirkuit DC"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Satuan Jual
              </label>
              <input
                type="text"
                required
                value={compForm.unit_label}
                onChange={(e) =>
                  setCompForm({ ...compForm, unit_label: e.target.value })
                }
                placeholder="unit / pcs / set / meter"
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Stok Tersedia
              </label>
              <input
                type="number"
                required
                min={0}
                value={compForm.stock}
                onChange={(e) =>
                  setCompForm({ ...compForm, stock: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Ringkasan Singkat
              </label>
              <textarea
                rows={2}
                required
                value={compForm.summary}
                onChange={(e) =>
                  setCompForm({ ...compForm, summary: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Deskripsi Detail
              </label>
              <textarea
                rows={2}
                value={compForm.description}
                onChange={(e) =>
                  setCompForm({ ...compForm, description: e.target.value })
                }
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          {/* Daftar Varian & Harga Komponen */}
          <div className="space-y-2.5 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="text-xs font-bold text-slate-800">
                  Daftar Varian &amp; Harga (IDR)
                </p>
                <p className="text-[11px] text-slate-500">
                  Harga terendah otomatis menjadi harga mulai komponen di
                  katalog.
                </p>
              </div>
              <button
                type="button"
                onClick={handleAddVariantRow}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
              >
                <Plus className="h-3.5 w-3.5" />
                Tambah Varian
              </button>
            </div>

            <div className="space-y-2">
              {compForm.variants.map((variant, idx) => (
                <div
                  key={`${variant.key}-${idx}`}
                  className="grid items-center gap-2 sm:grid-cols-12"
                >
                  <input
                    type="text"
                    required
                    value={variant.label}
                    onChange={(e) =>
                      handleVariantChange(idx, "label", e.target.value)
                    }
                    placeholder="Contoh: 2P 32A (500V DC)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs sm:col-span-6"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={variant.price}
                    onChange={(e) =>
                      handleVariantChange(idx, "price", e.target.value)
                    }
                    placeholder="Harga (IDR)"
                    className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs tabular-nums sm:col-span-5"
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveVariantRow(idx)}
                    disabled={compForm.variants.length <= 1}
                    className="inline-flex items-center justify-center rounded-lg p-1.5 text-rose-600 hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-35 sm:col-span-1"
                    title="Hapus varian"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">
              Foto Komponen (Opsional — jika kosong memakai ilustrasi bawaan)
            </label>
            <div className="mt-1.5 flex flex-wrap items-center gap-4">
              {imagePreview ? (
                <img
                  src={imagePreview}
                  alt="Preview komponen"
                  className="h-16 w-20 rounded-lg border border-slate-200 bg-white object-contain p-1"
                />
              ) : editingId ? (
                <div className="flex h-16 w-20 items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white p-1.5">
                  <ComponentIllustration
                    component={products.find((p) => p.id === editingId)}
                    className="h-12 w-12"
                  />
                </div>
              ) : null}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleImageChange}
                className="text-xs text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-slate-900 px-5 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-60"
            >
              {saving
                ? "Menyimpan..."
                : editingId
                  ? "Simpan Perubahan"
                  : "Simpan Komponen"}
            </button>
          </div>
        </form>
      )}

      {/* Konten Tab Paket PLTS */}
      {activeTab === "paket" ? (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Paket</th>
                <th className="px-4 py-3">Tipe</th>
                <th className="px-4 py-3">Harga</th>
                <th className="px-4 py-3">Stok</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {packageProducts.map((pkg) => (
                <tr key={pkg.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-14 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-100">
                        <ProductImage
                          product={pkg}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900">
                          {pkg.name}
                        </p>
                        <p className="text-xs text-slate-500">
                          {pkg.capacity_wp} Wp • {pkg.badge}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-700">
                    {pkg.system_type}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900 tabular-nums">
                    {formatRupiah(pkg.price)}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-md px-2 py-0.5 text-xs font-semibold ${
                        pkg.stock <= 3
                          ? "bg-rose-100 text-rose-700"
                          : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {pkg.stock} unit
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(pkg)}
                        className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                        title="Edit"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(pkg)}
                        className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                        title="Hapus"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        /* Konten Tab Produk Komponen */
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {componentFilterLabels.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCompCategoryFilter(cat)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                    compCategoryFilter === cat
                      ? "bg-amber-500 text-slate-950"
                      : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={compSearch}
                onChange={(e) => setCompSearch(e.target.value)}
                placeholder="Cari nama komponen..."
                className="w-full rounded-lg border border-slate-300 bg-white py-1.5 pl-8 pr-3 text-xs focus:border-amber-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Komponen</th>
                  <th className="px-4 py-3">Kategori</th>
                  <th className="px-4 py-3">Harga Mulai</th>
                  <th className="px-4 py-3">Varian</th>
                  <th className="px-4 py-3">Stok</th>
                  <th className="px-4 py-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredComponents.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="px-4 py-8 text-center text-xs text-slate-500"
                    >
                      Belum ada komponen di database SQL yang cocok.
                    </td>
                  </tr>
                ) : (
                  filteredComponents.map((comp) => {
                    const variantPrices = (comp.variants || []).map((v) =>
                      Number(v.price || 0)
                    );
                    const minPrice =
                      variantPrices.length > 0
                        ? Math.min(...variantPrices)
                        : Number(comp.price || 0);

                    return (
                      <tr key={comp.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <div className="flex h-11 w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-slate-200 bg-white p-1">
                              <ComponentIllustration
                                component={comp}
                                className="h-9 w-9"
                              />
                            </div>
                            <div>
                              <p className="font-semibold text-slate-900">
                                {comp.name}
                              </p>
                              <p className="text-xs text-slate-500">
                                {comp.subCategory} • per {comp.unitLabel}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                            {comp.category_name || comp.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-medium text-slate-900 tabular-nums">
                          {formatRupiah(minPrice)}
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 tabular-nums">
                          {(comp.variants || []).length} varian
                        </td>
                        <td className="px-4 py-3">
                          <span
                            className={`rounded-md px-2 py-0.5 text-xs font-semibold tabular-nums ${
                              comp.stock <= 5
                                ? "bg-rose-100 text-rose-700"
                                : "bg-emerald-100 text-emerald-700"
                            }`}
                          >
                            {comp.stock} {comp.unitLabel}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <button
                              type="button"
                              onClick={() => openEdit(comp)}
                              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                              title="Edit"
                            >
                              <Pencil className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(comp)}
                              className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                              title="Hapus"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
