import { useState } from "react";
import { Link } from 'react-router-dom';
import MovieCard from "../Components/MovieCard.jsx";

function Busca() {
    const [query, setQuery] = useState('');
    const [mixedResults, setMixedResults] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [buscaRealizada, setBuscaRealizada] = useState(false);

    const handleSearch = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;

        try {
            setLoading(true);
            setError(null);
            setBuscaRealizada(true);

            const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;
            const rawgKey = import.meta.env.VITE_RAWG_API_KEY;

            // 1. Trigger both searches at the exact same time
            const tmdbUrl = `https://api.themoviedb.org/3/search/multi?api_key=${tmdbKey}&query=${query}&language=pt-BR`;
            const rawgUrl = `https://api.rawg.io/api/games?key=${rawgKey}&search=${query}`;

            const [tmdbResponse, rawgResponse] = await Promise.all([
                fetch(tmdbUrl),
                fetch(rawgUrl)
            ]);

            if (!tmdbResponse.ok || !rawgResponse.ok) {
                throw new Error("Falha ao buscar resultados das APIs.");
            }

            const tmdbData = await tmdbResponse.json();
            const rawgData = await rawgResponse.json();

            // 2. Normalize TMDB Data (and filter out actors)
            const tmdbNormalized = (tmdbData.results || [])
                .filter(item => item.media_type !== 'person')
                .map(item => ({
                    id: item.id,
                    title: item.title || item.name || 'Título indisponível',
                    imagem: item.poster_path
                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        : 'https://via.placeholder.com/200x300?text=Sem+Imagem',
                    media_type: item.media_type // 'movie' or 'tv'
                }));

            // 3. Normalize RAWG Data
            const rawgNormalized = (rawgData.results || []).map(game => ({
                id: game.id,
                title: game.name,
                imagem: game.background_image || 'https://via.placeholder.com/200x300?text=Sem+Imagem',
                media_type: 'game' // Explicitly tag as game for routing
            }));

            // 4. Combine the arrays
            setMixedResults([...tmdbNormalized, ...rawgNormalized]);

        } catch (error) {
            console.error("Erro na busca:", error);
            setError(error.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="Busca">
            <h1>Buscar</h1>
            <form onSubmit={handleSearch} className="search-form" id="busca">
                <input
                    type="text"
                    placeholder="Digite o nome..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="search-input"
                />
                <button type="submit" className="search-button">Buscar</button>
            </form>

            {loading && <p>Buscando...</p>}
            {error && <p className="error">{error}</p>}
            {buscaRealizada && !loading && query && mixedResults.length === 0 && (
                <p>Nenhum resultado encontrado.</p>
            )}

            <div className="movies-grid">
                {mixedResults.map((item) => (
                    // The combined ID and media_type guarantees a unique React key
                    <div key={`${item.media_type}-${item.id}`} className="movie-card">
                        {/* Dynamic routing works perfectly because of the normalization step */}
                        <Link to={`/${item.media_type}/${item.id}`} className="movie-card">
                            <MovieCard
                                titulo={item.title}
                                imagem={item.imagem}
                            />
                        </Link>
                    </div>
                ))}
            </div>
        </div>
    );
}

export default Busca;