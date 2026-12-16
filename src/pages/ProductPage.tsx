import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { discountPercent, money, previousPrice } from "../format";
import { useStore } from "../store";
import { PricePair, ProductCard, ProductFace, Qty, useTitle } from "../ui";

export function ProductPage() {
  const { id } = useParams();
  const { products, addToCart, wishlist, toggleWish } = useStore();
  const product = products.find((item) => item.id === id);
  useTitle(product?.name ?? "العطر");
  const [ml, setMl] = useState(product?.sizes.find((size) => size.stock > 0)?.ml ?? product?.sizes[0]?.ml ?? 30);
  const [qty, setQty] = useState(1);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (!product) return;
    const size = product.sizes.find((item) => item.stock > 0) ?? product.sizes[0];
    setMl(size.ml);
    setQty(1);
    setNote("");
  }, [product]);

  if (!product) {
    return (
      <div className="page section wrap">
        <h1>هذا العطر غير موجود</h1>
        <p>ربما حُذف من لوحة الموظف.</p>
        <Link className="btn btn-dark" to="/shop">
          العودة للمتجر
        </Link>
      </div>
    );
  }

  const size = product.sizes.find((item) => item.ml === ml) ?? product.sizes[0];
  const off = discountPercent(size.price, size.previousPrice);
  const wished = wishlist.includes(product.id);
  const related = products
    .filter((item) => item.id !== product.id && (item.category === product.category || item.gender === product.gender))
    .slice(0, 3);

  const add = () => {
    const result = addToCart(product.id, size.ml, qty);
    if (result === "ok") setNote("أُضيف العطر إلى السلة.");
    else if (result === "stock") setNote("الكمية المتاحة لا تكفي.");
    else setNote("تعذر إضافة هذا المنتج.");
  };

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: product.name, text: product.subtitle, url });
      } catch {
        /* ألغى الزائر المشاركة */
      }
      return;
    }
    await navigator.clipboard.writeText(url);
    setNote("تم نسخ رابط العطر.");
  };

  return (
    <div className="page section">
      <div className="wrap">
        <p className="crumb">
          <Link to="/">الرئيسية</Link>
          <span>/</span>
          <Link to="/shop">المتجر</Link>
          <span>/</span>
          {product.name}
        </p>
        <div className="product-layout">
          <div className={`product-visual stage tall ${product.image ? "has-photo" : ""}`}>
            <ProductFace name={product.name} image={product.image} />
          </div>
          <div className="product-copy">
            <p className="eyebrow">
              {product.category} · {product.gender}
            </p>
            <h1>{product.name}</h1>
            <p className="lede dark">{product.subtitle}</p>
            <p>{product.description}</p>
            <div className="price-with-deal">
              <PricePair big price={size.price} previous={size.previousPrice} />
              {off > 0 && <span className="deal">خصم {off}٪</span>}
            </div>
            <p className="meta">تركيز عالٍ · Extrait · {size.stock > 0 ? `متوفر ${size.stock}` : "نفدت هذه العبوة"}</p>
            <div className="sizes">
              {product.sizes.map((item) => {
                const was = previousPrice(item.price, item.previousPrice);
                return (
                  <button
                    key={item.ml}
                    type="button"
                    className={item.ml === size.ml ? "size on" : "size"}
                    onClick={() => {
                      setMl(item.ml);
                      setQty(1);
                      setNote("");
                    }}
                    disabled={item.stock === 0}
                  >
                    <strong>{item.ml} مل</strong>
                    {was ? <s className="price-was">{money(was)}</s> : null}
                    <span>{money(item.price)}</span>
                    <small>{item.stock > 0 ? `متوفر ${item.stock}` : "نفد"}</small>
                  </button>
                );
              })}
            </div>
            <div className="buy-row">
              <Qty value={qty} max={Math.max(size.stock, 1)} onChange={setQty} />
              <button className="btn btn-dark" type="button" onClick={add} disabled={size.stock === 0}>
                {size.stock === 0 ? "نفدت الكمية" : "أضف إلى السلة"}
              </button>
              <button className={wished ? "btn btn-line on" : "btn btn-line"} type="button" onClick={() => toggleWish(product.id)}>
                {wished ? "في المفضلة" : "المفضلة"}
              </button>
            </div>
            {note && (
              <p className="flash" role="status">
                {note} {note.startsWith("أُضيف") && <Link to="/cart">عرض السلة</Link>}
              </p>
            )}
            <button className="text-link" type="button" onClick={share}>
              مشاركة العطر
            </button>
            {([["القدمة", product.notes.top], ["القلب", product.notes.heart], ["القاعدة", product.notes.base]] as const).some(([, notes]) => notes.length > 0) && (
              <section className="pyramid">
                <h2>هرم العطر</h2>
                <div>
                  {([["القدمة", product.notes.top], ["القلب", product.notes.heart], ["القاعدة", product.notes.base]] as const)
                    .filter(([, notes]) => notes.length > 0)
                    .map(([label, notes]) => (
                      <article key={label}>
                        <span>{label}</span>
                        <p>{notes.join(" · ")}</p>
                      </article>
                    ))}
                </div>
              </section>
            )}
          </div>
        </div>
        {related.length > 0 && (
          <section className="related">
            <div className="section-head">
              <h2>قريب من هذا العطر</h2>
            </div>
            <div className="grid-products">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
