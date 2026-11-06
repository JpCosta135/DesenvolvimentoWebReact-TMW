import Navbar from "./Navbar.jsx";
import "../App.css";
import {Outlet} from "react-router-dom";


function Layout() {
    return (
        <div className="layout">
            <Navbar />
            <main className="Conteudo-Pagina">
                <Outlet />
            </main>
        </div>

    )
}

export default Layout;