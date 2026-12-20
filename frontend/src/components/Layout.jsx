import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

function Layout({ profile, onAddMovie }) {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
  }, [location.pathname]);

  return (
    <>
      <Header profile={profile} onAddMovie={onAddMovie} />
      <div className="page-fade" key={location.pathname}>
        <Outlet />
      </div>
      <Footer />
    </>
  );
}

export default Layout;
