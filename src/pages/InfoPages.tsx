import { useState, type FormEvent } from "react";
import { Link, useParams } from "react-router-dom";
import { formatDate, money } from "../format";
import { useStore } from "../store";
import type { OrderStatus } from "../types";
import { Empty, ProductCard, useTitle } from "../ui";

const flow: OrderStatus[] = ["جديد", "قيد التجهيز", "تم الشحن", "مكتمل"];

export function Watches() {
  useTitle("الساعات");
  return (
    <div className="page section">
      <div className="wrap">
        <section className="watches-page">
          <svg className="watch-mark watch-mark-lg" viewBox="0 0 120 160" aria-hidden="true">
            <rect x="46" y="4" width="28" height="36" rx="6" fill="#c4a36a" />
            <rect x="46" y="120" width="28" height="36" rx="6" fill="#c4a36a" />
            <circle cx="60" cy="80" r="46" fill="#14110e" />
            <circle cx="60" cy="80" r="38" fill="#f6f0e7" />
            <circle cx="60" cy="80" r="3" fill="#14110e" />
            <path d="M60 80 V52" stroke="#14110e" strokeWidth="2.4" strokeLinecap="round" />
            <path d="M60 80 L78 92" stroke="#8a6232" strokeWidth="2.2" strokeLinecap="round" />
          </svg>
          <p className="eyebrow">بيت العطور</p>
          <h1>قسم الساعات</h1>
          <p className="soon-line">قيد التطوير مستقبلاً</p>
          <p className="muted">نجهّز مجموعة ساعات تليق بالدار. هذا القسم سيُفتح لاحقاً، والعطور متاحة الآن.</p>
          <Link className="btn btn-dark" to="/shop">تصفح العطور</Link>
        </section>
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
          بدأت بيت العطور من فكرة بسيطة: أن يكون للعطر العربي بيت واضح، لا رف مزدحم. نختار المادة، نهدّئ التركيبة، ثم نضعها في زجاجة تُهدى.
        </p>
        <p>
          نعمل من الرياض، ونشحن داخل المملكة. العود والمسك والورد ليست موضة عندنا، بل أصل القائمة. وإلى جانبها عطور أنهاريّة لمن يريد خفة بلا ضجيج.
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
          <p>حي الياسمين، الرياض</p>
          <p>السبت – الخميس، من ٤ عصراً حتى ١٠ مساءً</p>
          <p dir="ltr">+966 11 483 2200</p>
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
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("استفسار عن منتج");
  const [body, setBody] = useState("");
  const [done, setDone] = useState(false);
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (name.trim().length < 2 || body.trim().length < 8) {
      setError("اكتب اسمك ورسالة أوضح.");
      return;
    }
    addMessage({ name: name.trim(), phone: phone.trim(), email: email.trim(), topic, body: body.trim() });
    setDone(true);
  };

  return (
    <div className="page section">
      <div className="wrap narrow">
        <p className="eyebrow">الدار تسمع</p>
        <h1>تواصل معنا</h1>
        <p className="intro">رسالتك تصل إلى صندوق الموظف على هذا الجهاز. للطلبات الجملة والتغليف اذكر رقم الطلب إن وُجد.</p>
        {done ? (
          <div className="panel">
            <h2>وصلت رسالتك</h2>
            <p>سيراها الموظف في لوحة التحكم تحت الرسائل.</p>
            <Link className="btn btn-dark" to="/shop">
              العودة للمتجر
            </Link>
          </div>
        ) : (
          <form className="panel form-grid" onSubmit={submit}>
            <label className="field">
              الاسم
              <input value={name} onChange={(event) => setName(event.target.value)} required />
            </label>
            <label className="field">
              الجوال
              <input value={phone} onChange={(event) => setPhone(event.target.value)} inputMode="tel" />
            </label>
            <label className="field">
              البريد
              <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
            </label>
            <label className="field">
              الموضوع
              <select value={topic} onChange={(event) => setTopic(event.target.value)}>
                <option>استفسار عن منتج</option>
                <option>طلب جملة</option>
                <option>تغليف هدايا</option>
                <option>أخرى</option>
              </select>
            </label>
            <label className="field full">
              الرسالة
              <textarea value={body} onChange={(event) => setBody(event.target.value)} rows={5} required />
            </label>
            {error && <p className="alert full">{error}</p>}
            <button className="btn btn-dark" type="submit">
              إرسال
            </button>
          </form>
        )}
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
              حساب تجريبي: بيت العطور · SA00 0000 0000 0000 0000. أرسل الإيصال من صفحة تواصل واذكر {order.number}.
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
