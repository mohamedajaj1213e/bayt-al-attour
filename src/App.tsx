import { Route, Routes } from "react-router-dom";
import { AdminLogin, AdminShell, Dashboard, MessagesAdmin, OrderAdminDetail, OrdersAdmin, ProductForm, ProductsAdmin, WatchesAdmin } from "./admin";
import { About, Contact, NotFound, OrderSuccess, Track, Watches, Wishlist } from "./pages/InfoPages";
import { CartPage } from "./pages/CartPage";
import { Checkout } from "./pages/Checkout";
import { Home } from "./pages/Home";
import { ProductPage } from "./pages/ProductPage";
import { Shop } from "./pages/Shop";
import { Layout } from "./ui";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={<Shop />} />
        <Route path="watches" element={<Watches />} />
        <Route path="product/:id" element={<ProductPage />} />
        <Route path="cart" element={<CartPage />} />
        <Route path="checkout" element={<Checkout />} />
        <Route path="order/:number" element={<OrderSuccess />} />
        <Route path="about" element={<About />} />
        <Route path="contact" element={<Contact />} />
        <Route path="track" element={<Track />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="*" element={<NotFound />} />
      </Route>
      <Route path="staff/login" element={<AdminLogin />} />
      <Route path="staff" element={<AdminShell />}>
        <Route index element={<Dashboard />} />
        <Route path="products" element={<ProductsAdmin />} />
        <Route path="watches" element={<WatchesAdmin />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductForm />} />
        <Route path="orders" element={<OrdersAdmin />} />
        <Route path="orders/:id" element={<OrderAdminDetail />} />
        <Route path="messages" element={<MessagesAdmin />} />
      </Route>
    </Routes>
  );
}
