import { useRef, useState, type FormEvent } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate, useParams } from "react-router-dom";
import { displaySize, formatDate, money, previousPrice, splitNotes, totalStock } from "./format";
import { STAFF_LOGIN, useStore } from "./store";
import { categories, genders, statuses, type OrderStatus, type Product, type Size } from "./types";
import { Logo } from "./theme";
import { useTitle } from "./ui";
import { useVisitorCount } from "./visitors";

function useFlash() {
  const location = useLocation();
  const state = location.state as { flash?: string } | null;
  return state?.flash ?? "";
}

export function AdminLogin() {
  useTitle("دخول الموظف");
  const { staff, login } = useStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  if (staff) return <Navigate to="/staff" replace />;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!login(email, password)) setError("بيانات الدخول غير صحيحة.");
  };

  return (
    <div className="login-split">
      <section className="login-brand">
        <Logo className="login-logo" variant="night" />
        <p className="eyebrow light">لوحة الموظف</p>
        <p>من هنا تُدار العطور، الطلبات، ورسائل الزوار. البيانات تبقى على هذا المتصفح.</p>
      </section>
      <section className="login-panel">
        <Link to="/" className="text-link">
          العودة للمتجر
        </Link>
        <h2>دخول الموظف</h2>
        <form onSubmit={submit} className="stack">
          <label className="field">
            البريد
            <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="username" required />
          </label>
          <label className="field">
            كلمة المرور
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
            />
          </label>
          {error && <p className="alert">{error}</p>}
          <button className="btn btn-dark" type="submit">
            دخول
          </button>
        </form>
        <aside className="demo-box">
          <strong>دخول تجريبي</strong>
          <span>{STAFF_LOGIN.email}</span>
          <span>{STAFF_LOGIN.password}</span>
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setEmail(STAFF_LOGIN.email);
              setPassword(STAFF_LOGIN.password);
              setError("");
            }}
          >
            تعبئة البيانات
          </button>
        </aside>
      </section>
    </div>
  );
}

export function AdminShell() {
  const { staff, logout, orders, messages, catalogNote } = useStore();
  const location = useLocation();
  if (!staff) return <Navigate to="/staff/login" replace />;
  const fresh = orders.filter((order) => order.status === "جديد").length;
  const unread = messages.filter((message) => !message.read).length;

  return (
    <div className="admin-shell">
      <aside className="admin-side">
        <Link to="/staff" className="admin-brand">
          <Logo variant="night" />
          <small>لوحة الموظف</small>
        </Link>
        <p className="side-sync">
          {catalogNote === "error" ? "تعذرت مزامنة المنتجات مع الجوال." : "المنتجات تظهر في كل الأجهزة."}
        </p>
        <nav>
          <NavLink to="/staff" end className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
            النظرة العامة
          </NavLink>
          <NavLink to="/staff/products" className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
            العطور
          </NavLink>
          <NavLink to="/staff/watches" className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
            الساعات
          </NavLink>
          <NavLink to="/staff/orders" className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
            الطلبات
            {fresh > 0 && <em>{fresh}</em>}
          </NavLink>
          <NavLink to="/staff/messages" className={({ isActive }) => (isActive ? "side-link active" : "side-link")}>
            الرسائل
            {unread > 0 && <em>{unread}</em>}
          </NavLink>
          <a className="side-link" href={import.meta.env.BASE_URL} target="_blank" rel="noreferrer">
            عرض المتجر
          </a>
        </nav>
        <div className="side-foot">
          <span>{staff.name}</span>
          <button type="button" className="text-link light" onClick={logout}>
            خروج
          </button>
        </div>
      </aside>
      <div className="admin-main" key={location.pathname}>
        <Outlet />
      </div>
    </div>
  );
}

export function Dashboard() {
  useTitle("لوحة الموظف");
  const { products, orders, messages, staff, resetDemo } = useStore();
  const sales = orders.filter((order) => order.status !== "ملغي").reduce((sum, order) => sum + order.total, 0);
  const fresh = orders.filter((order) => order.status === "جديد").length;
  const unread = messages.filter((message) => !message.read).length;
  const visitors = useVisitorCount();
  const low = products.filter((product) => product.sizes.some((size) => size.stock <= 3));
  const maxStatus = Math.max(1, ...statuses.map((status) => orders.filter((order) => order.status === status).length));
  const customers = new Map<string, { name: string; phone: string; count: number; total: number }>();
  for (const order of orders) {
    if (order.status === "ملغي") continue;
    const current = customers.get(order.customer.phone) ?? {
      name: order.customer.name,
      phone: order.customer.phone,
      count: 0,
      total: 0,
    };
    current.count += 1;
    current.total += order.total;
    current.name = order.customer.name;
    customers.set(order.customer.phone, current);
  }

  return (
    <div className="stack">
      <div className="section-head">
        <div>
          <p className="eyebrow">مرحباً {staff?.name}</p>
          <h1>نظرة اليوم</h1>
        </div>
        <Link className="btn btn-dark" to="/staff/products/new">
          عطر جديد
        </Link>
      </div>
      <div className="stats">
        <Stat label="المبيعات غير الملغاة" value={money(sales)} />
        <Stat label="طلبات جديدة" value={String(fresh)} />
        <Stat label="العطور" value={String(products.length)} />
        <Stat label="رسائل غير مقروءة" value={String(unread)} />
        <Stat label="الزوار" value={visitors} wide />
      </div>
      <div className="split">
        <section className="panel">
          <h2>حالات الطلبات</h2>
          <div className="bars">
            {statuses.map((status) => {
              const count = orders.filter((order) => order.status === status).length;
              return (
                <div key={status}>
                  <span>{status}</span>
                  <div className="bar">
                    <i style={{ width: `${(count / maxStatus) * 100}%` }} />
                  </div>
                  <b>{count}</b>
                </div>
              );
            })}
          </div>
        </section>
        <section className="panel">
          <h2>مخزون منخفض</h2>
          {low.length === 0 ? (
            <p>كل الأحجام فوق ٣ قطع.</p>
          ) : (
            <ul className="plain-list">
              {low.map((product) => (
                <li key={product.id}>
                  <Link to={`/staff/products/${product.id}`}>{product.name}</Link>
                  <span>
                    {product.sizes
                      .filter((size) => size.stock <= 3)
                      .map((size) => `${size.ml} مل: ${size.stock}`)
                      .join(" · ")}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
      <section className="panel">
        <div className="section-head">
          <h2>آخر الطلبات</h2>
          <Link to="/staff/orders" className="text-link">
            كل الطلبات
          </Link>
        </div>
        <OrdersTable orders={orders.slice(0, 5)} />
      </section>
      <section className="panel">
        <h2>العملاء</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>الاسم</th>
                <th>الجوال</th>
                <th>الطلبات</th>
                <th>الإنفاق</th>
              </tr>
            </thead>
            <tbody>
              {[...customers.values()].map((customer) => (
                <tr key={customer.phone}>
                  <td>{customer.name}</td>
                  <td dir="ltr">{customer.phone}</td>
                  <td>{customer.count}</td>
                  <td>{money(customer.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
      <button
        type="button"
        className="btn btn-line"
        onClick={() => {
          if (window.confirm("ستُستعاد العطور والطلبات التجريبية، وتُمسح تعديلات هذا المتصفح. المتابعة؟")) resetDemo();
        }}
      >
        استعادة البيانات التجريبية
      </button>
    </div>
  );
}

function Stat({ label, value, wide = false }: { label: string; value: string; wide?: boolean }) {
  return (
    <article className={wide ? "stat stat-wide" : "stat"}>
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function PriceCell({ product }: { product: Product }) {
  const offer = displaySize(product);
  const was = previousPrice(offer.price, offer.previousPrice);
  return (
    <span className="price-pair">
      {was ? <s className="price-was">{money(was)}</s> : null}
      <strong>{money(offer.price)}</strong>
    </span>
  );
}

export function WatchesAdmin() {
  useTitle("صور الساعات");
  const { watches, addWatchPhotos, deleteWatchPhoto } = useStore();
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);

  const onFiles = async (list: FileList | null) => {
    if (!list || list.length === 0) return;
    setBusy(true);
    setNote("");
    try {
      const images: string[] = [];
      for (const file of Array.from(list)) {
        if (!file.type.startsWith("image/")) continue;
        images.push(await readProductImage(file));
      }
      if (images.length === 0) {
        setNote("اختر ملفات صور.");
        return;
      }
      const result = addWatchPhotos(images);
      setNote(result === "limit" ? "الحد ١٢ صورة. أُضيف ما اتسع منها." : "أُضيفت الصور إلى قسم الساعات.");
    } catch {
      setNote("تعذر قراءة إحدى الصور. جرّب ملفاً آخر.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <div className="section-head">
        <div>
          <p className="eyebrow">المجموعة</p>
          <h1>صور الساعات</h1>
        </div>
        <p className="meta">{watches.length} / 12</p>
      </div>
      <p className="intro">يمكن اختيار عدة صور دفعة واحدة. تظهر في صفحة الساعات.</p>
      <label className="field">
        إضافة صور
        <input
          type="file"
          accept="image/*"
          multiple
          disabled={busy || watches.length >= 12}
          onChange={(event) => {
            void onFiles(event.target.files);
            event.target.value = "";
          }}
        />
      </label>
      {note && (
        <p className="flash" role="status">
          {note}
        </p>
      )}
      {watches.length > 0 && (
        <div className="watch-admin-grid">
          {watches.map((photo, index) => (
            <article key={photo.id}>
              <img src={photo.image} alt={`ساعة ${index + 1}`} />
              <button type="button" className="text-link" onClick={() => deleteWatchPhoto(photo.id)}>
                حذف
              </button>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export function ProductsAdmin() {
  useTitle("العطور");
  const { products, deleteProduct } = useStore();
  const flash = useFlash();
  const [query, setQuery] = useState("");
  const list = products.filter((product) => `${product.name} ${product.category}`.includes(query.trim()));

  return (
    <div className="stack">
      <div className="section-head">
        <div>
          <p className="eyebrow">الكتالوج</p>
          <h1>العطور</h1>
        </div>
        <Link className="btn btn-dark" to="/staff/products/new">
          إضافة عطر
        </Link>
      </div>
      {flash && <p className="flash">{flash}</p>}
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="ابحث بالاسم أو العائلة" aria-label="بحث في العطور" />
      <div className="table-wrap panel">
        <table className="table">
          <thead>
            <tr>
              <th>العطر</th>
              <th>العائلة</th>
              <th>يبدأ من</th>
              <th>المخزون</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {list.map((product) => (
              <tr key={product.id}>
                <td>
                  <span className="name-cell">
                    {product.image ? (
                      <img className="thumb" src={product.image} alt="" />
                    ) : (
                      <i className="swatch" style={{ background: product.accent }} />
                    )}
                    {product.name}
                  </span>
                </td>
                <td>
                  {product.category} · {product.gender}
                </td>
                <td>
                  <PriceCell product={product} />
                </td>
                <td>{totalStock(product)}</td>
                <td className="actions">
                  <Link to={`/staff/products/${product.id}`}>تعديل</Link>
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(`حذف «${product.name}» من المتجر؟`)) deleteProduct(product.id);
                    }}
                  >
                    حذف
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {list.length === 0 && <p>لا توجد عطور مطابقة.</p>}
      </div>
    </div>
  );
}

export function ProductForm() {
  const { id } = useParams();
  const { products } = useStore();
  const existing = id ? products.find((product) => product.id === id) : undefined;
  useTitle(existing ? `تعديل ${existing.name}` : "عطر جديد");
  if (id && !existing) {
    return (
      <div>
        <h1>العطر غير موجود</h1>
        <Link to="/staff/products">العودة للقائمة</Link>
      </div>
    );
  }
  return <ProductEditor key={id ?? "new"} initial={existing} />;
}

function plainDigits(value: string) {
  const arabic = "٠١٢٣٤٥٦٧٨٩";
  const persian = "۰۱۲۳۴۵۶۷۸۹";
  return value
    .replace(/[٠-٩۰-۹]/g, (char) => {
      const index = arabic.indexOf(char);
      return String(index >= 0 ? index : persian.indexOf(char));
    })
    .replace(/\D/g, "");
}

function readProductImage(file: File) {
  return new Promise<string>((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const max = 900;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const context = canvas.getContext("2d");
      if (!context) {
        URL.revokeObjectURL(url);
        reject(new Error("canvas"));
        return;
      }
      context.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.82));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("image"));
    };
    img.src = url;
  });
}

function ProductEditor({ initial }: { initial?: Product }) {
  const { saveProduct, deleteProduct } = useStore();
  const navigate = useNavigate();
  const [name, setName] = useState(initial?.name ?? "");
  const [subtitle, setSubtitle] = useState(initial?.subtitle ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [category, setCategory] = useState<Product["category"]>(initial?.category ?? "عود");
  const [gender, setGender] = useState<Product["gender"]>(initial?.gender ?? "للجنسين");
  const [heart, setHeart] = useState(initial?.notes.heart.join("، ") ?? "");
  const [image, setImage] = useState(initial?.image ?? "");
  const imageInput = useRef<HTMLInputElement>(null);
  const [featured, setFeatured] = useState(initial?.featured ?? false);
  const [bestseller, setBestseller] = useState(initial?.bestseller ?? false);
  const [sizes, setSizes] = useState<Size[]>(
    initial?.sizes ?? [
      { ml: 30, price: 0, stock: 0 },
      { ml: 50, price: 0, stock: 0 },
      { ml: 100, price: 0, stock: 0 },
    ],
  );
  const [error, setError] = useState("");

  const submit = (event: FormEvent) => {
    event.preventDefault();
    const cleanSizes = sizes
      .map((size) => {
        const price = Number(size.price);
        const previous = Number(size.previousPrice);
        return {
          ml: Number(size.ml),
          price,
          stock: Number(size.stock),
          ...(previous > price ? { previousPrice: previous } : {}),
        };
      })
      .filter((size) => size.ml > 0 && size.price > 0 && size.stock >= 0)
      .sort((a, b) => a.ml - b.ml);
    if (name.trim().length < 2) return setError("اسم العطر قصير.");
    if (cleanSizes.length === 0) return setError("أدخل حجماً بسعر أكبر من صفر.");
    if (!image) return setError("أضف صورة العطر.");
    const product: Product = {
      id: initial?.id ?? `p-${crypto.randomUUID().slice(0, 8)}`,
      name: name.trim(),
      subtitle: subtitle.trim() || name.trim(),
      description: description.trim() || subtitle.trim() || name.trim(),
      category,
      gender,
      notes: { top: initial?.notes.top ?? [], heart: splitNotes(heart), base: initial?.notes.base ?? [] },
      sizes: cleanSizes,
      accent: initial?.accent ?? "#b8956c",
      image,
      featured,
      bestseller,
      createdAt: initial?.createdAt ?? new Date().toISOString(),
    };
    saveProduct(product);
    navigate("/staff/products", { state: { flash: initial ? "تم تحديث العطر." : "أُضيف العطر إلى المتجر." } });
  };

  return (
    <form className="stack" onSubmit={submit}>
      <div className="section-head">
        <div>
          <p className="eyebrow">{initial ? "تعديل" : "جديد"}</p>
          <h1>{initial ? initial.name : "عطر جديد"}</h1>
        </div>
        <Link to="/staff/products" className="text-link">
          رجوع
        </Link>
      </div>
      <div className="panel form-grid">
        <label className="field">
          الاسم
          <input value={name} onChange={(event) => setName(event.target.value)} required />
        </label>
        <label className="field">
          سطر تعريفي
          <input value={subtitle} onChange={(event) => setSubtitle(event.target.value)} />
        </label>
        <label className="field full">
          الوصف
          <textarea value={description} onChange={(event) => setDescription(event.target.value)} rows={4} />
        </label>
        <label className="field">
          العائلة
          <select value={category} onChange={(event) => setCategory(event.target.value as Product["category"])}>
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field">
          الفئة
          <select value={gender} onChange={(event) => setGender(event.target.value as Product["gender"])}>
            {genders.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </label>
        <label className="field full">
          القلب
          <input value={heart} onChange={(event) => setHeart(event.target.value)} placeholder="ورد، عود (اختياري)" />
        </label>
        <label className="field full">
          صورة العطر
          <input
            ref={imageInput}
            type="file"
            accept="image/*"
            onChange={async (event) => {
              const file = event.target.files?.[0];
              if (!file) return;
              if (!file.type.startsWith("image/")) {
                setError("اختر ملف صورة.");
                return;
              }
              try {
                setImage(await readProductImage(file));
                setError("");
              } catch {
                setError("تعذر قراءة الصورة. جرّب ملفاً آخر.");
              }
            }}
          />
        </label>
        {image ? (
          <div className="full image-preview-row">
            <img className="image-preview" src={image} alt="معاينة العطر" />
            <button
              type="button"
              className="btn btn-line"
              onClick={() => {
                setImage("");
                if (imageInput.current) imageInput.current.value = "";
              }}
            >
              حذف الصورة
            </button>
          </div>
        ) : null}
        <label className="check-row">
          <input type="checkbox" checked={featured} onChange={(event) => setFeatured(event.target.checked)} />
          يظهر في المختارات
        </label>
        <label className="check-row">
          <input type="checkbox" checked={bestseller} onChange={(event) => setBestseller(event.target.checked)} />
          الأكثر طلباً
        </label>
        <div className="full sizes-edit">
          <strong>الأحجام</strong>
          {sizes.map((size, index) => (
            <div className="size-row" key={index}>
              <label className="field">
                مل
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={size.ml ? String(size.ml) : ""}
                  onChange={(event) => {
                    const raw = plainDigits(event.target.value);
                    updateSize(index, { ml: raw ? Number(raw) : 0 });
                  }}
                />
              </label>
              <label className="field">
                السعر السابق
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={size.previousPrice ? String(size.previousPrice) : ""}
                  placeholder="اختياري"
                  onChange={(event) => {
                    const raw = plainDigits(event.target.value);
                    updateSize(index, { previousPrice: raw ? Number(raw) : undefined });
                  }}
                />
              </label>
              <label className="field">
                السعر الحالي
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={size.price ? String(size.price) : ""}
                  onChange={(event) => {
                    const raw = plainDigits(event.target.value);
                    updateSize(index, { price: raw ? Number(raw) : 0 });
                  }}
                />
              </label>
              <label className="field">
                المخزون
                <input
                  inputMode="numeric"
                  autoComplete="off"
                  value={size.stock ? String(size.stock) : ""}
                  onChange={(event) => {
                    const raw = plainDigits(event.target.value);
                    updateSize(index, { stock: raw ? Number(raw) : 0 });
                  }}
                />
              </label>
              <button type="button" className="text-link" disabled={sizes.length === 1} onClick={() => setSizes(sizes.filter((_, i) => i !== index))}>
                حذف
              </button>
            </div>
          ))}
          <button type="button" className="btn btn-line" onClick={() => setSizes([...sizes, { ml: 50, price: 0, previousPrice: undefined, stock: 0 }])}>
            إضافة حجم
          </button>
        </div>
      </div>
      {error && <p className="alert">{error}</p>}
      <div className="hero-actions">
        <button className="btn btn-dark" type="submit">
          حفظ العطر
        </button>
        {initial && (
          <button
            className="btn btn-line"
            type="button"
            onClick={() => {
              if (!window.confirm(`حذف «${initial.name}»؟`)) return;
              deleteProduct(initial.id);
              navigate("/staff/products", { state: { flash: "حُذف العطر." } });
            }}
          >
            حذف
          </button>
        )}
      </div>
    </form>
  );

  function updateSize(index: number, patch: Partial<Product["sizes"][number]>) {
    setSizes((current) => current.map((size, i) => (i === index ? { ...size, ...patch } : size)));
  }
}

export function OrdersAdmin() {
  useTitle("الطلبات");
  const { orders, setOrderStatus } = useStore();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<OrderStatus | "">("");
  const list = orders.filter((order) => {
    if (status && order.status !== status) return false;
    const blob = `${order.number} ${order.customer.name} ${order.customer.phone}`;
    return blob.includes(query.trim());
  });

  return (
    <div className="stack">
      <div>
        <p className="eyebrow">المبيعات</p>
        <h1>الطلبات</h1>
      </div>
      <div className="toolbar">
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="رقم، اسم، أو جوال" aria-label="بحث في الطلبات" />
        <select value={status} onChange={(event) => setStatus(event.target.value as OrderStatus | "")}>
          <option value="">كل الحالات</option>
          {statuses.map((item) => (
            <option key={item}>{item}</option>
          ))}
        </select>
      </div>
      <div className="panel">
        <OrdersTable orders={list} onStatus={setOrderStatus} />
      </div>
    </div>
  );
}

function OrdersTable({
  orders,
  onStatus,
}: {
  orders: ReturnType<typeof useStore>["orders"];
  onStatus?: (id: string, status: OrderStatus) => void;
}) {
  if (orders.length === 0) return <p>لا توجد طلبات.</p>;
  return (
    <div className="table-wrap">
      <table className="table">
        <thead>
          <tr>
            <th>الطلب</th>
            <th>العميل</th>
            <th>الإجمالي</th>
            <th>الحالة</th>
            <th>التاريخ</th>
          </tr>
        </thead>
        <tbody>
          {orders.map((order) => (
            <tr key={order.id}>
              <td>
                <Link to={`/staff/orders/${order.id}`}>{order.number}</Link>
              </td>
              <td>
                {order.customer.name}
                <div className="meta" dir="ltr">
                  {order.customer.phone}
                </div>
              </td>
              <td>{money(order.total)}</td>
              <td>
                {onStatus ? (
                  <select value={order.status} onChange={(event) => onStatus(order.id, event.target.value as OrderStatus)} aria-label={`حالة ${order.number}`}>
                    {statuses.map((item) => (
                      <option key={item}>{item}</option>
                    ))}
                  </select>
                ) : (
                  <span className="chip" data-s={order.status}>
                    {order.status}
                  </span>
                )}
              </td>
              <td>{formatDate(order.createdAt)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function OrderAdminDetail() {
  const { id } = useParams();
  const { orders, setOrderStatus } = useStore();
  const order = orders.find((item) => item.id === id);
  useTitle(order?.number ?? "الطلب");
  if (!order) {
    return (
      <div>
        <h1>الطلب غير موجود</h1>
        <Link to="/staff/orders">العودة</Link>
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="section-head">
        <div>
          <p className="eyebrow">{formatDate(order.createdAt)}</p>
          <h1>{order.number}</h1>
        </div>
        <Link to="/staff/orders" className="text-link">
          كل الطلبات
        </Link>
      </div>
      <div className="split">
        <section className="panel">
          <h2>الأصناف</h2>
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
            <span>تغليف هدية</span>
            <strong>{order.gift ? money(order.giftFee) : "بدون"}</strong>
          </p>
          <p className="sum-row">
            <span>الإجمالي</span>
            <strong>{money(order.total)}</strong>
          </p>
          <p className="meta">الدفع: {order.payment}</p>
        </section>
        <section className="panel">
          <h2>العميل</h2>
          <p>{order.customer.name}</p>
          <p dir="ltr">{order.customer.phone}</p>
          <p>
            {order.customer.city} — {order.customer.address}
          </p>
          {order.customer.note && <p className="meta">ملاحظة: {order.customer.note}</p>}
          <label className="field">
            حالة الطلب
            <select value={order.status} onChange={(event) => setOrderStatus(order.id, event.target.value as OrderStatus)}>
              {statuses.map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </label>
          <Link className="text-link" to={`/order/${order.number}`}>
            صفحة العميل لهذا الطلب
          </Link>
        </section>
      </div>
    </div>
  );
}

export function MessagesAdmin() {
  useTitle("الرسائل");
  const { messages, markMessage, deleteMessage } = useStore();
  const [active, setActive] = useState(messages[0]?.id ?? "");
  const current = messages.find((message) => message.id === active) ?? messages[0];

  return (
    <div className="stack">
      <div>
        <p className="eyebrow">الصندوق</p>
        <h1>رسائل الزوار</h1>
      </div>
      {messages.length === 0 ? (
        <p>لا توجد رسائل.</p>
      ) : (
        <div className="split">
          <div className="stack">
            {messages.map((message) => (
              <button
                key={message.id}
                type="button"
                className={`msg${!message.read ? " unread" : ""}${current?.id === message.id ? " on" : ""}`}
                onClick={() => {
                  setActive(message.id);
                  markMessage(message.id, true);
                }}
              >
                <strong>{message.name}</strong>
                <span>{message.topic}</span>
                <small>{formatDate(message.createdAt)}</small>
              </button>
            ))}
          </div>
          {current && (
            <article className="panel">
              <h2>{current.topic}</h2>
              <p>
                {current.name} · {current.phone || "بدون جوال"} · {current.email || "بدون بريد"}
              </p>
              <p>{current.body}</p>
              <div className="hero-actions">
                <button type="button" className="btn btn-line" onClick={() => markMessage(current.id, !current.read)}>
                  {current.read ? "تعليم كغير مقروءة" : "تعليم كمقروءة"}
                </button>
                <button
                  type="button"
                  className="btn btn-line"
                  onClick={() => {
                    deleteMessage(current.id);
                    setActive("");
                  }}
                >
                  حذف
                </button>
              </div>
            </article>
          )}
        </div>
      )}
    </div>
  );
}
