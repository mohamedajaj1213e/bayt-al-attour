import { Link } from "react-router-dom";
import { GIFT_FEE, SHIPPING_FREE_FROM, money, shippingFor } from "../format";
import { useCartLines, useStore } from "../store";
import { Bottle, Empty, Qty, useTitle } from "../ui";

export function CartPage() {
  useTitle("السلة");
  const lines = useCartLines();
  const { setQty, removeFromCart } = useStore();
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  const blocked = lines.some((line) => !line.product || !line.size || line.qty > (line.size?.stock ?? 0));

  if (lines.length === 0) {
    return (
      <div className="page section wrap">
        <Empty
          title="سلتك فارغة"
          text="لم يُختر عطر بعد. المجموعة بانتظارك."
          action={
            <Link className="btn btn-dark" to="/shop">
              تسوّق المجموعة
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="page section">
      <div className="wrap">
        <p className="eyebrow">الطلب</p>
        <h1>السلة</h1>
        <div className="cart-layout">
          <div className="lines">
            {lines.map((line) => {
              const low = !line.size || line.qty > line.size.stock;
              return (
                <article key={`${line.productId}-${line.ml}`} className={low ? "line warn" : "line"}>
                  <Link to={line.product ? `/product/${line.product.id}` : "/shop"} className="line-visual">
                    {line.product?.image ? (
                      <img src={line.product.image} alt="" />
                    ) : (
                      <Bottle accent={line.product?.accent ?? "#b8956c"} />
                    )}
                  </Link>
                  <div>
                    <h2>{line.product?.name ?? "منتج لم يعد متاحاً"}</h2>
                    <p className="meta">{line.ml} مل</p>
                    {low && <p className="warn-text">المتوفر {line.size?.stock ?? 0}. عدّل الكمية قبل إتمام الطلب.</p>}
                    <button type="button" className="text-link" onClick={() => removeFromCart(line.productId, line.ml)}>
                      إزالة
                    </button>
                  </div>
                  <Qty
                    value={line.qty}
                    max={Math.max(line.size?.stock ?? 1, 1)}
                    onChange={(qty) => setQty(line.productId, line.ml, qty)}
                  />
                  <strong>{line.size ? money(line.lineTotal) : "—"}</strong>
                </article>
              );
            })}
          </div>
          <aside className="summary">
            <h2>الملخص</h2>
            <Row label="المجموع" value={money(subtotal)} />
            <Row label="الشحن" value={shipping === 0 ? "مجاني" : money(shipping)} />
            <p className="meta">
              {subtotal >= SHIPPING_FREE_FROM
                ? "طلبك مؤهل للشحن المجاني."
                : `أضف ${money(SHIPPING_FREE_FROM - subtotal)} ليصبح الشحن مجانياً.`}
            </p>
            <p className="meta">تغليف الهدية اختياري عند الدفع: {money(GIFT_FEE)}.</p>
            <Row label="الإجمالي الآن" value={money(subtotal + shipping)} />
            {blocked ? (
              <p className="alert">راجع الكميات غير المتوفرة قبل المتابعة.</p>
            ) : (
              <Link className="btn btn-dark" to="/checkout">
                إتمام الطلب
              </Link>
            )}
            <Link className="text-link" to="/shop">
              متابعة التسوق
            </Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <p className="sum-row">
      <span>{label}</span>
      <strong>{value}</strong>
    </p>
  );
}
