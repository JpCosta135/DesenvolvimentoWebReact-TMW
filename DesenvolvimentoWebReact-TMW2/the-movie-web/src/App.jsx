import { Routes, Route} from 'react-router-dom'
import {FavoritesProvider} from "./Pages/ContextoFavoritos.jsx";
import Home from "./Pages/Home.jsx"
import Busca from "./Pages/Busca.jsx"
import Detalhes from "./Pages/Detalhes.jsx"
import Favoritos from "./Pages/Favoritos.jsx"
import NaoEncontrada from "./Pages/NaoEncontrada.jsx"
import './App.css'
import Layout from "./Components/Layout.jsx";
import {BrowserRouter} from "react-router-dom";


function App() {
    return (
        <FavoritesProvider>
            <BrowserRouter>
             <Routes>
                 <Route element={<Layout />}>
                <Route path="/" element={<Home/>} />
                <Route path="/search" element={<Busca/>} />
                <Route path="/:mediaType/:id" element={<Detalhes />} />
                <Route path="/favorites" element={<Favoritos/>} />
                <Route path="*" element={<NaoEncontrada />} />
             </Route>
            </Routes>
            </BrowserRouter>
        </FavoritesProvider>
    );
}

export default App;

