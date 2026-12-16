import { useEffect, useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { formatDate, money, SHOP_CITY, SHOP_PHONE, whatsappHref } from "../format";
import { useStore } from "../store";
import type { OrderStatus } from "../types";
import { Empty, ProductCard, useTitle } from "../ui";

const flow: OrderStatus[] = ["جديد", "قيد التجهيز", "تم الشحن", "مكتمل"];

export function Watches() {
  useTitle("الساعات");
  const { watches } = useStore();
  const [open, setOpen] = useState<number | null>(null);
  const photo = open === null ? undefined : watches[open];

  useEffect(() => {
    if (open === null) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(null);
      if (event.key === "ArrowLeft") setOpen((index) => (index === null ? index : (index + 1) % watches.length));
      if (event.key === "ArrowRight") setOpen((index) => (index === null ? index : (index - 1 + watches.length) % watches.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, watches.length]);

  if (watches.length === 0) {
    return (
      <div className="page section">
        <div className="wrap">
          <section className="watches-page">
            <p className="eyebrow">نُخبة</p>
            <h1>قسم الساعات</h1>
            <p className="soon-line">قيد التطوير مستقبلاً</p>
            <p className="muted">نجهّز مجموعة ساعات تليق بالدار. هذا القسم سيُفتح لاحقاً، والعطور متاحة الآن.</p>
            <Link className="btn btn-dark" to="/shop">
              تصفح العطور
            </Link>
          </section>
        </div>
      </div>
    );
  }

  return (
    <div className="page section tight">
      <div className="wrap">
        <p className="eyebrow">نُخبة</p>
        <h1>الساعات</h1>
        <p className="intro">صور المجموعة. اضغط أي صورة لتكبيرها.</p>
        <div className="watch-grid">
          {watches.map((item, index) => (
            <button key={item.id} type="button" onClick={() => setOpen(index)} aria-label={`تكبير الصورة ${index + 1}`}>
              <img src={item.image} alt={`ساعة ${index + 1}`} />
            </button>
          ))}
        </div>
        {photo && (
          <div className="watch-lightbox" role="dialog" aria-modal="true" aria-label="صورة الساعة">
            <button className="lightbox-close" type="button" onClick={() => setOpen(null)} aria-label="إغلاق">
              ×
            </button>
            {watches.length > 1 && (
              <button
                className="lightbox-nav prev"
                type="button"
                aria-label="الصورة السابقة"
                onClick={() => setOpen((index) => (index === null ? index : (index - 1 + watches.length) % watches.length))}
              >
                ‹
              </button>
            )}
            <img src={photo.image} alt={`ساعة ${(open ?? 0) + 1}`} />
            {watches.length > 1 && (
              <button
                className="lightbox-nav next"
                type="button"
                aria-label="الصورة التالية"
                onClick={() => setOpen((index) => (index === null ? index : (index + 1) % watches.length))}
              >
                ›
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export function About() {
  useTitle("قصتنا");
  return (
    <div className="page section">
      <div className="wrap narrow">
        <p className="eyebrow">الدار</p>
        <h1>بيت يُشم قبل أن يُروى</h1>
        <p className="lede dark">
          بدأت نُخبة من فكرة بسيطة: عطور وساعات في مكان واحد، بلا رف مزدحم. نختار المادة، نهدّئ التركيبة، ثم نضعها في زجاجة تُهدى.
        </p>
        <p>
          نعمل من إدلب. العود والمسك والورد ليست موضة عندنا، بل أصل القائمة. وإلى جانبها عطور أنهاريّة لمن يريد خفة بلا ضجيج.
        </p>
        <div className="reasons about-reasons">
          <article className="reason">
            <h3>الأصل</h3>
            <p>نذكر النوتة كما هي: عود، ورد طائفي، مسك، عنبر. بلا أسماء مستعارة تخبّئ المكوّن.</p>
          </article>
          <article className="reason">
            <h3>الصنعة</h3>
            <p>دفعات صغيرة وتركيز عالٍ. إذا نفد الحجم نوقفه في المتجر بدل أن نبيع وعداً.</p>
          </article>
          <article className="reason">
            <h3>الضيافة</h3>
            <p>التغليف جزء من العطر. الصندوق والبطاقة يجهزان في الطلب نفسه.</p>
          </article>
        </div>
        <div className="visit">
          <h2>الزيارة</h2>
          <p>{SHOP_CITY}</p>
          <p>السبت – الخميس، من ٤ عصراً حتى ١٠ مساءً</p>
          <p><a href={`tel:${SHOP_PHONE}`} dir="ltr">{SHOP_PHONE}</a></p>
          <p><a href={whatsappHref()} target="_blank" rel="noreferrer">واتساب</a></p>
          <Link className="btn btn-dark" to="/contact">
            راسل الدار
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Contact() {
  useTitle("تواصل");
  const { addMessage } = useStore();
  const [name, setName] = useState("");
  const [body, setBody] = useState("");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanName = name.trim();
    const cleanBody = body.trim();
    if (cleanName.length < 2 || cleanBody.length < 2) {
      setError("اكتب اسمك والرسالة.");
      setSent(false);
      return;
    }
    const text = `مرحباً نُخبة\nالاسم: ${cleanName}\nالرسالة: ${cleanBody}`;
    addMessage({ name: cleanName, phone: SHOP_PHONE, email: "", topic: "واتساب", body: cleanBody });
    const url = whatsappHref(text);
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) window.location.href = url;
    setError("");
    setSent(true);
  };

  return (
    <div className="page section">
      <div className="wrap narrow">
        <p className="eyebrow">الدار تسمع</p>
        <h1>تواصل معنا</h1>
        <p className="intro">اكتب اسمك ورسالتك، ثم أرسلها على واتساب بضغطة واحدة. تصل الرسالة وفيها الاسم والنص معاً.</p>
        <p className="intro">
          {SHOP_CITY}
          {" · "}
          <a href={`tel:${SHOP_PHONE}`} dir="ltr">{SHOP_PHONE}</a>
        </p>
        <form className="panel stack" onSubmit={submit}>
          <label className="field">
            الاسم
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
          </label>
          <label className="field">
            الرسالة
            <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} required placeholder="اكتب رسالتك" />
          </label>
          {error && <p className="alert">{error}</p>}
          {sent && <p className="flash">فُتحت واتساب وفيها اسمك ورسالتك.</p>}
          <button className="btn btn-whatsapp" type="submit">إرسال عبر واتساب</button>
        </form>
      </div>
    </div>
  );
}

export function Track() {
  useTitle("تتبع الطلب");
  const { orders } = useStore();
  const [query, setQuery] = useState("");
  const [hits, setHits] = useState<typeof orders>([]);
  const [searched, setSearched] = useState(false);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const needle = query.trim().toLowerCase();
    setSearched(true);
    setHits(
      orders.filter(
        (order) => order.number.toLowerCase() === needle || order.customer.phone.replace(/\s/g, "") === query.replace(/\s/g, ""),
      ),
    );
  };

  return (
    <div className="page section">
      <div className="wrap narrow">
        <p className="eyebrow">الطلب</p>
        <h1>تتبع الطلب</h1>
        <p className="intro">أدخل رقم الطلب مثل BA-24021 أو رقم الجوال المستخدم عند الشراء. البيانات الموجودة على هذا الجهاز فقط.</p>
        <form className="panel track-form" onSubmit={submit}>
          <label className="field">
            رقم الطلب أو الجوال
            <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="BA-24021" />
          </label>
          <button className="btn btn-dark" type="submit">
            بحث
          </button>
        </form>
        {searched && hits.length === 0 && <p className="alert">لا يوجد طلب مطابق على هذا الجهاز.</p>}
        <div className="track-list">
          {hits.map((order) => (
            <Link key={order.id} to={`/order/${order.number}`} className="panel order-link">
              <strong>{order.number}</strong>
              <span className="chip" data-s={order.status}>
                {order.status}
              </span>
              <span>{formatDate(order.createdAt)}</span>
              <span>{money(order.total)}</span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}

export function OrderSuccess() {
  const { number = "" } = useParams();
  const { orders } = useStore();
  const order = orders.find((item) => item.number === number);
  useTitle(order ? order.number : "الطلب");

  if (!order) {
    return (
      <div className="page section wrap">
        <h1>لم نجد هذا الطلب</h1>
        <p>تأكد من الرقم، أو أن الطلب أُنشئ على هذا المتصفح.</p>
        <Link className="btn btn-dark" to="/track">
          تتبع الطلب
        </Link>
      </div>
    );
  }

  const step = flow.indexOf(order.status);

  return (
    <div className="page section">
      <div className="wrap narrow">
        <p className="success-mark" aria-hidden="true">
          ✓
        </p>
        <p className="eyebrow">تم تسجيل الطلب</p>
        <h1>{order.number}</h1>
        <p className="intro">
          شكراً {order.customer.name}. الطلب ظاهر الآن للموظف. هذه نسخة عرض محفوظة على هذا الجهاز.
        </p>
        {order.status === "ملغي" ? (
          <p className="alert">أُلغي هذا الطلب.</p>
        ) : (
          <ol className="steps">
            {flow.map((item, index) => (
              <li key={item} className={index <= step ? "done" : ""}>
                {item}
              </li>
            ))}
          </ol>
        )}
        <div className="panel">
          {order.items.map((item) => (
            <p key={`${item.productId}-${item.ml}`} className="sum-row">
              <span>
                {item.name} · {item.ml} مل × {item.qty}
              </span>
              <strong>{money(item.price * item.qty)}</strong>
            </p>
          ))}
          <p className="sum-row">
            <span>الشحن</span>
            <strong>{order.shipping === 0 ? "مجاني" : money(order.shipping)}</strong>
          </p>
          <p className="sum-row">
            <span>الهدية</span>
            <strong>{order.gift ? money(order.giftFee) : "بدون"}</strong>
          </p>
          <p className="sum-row">
            <span>الإجمالي</span>
            <strong>{money(order.total)}</strong>
          </p>
          <p className="meta">
            {order.payment} · {order.customer.city} · {formatDate(order.createdAt)}
          </p>
          <p>{order.customer.address}</p>
          {order.customer.note && <p className="meta">ملاحظة: {order.customer.note}</p>}
          {order.payment === "تحويل بنكي" && order.status !== "ملغي" && (
            <p className="flash">
              حساب تجريبي: نُخبة · SA00 0000 0000 0000 0000. أرسل الإيصال من صفحة تواصل واذكر {order.number}.
            </p>
          )}
        </div>
        <div className="hero-actions">
          <Link className="btn btn-dark" to="/shop">
            متابعة التسوق
          </Link>
          <Link className="btn btn-line" to="/track">
            تتبع لاحقاً
          </Link>
        </div>
      </div>
    </div>
  );
}

export function Wishlist() {
  useTitle("المفضلة");
  const { products, wishlist } = useStore();
  const list = wishlist.map((id) => products.find((product) => product.id === id)).filter((product) => product !== undefined);

  return (
    <div className="page section">
      <div className="wrap">
        <p className="eyebrow">محفوظ لك</p>
        <h1>المفضلة</h1>
        {list.length === 0 ? (
          <Empty
            title="لا مفضلات بعد"
            text="اضغط القلب على أي عطر ليبقى هنا على هذا الجهاز."
            action={
              <Link className="btn btn-dark" to="/shop">
                تصفح المتجر
              </Link>
            }
          />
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

export function NotFound() {
  useTitle("الصفحة غير موجودة");
  return (
    <div className="page section wrap">
      <h1>هذه الصفحة ليست في الدار</h1>
      <Link className="btn btn-dark" to="/">
        العودة للرئيسية
      </Link>
    </div>
  );
}
