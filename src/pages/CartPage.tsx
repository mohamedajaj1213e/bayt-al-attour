import { useState } from "react";
import { Link } from "react-router-dom";
import { cartWhatsappText, shareCartPdf, type ShareLine } from "../cartShare";
import { GIFT_FEE, SHIPPING_FREE_FROM, money, shippingFor, whatsappHref } from "../format";
import { useCartLines, useStore } from "../store";
import { Bottle, Empty, Qty, useTitle } from "../ui";

export function CartPage() {
  useTitle("السلة");
  const lines = useCartLines();
  const { setQty, removeFromCart } = useStore();
  const [pdfNote, setPdfNote] = useState("");
  const [pdfBusy, setPdfBusy] = useState(false);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  const blocked = lines.some((line) => !line.product || !line.size || line.qty > (line.size?.stock ?? 0));
  const shareLines: ShareLine[] = lines.map((line) => ({
    name: line.product?.name ?? "منتج لم يعد متاحاً",
    ml: line.ml,
    qty: line.qty,
    lineTotal: line.lineTotal,
    available: Boolean(line.product && line.size),
  }));
  const whatsappText = cartWhatsappText(shareLines, subtotal, shipping);

  const printPdf = async () => {
    setPdfBusy(true);
    setPdfNote("");
    try {
      const result = await shareCartPdf(shareLines, subtotal, shipping);
      if (result === "shared") setPdfNote("اختر واتساب من نافذة المشاركة لإرسال الملف.");
      if (result === "downloaded") setPdfNote("تم تنزيل ملف PDF. أرفقه في محادثة واتساب.");
    } catch {
      setPdfNote("تعذر إنشاء الملف. أعد المحاولة.");
    } finally {
      setPdfBusy(false);
    }
  };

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
            <a className="btn btn-whatsapp" href={whatsappHref(whatsappText)} target="_blank" rel="noreferrer">
              إرسال السلة إلى واتساب
            </a>
            <button className="btn btn-line" type="button" onClick={printPdf} disabled={pdfBusy}>
              {pdfBusy ? "جارٍ تجهيز الملف…" : "طباعة PDF لإرساله"}
            </button>
            {pdfNote ? <p className="meta">{pdfNote}</p> : <p className="meta">الملف يُرفق في واتساب، أو تُرسل قائمة المنتجات مباشرة.</p>}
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
