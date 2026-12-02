import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import ScrollToTop from "./ScrollToTop";

function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
        <ScrollToTop />
        <Header />
        <main className="max-w-6xl mx-auto p-4 flex-1 w-full">
            <Outlet />
        </main>
        <Footer />
    </div>
  );
}

export default Layout;