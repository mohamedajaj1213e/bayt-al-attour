import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { fromPrice, signaturePrice } from "../format";
import { useStore } from "../store";
import { genders } from "../types";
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

  const genderLabel: Record<string, string> = { رجالي: "العطور الرجالية", نسائي: "العطور النسائية", للجنسين: "للجنسين" };

  return (
    <div className="page section tight">
      <div className="wrap">
        <h1>{q ? `نتائج «${q}»` : "المنتجات"}</h1>
        <form
          className="store-search shop-search"
          onSubmit={(event) => {
            event.preventDefault();
            set("q", draft.trim());
          }}
        >
          <input value={draft} onChange={(event) => setDraft(event.target.value)} placeholder="ابحث عن منتج" aria-label="بحث" />
          <button type="submit" aria-label="بحث">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </form>
        <div className="chips">
          <button type="button" className={!gender ? "chip-link on" : "chip-link"} onClick={() => set("gender", "")}>
            كل المنتجات
          </button>
          {genders.map((item) => (
            <button
              key={item}
              type="button"
              className={gender === item ? "chip-link on" : "chip-link"}
              onClick={() => set("gender", gender === item ? "" : item)}
            >
              {genderLabel[item]}
            </button>
          ))}
        </div>
        <p className="meta">{list.length} عطر</p>
        {list.length === 0 ? (
          <div className="empty slim">
            <h2>لا يوجد عطر بهذه المواصفات</h2>
            <p>جرّب فئة أخرى أو امسح البحث.</p>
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
  );
}
