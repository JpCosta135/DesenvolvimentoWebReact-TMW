import {NavLink} from "react-router-dom";

function Navbar() {
   return (

       <nav className="navbar">
           <div className = "navbar-left">
               <NavLink to="/">The Media Web</NavLink>
           </div>

          <div className = "navbar-center">
             <NavLink to="/search">Buscar</NavLink>
          </div>

           <div className = "navbar-right">
           <NavLink to="/favorites">Favoritos</NavLink>
           </div>


   </nav>

   )
}

export default Navbar;