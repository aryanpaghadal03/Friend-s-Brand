import { Navigate, Route, Routes } from "react-router-dom";

import SiteLayout from "../components/SiteLayout";
import { AuthProvider } from "../context/AuthContext";
import { CartProvider } from "../context/CartContext";
import About from "./About";
import Account from "./Account";
import AdminDashboard from "./AdminDashboard";
import AdminRoute from "./AdminRoute";
import AuthPage from "./AuthPage";
import CartPage from "./CartPage";
import Checkout from "./Checkout";
import Collections from "./Collections";
import Contact from "./Contact";
import Home from "./Home";
import OrderDetail from "./OrderDetail";
import Orders from "./Orders";
import ProductDetail from "./ProductDetail";
import Products from "./Products";
import Profile from "./Profile";
import ProtectedRoute from "./ProtectedRoute";
import Wishlist from "./Wishlist";

export default function AppRoutes() {
  return (
    <AuthProvider>
      <CartProvider>
        <Routes>
          <Route element={<SiteLayout />}>
            <Route index element={<Home />} />
            <Route path="products" element={<Products />} />
            <Route path="products/:productId" element={<ProductDetail />} />
            <Route path="login" element={<AuthPage />} />
            <Route path="register" element={<AuthPage mode="register" />} />
            <Route path="collections" element={<Collections />} />
            <Route path="about" element={<About />} />
            <Route path="contact" element={<Contact />} />
            <Route path="search" element={<Products />} />
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="wishlist" element={<Wishlist />} />
            
            <Route element={<ProtectedRoute />}>
              <Route path="account" element={<Account />} />
              <Route path="account/orders" element={<Orders />} />
              <Route path="account/orders/:orderId" element={<OrderDetail />} />
              <Route path="account/profile" element={<Profile />} />
            </Route>
            
            <Route element={<AdminRoute />}>
              <Route path="admin" element={<AdminDashboard />} />
            </Route>
            
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </CartProvider>
    </AuthProvider>
  );
}
