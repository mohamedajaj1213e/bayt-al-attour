import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { publicUrl, whatsappHref } from "../format";
import { ProductCard, useTitle } from "../ui";
import { useStore } from "../store";

const chips = [
  { to: "/shop", label: "كل المنتجات" },
  { to: "/shop?gender=رجالي", label: "العطور الرجالية" },
  { to: "/shop?gender=نسائي", label: "العطور النسائية" },
  { to: "/shop?gender=للجنسين", label: "للجنسين" },
  { to: "/watches", label: "الساعات" },
];

export function Home() {
  useTitle("بيت العطور");
  const { products } = useStore();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");

  const search = (event: FormEvent) => {
    event.preventDefault();
    const text = query.trim();
    navigate(text ? `/shop?q=${encodeURIComponent(text)}` : "/shop");
  };

  return (
    <div className="page">
      <section className="store-head">
        <div className="store-banner" />
        <img className="store-logo" src={publicUrl("logo.png")} alt="بيت العطور" />
        <p className="store-line">بيت العطور · إدلب</p>
        <a className="store-wa" href={whatsappHref()} target="_blank" rel="noreferrer" aria-label="واتساب">
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="currentColor"
              d="M12 3a8.7 8.7 0 0 0-7.5 13L3.5 20.5 8 19a8.7 8.7 0 1 0 4-16.5Zm4.8 12.3c-.2.6-1.2 1.1-1.7 1.1-.4.1-1 .1-1.6-.1-.4-.1-.9-.3-1.5-.5-2.6-1.1-4.3-3.8-4.4-4-.1-.2-1-1.3-1-2.5s.6-1.8.9-2c.2-.2.5-.3.7-.3h.5c.2 0 .4 0 .5.4.2.6.7 2 .7 2.1.1.1 0 .3-.1.4l-.3.4c-.1.1-.2.3-.1.5.2.3.7 1.2 1.5 1.9.9.8 1.7 1.1 2 .1.2-.1.4-.2.6-.1l1.2.6c.2.1.4.2.4.3.1.2 0 .7-.2 1.3Z"
            />
          </svg>
        </a>
        <form className="store-search" onSubmit={search}>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="ابحث عن منتج"
            aria-label="بحث"
          />
          <button type="submit" aria-label="بحث">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" />
              <path d="M16 16l4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </form>
      </section>

      <div className="wrap">
        <div className="chips">
          {chips.map((chip) => (
            <Link key={chip.to} to={chip.to} className={chip.to === "/shop" ? "chip-link on" : "chip-link"}>
              {chip.label}
            </Link>
          ))}
        </div>
        {products.length === 0 ? (
          <p className="intro">لا توجد عطور بعد. يمكن للموظف إضافتها من لوحة التحكم.</p>
        ) : (
          <div className="grid-products">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
