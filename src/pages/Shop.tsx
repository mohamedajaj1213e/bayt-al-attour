import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fromPrice, signaturePrice } from "../format";
import { useStore } from "../store";
import { categories, genders } from "../types";
import { ProductCard, useTitle } from "../ui";

export function Shop() {
  useTitle("المتجر");
  const { products } = useStore();
  const [params, setParams] = useSearchParams();
  const q = params.get("q") ?? "";
  const category = params.get("category") ?? "";
  const gender = params.get("gender") ?? "";
  const price = params.get("price") ?? "";
  const sort = params.get("sort") ?? "featured";
  const [draft, setDraft] = useState(q);

  useEffect(() => setDraft(q), [q]);

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next);
  };

  const list = useMemo(() => {
    const query = q.trim();
    const filtered = products.filter((product) => {
      if (category && product.category !== category) return false;
      if (gender && product.gender !== gender) return false;
      const signature = signaturePrice(product);
      if (price === "under300" && signature >= 300) return false;
      if (price === "mid" && (signature < 300 || signature > 500)) return false;
      if (price === "over500" && signature <= 500) return false;
      if (!query) return true;
      const blob = [
        product.name,
        product.subtitle,
        product.description,
        product.category,
        product.gender,
        ...product.notes.top,
        ...product.notes.heart,
        ...product.notes.base,
      ].join(" ");
      return blob.includes(query);
    });
    const sorted = [...filtered];
    if (sort === "new") sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    else if (sort === "price-asc") sorted.sort((a, b) => fromPrice(a) - fromPrice(b));
    else if (sort === "price-desc") sorted.sort((a, b) => fromPrice(b) - fromPrice(a));
    else if (sort === "name") sorted.sort((a, b) => a.name.localeCompare(b.name, "ar"));
    else {
      sorted.sort(
        (a, b) =>
          Number(b.bestseller) - Number(a.bestseller) ||
          Number(b.featured) - Number(a.featured) ||
          a.name.localeCompare(b.name, "ar"),
      );
    }
    return sorted;
  }, [products, q, category, gender, price, sort]);

  return (
    <div className="page section">
      <div className="wrap">
        <p className="eyebrow">المجموعة</p>
        <h1>{q ? `نتائج «${q}»` : "متجر بيت العطور"}</h1>
        <p className="intro">اختر العائلة أو المزاج. الأسعار المعروضة في التصفية تعتمد على حجم ٥٠ مل.</p>
        <div className="shop-layout">
          <aside className="filters">
            <form
              onSubmit={(event) => {
                event.preventDefault();
                set("q", draft.trim());
              }}
            >
              <label className="field">
                بحث
                <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="اسم أو نوتة" />
              </label>
            </form>
            <label className="field">
              العائلة
              <select value={category} onChange={(event) => set("category", event.target.value)}>
                <option value="">الكل</option>
                {categories.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field">
              الفئة
              <select value={gender} onChange={(event) => set("gender", event.target.value)}>
                <option value="">الكل</option>
                {genders.map((item) => (
                  <option key={item}>{item}</option>
                ))}
              </select>
            </label>
            <label className="field">
              سعر ٥٠ مل
              <select value={price} onChange={(event) => set("price", event.target.value)}>
                <option value="">الكل</option>
                <option value="under300">أقل من ٣٠٠</option>
                <option value="mid">٣٠٠ – ٥٠٠</option>
                <option value="over500">فوق ٥٠٠</option>
              </select>
            </label>
            {(q || category || gender || price) && (
              <button type="button" className="btn btn-line" onClick={() => setParams(new URLSearchParams())}>
                مسح التصفية
              </button>
            )}
          </aside>
          <div>
            <div className="toolbar">
              <span>{list.length} عطر</span>
              <label>
                الترتيب
                <select value={sort} onChange={(event) => set("sort", event.target.value === "featured" ? "" : event.target.value)}>
                  <option value="featured">المختارة</option>
                  <option value="new">الأحدث</option>
                  <option value="price-asc">السعر: الأقل</option>
                  <option value="price-desc">السعر: الأعلى</option>
                  <option value="name">الاسم</option>
                </select>
              </label>
            </div>
            {list.length === 0 ? (
              <div className="empty slim">
                <h2>لا يوجد عطر بهذه المواصفات</h2>
                <p>جرّب عائلة أخرى أو امسح البحث.</p>
              </div>
            ) : (
              <div className="grid-products">
                {list.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
