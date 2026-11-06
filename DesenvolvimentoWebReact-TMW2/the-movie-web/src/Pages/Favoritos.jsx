import { useFavorites } from "./ContextoFavoritos.jsx";
import { Link } from 'react-router-dom';
import MovieCard from "../Components/MovieCard.jsx";

function Favoritos() {
    const { favorites } = useFavorites();

    if (favorites.length === 0) {
        return (
            <div className="favorites-empty">
                <h2>Você ainda não tem favoritos</h2>
                <Link to="/">Voltar para Home e explorar</Link>
            </div>
        );
    }

    // Função auxiliar para descobrir onde a imagem está salva no objeto
    const obterImagem = (item) => {
        if (item.image_url) return item.image_url; // Salvo pela página de Detalhes
        if (item.imagem) return item.imagem; // Salvo caso venha de um array normalizado
        if (item.poster_path) return `https://image.tmdb.org/t/p/w500${item.poster_path}`; // TMDB puro
        if (item.background_image) return item.background_image; // RAWG puro
        return 'https://via.placeholder.com/200x300?text=Sem+Imagem';
    };

    return (
        <div className="favorites-container">
            <h1>Meus Favoritos</h1>
            <div className="movies-grid">
                {favorites.map((item) => (
                    // Combinamos media_type e id para garantir uma chave React única
                    <div key={`${item.media_type}-${item.id}`} className="movie-card">

                        <Link to={`/${item.media_type}/${item.id}`}>
                            <MovieCard
                                // O título pode estar em 'title' (Filmes/Detalhes) ou 'name' (Séries/Jogos)
                                titulo={item.title || item.name || 'Título indisponível'}
                                imagem={obterImagem(item)}
                            />
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Favoritos;