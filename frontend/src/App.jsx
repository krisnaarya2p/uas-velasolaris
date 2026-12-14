import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { StoreProvider } from "./context/StoreContext";
import FrontLayout from "./layouts/FrontLayout";
import AdminLayout from "./layouts/AdminLayout";
import HomePage from "./pages/frontpages/HomePage";
import PackageDetailPage from "./pages/frontpages/PackageDetailPage";
import ComponentDetailPage from "./pages/frontpages/ComponentDetailPage";
import CartCheckoutPage from "./pages/frontpages/CartCheckoutPage";
import ConsultationPage from "./pages/frontpages/ConsultationPage";
import OrdersHistoryPage from "./pages/frontpages/OrdersHistoryPage";
import PaymentConfirmationPage from "./pages/frontpages/PaymentConfirmationPage";
import ProfilePage from "./pages/frontpages/ProfilePage";
import AdminDashboardPage from "./pages/adminpages/AdminDashboardPage";
import AdminProductsPage from "./pages/adminpages/AdminProductsPage";
import AdminOrdersPage from "./pages/adminpages/AdminOrdersPage";
import AdminConsultationsPage from "./pages/adminpages/AdminConsultationsPage";
import AdminReviewsPage from "./pages/adminpages/AdminReviewsPage";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <StoreProvider>
      <BrowserRouter>
        <ScrollToTop />
        <Routes>
          <Route element={<FrontLayout />}>
            <Route path="/" element={<HomePage />} />
            <Route path="/packages/:slug" element={<PackageDetailPage />} />
            <Route path="/components/:slug" element={<ComponentDetailPage />} />
            <Route path="/cart" element={<CartCheckoutPage />} />
            <Route path="/consultation" element={<ConsultationPage />} />
            <Route path="/orders" element={<OrdersHistoryPage />} />
            <Route
              path="/orders/:orderId/payment"
              element={<PaymentConfirmationPage />}
            />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="products" element={<AdminProductsPage />} />
            <Route path="orders" element={<AdminOrdersPage />} />
            <Route path="consultations" element={<AdminConsultationsPage />} />
            <Route path="reviews" element={<AdminReviewsPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </StoreProvider>
  );
}