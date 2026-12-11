import { useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { GIFT_FEE, money, shippingFor } from "../format";
import { useCartLines, useStore } from "../store";
import type { Payment } from "../types";
import { useTitle } from "../ui";

const cities = ["الرياض", "جدة", "مكة المكرمة", "المدينة المنورة", "الدمام", "الخبر", "الطائف", "أبها", "تبوك", "بريدة", "أخرى"];

export function Checkout() {
  useTitle("إتمام الطلب");
  const lines = useCartLines();
  const { placeOrder } = useStore();
  const navigate = useNavigate();
  const placed = useRef(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("الرياض");
  const [address, setAddress] = useState("");
  const [note, setNote] = useState("");
  const [payment, setPayment] = useState<Payment>("عند الاستلام");
  const [gift, setGift] = useState(false);
  const [error, setError] = useState("");

  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shipping = shippingFor(subtotal);
  const giftFee = gift ? GIFT_FEE : 0;
  const total = subtotal + shipping + giftFee;
  const invalid = lines.some((line) => !line.size || line.qty > (line.size?.stock ?? 0));

  if (placed.current) return <p className="page section wrap">جارٍ تأكيد الطلب…</p>;
  if (lines.length === 0) return <Navigate to="/cart" replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2) return setError("اكتب الاسم كما تريد أن يظهر على الطلب.");
    if (phone.replace(/\D/g, "").length < 9) return setError("رقم الجوال غير مكتمل.");
    if (address.trim().length < 6) return setError("اكتب العنوان بالحي والشارع.");
    if (invalid) return setError("في السلة كمية أكبر من المتوفر.");
    const result = placeOrder({ name, phone, city, address, note, payment, gift });
    if (!result.ok) return setError(result.error);
    placed.current = true;
    navigate(`/order/${result.order.number}`);
  };

  return (
    <div className="page section">
      <div className="wrap">
        <p className="eyebrow">الدفع</p>
        <h1>إتمام الطلب</h1>
        <p className="intro">هذا متجر عرض: يُحفظ الطلب في لوحة الموظف على هذا الجهاز، ولا يُرسل إلى شركة شحن.</p>
        <form className="cart-layout" onSubmit={submit}>
          <div className="panel">
            <div className="form-grid">
              <label className="field">
                الاسم
                <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
              </label>
              <label className="field">
                الجوال
                <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" autoComplete="tel" required />
              </label>
              <label className="field">
                المدينة
                <select value={city} onChange={(event) => setCity(event.target.value)}>
                  {cities.map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>
              </label>
              <div className="field">
                طريقة الدفع
                <span className="pay-grid">
                  {(["عند الاستلام", "تحويل بنكي"] as Payment[]).map((item) => (
                    <label key={item} className={payment === item ? "pay on" : "pay"}>
                      <input type="radio" name="payment" checked={payment === item} onChange={() => setPayment(item)} />
                      <strong>{item}</strong>
                    </label>
                  ))}
                </span>
              </div>
              <label className="field full">
                العنوان
                <textarea value={address} onChange={(event) => setAddress(event.target.value)} rows={3} required />
              </label>
              <label className="field full">
                ملاحظة
                <textarea value={note} onChange={(event) => setNote(event.target.value)} rows={2} placeholder="وقت التوصيل أو نص بطاقة الإهداء" />
              </label>
              <label className="check-row full">
                <input type="checkbox" checked={gift} onChange={(event) => setGift(event.target.checked)} />
                <span>تغليف هدية مع بطاقة · {money(GIFT_FEE)}</span>
              </label>
            </div>
            {error && <p className="alert">{error}</p>}
            <button className="btn btn-dark" type="submit" disabled={invalid}>
              تأكيد الطلب · {money(total)}
            </button>
          </div>
          <aside className="summary">
            <h2>طلبك</h2>
            {lines.map((line) => (
              <p key={`${line.productId}-${line.ml}`} className="sum-row">
                <span>
                  {line.product?.name ?? "منتج"} · {line.ml} مل × {line.qty}
                </span>
                <strong>{money(line.lineTotal)}</strong>
              </p>
            ))}
            <Row label="المجموع" value={money(subtotal)} />
            <Row label="الشحن" value={shipping === 0 ? "مجاني" : money(shipping)} />
            <Row label="الهدية" value={gift ? money(giftFee) : "بدون"} />
            <Row label="الإجمالي" value={money(total)} />
            <Link className="text-link" to="/cart">
              تعديل السلة
            </Link>
          </aside>
        </form>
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
