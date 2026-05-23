import { NavLink, Outlet } from "react-router-dom";
import "./layout.css";

const getLinkClassName = ({ isActive }: { isActive: boolean }) =>
  `navbar__link${isActive ? " navbar__link--active" : ""}`;

const Layout = () => {
  return (
    <div className="layout">
      <nav className="navbar">
        <div className="navbar__container">
          <h1 className="navbar__logo">CRM System</h1>
          <ul className="navbar__menu">
            <li className="navbar__item">
              <NavLink to="/" end className={getLinkClassName}>
                Criar Lead
              </NavLink>
            </li>
            <li className="navbar__item">
              <NavLink to="/leads" className={getLinkClassName}>
                Leads
              </NavLink>
            </li>
          </ul>
        </div>
      </nav>

      <main className="main-content">
        <Outlet />
      </main>
    </div>
  );
};

export { Layout };
