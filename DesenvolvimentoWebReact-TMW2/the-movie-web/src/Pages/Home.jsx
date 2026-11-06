import { useEffect, useState } from "react";
import { Link } from 'react-router-dom';
import MovieCard from "../Components/MovieCard.jsx";

function Home() {
    const [mixedContent, setMixedContent] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchAllContent = async () => {
            try {
                const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;
                const rawgKey = import.meta.env.VITE_RAWG_API_KEY;

                const dataAtual = new Date();
                const dataAnoPassado = new Date(new Date().setFullYear(dataAtual.getFullYear() - 1));
                const formatarData = (data) => data.toISOString().split('T')[0];
                const periodoDatas = `${formatarData(dataAnoPassado)},${formatarData(dataAtual)}`;

                // 1. Fetch from BOTH APIs simultaneously
                const [tmdbResponse, rawgResponse] = await Promise.all([
                    fetch(`https://api.themoviedb.org/3/trending/all/week?api_key=${tmdbKey}&language=pt-BR`),
                    fetch(`https://api.rawg.io/api/games?key=${rawgKey}&dates=${periodoDatas}&ordering=-added&page_size=20`)
                    ]);
                if (!tmdbResponse.ok || !rawgResponse.ok) {
                    throw new Error("Erro ao buscar dados das APIs.");
                }
                const tmdbData = await tmdbResponse.json();
                const rawgData = await rawgResponse.json();

                // 2. Normalize TMDB Data
                const moviesAndShows = tmdbData.results.map((item) => ({
                    id: item.id,
                    title: item.title || item.name,
                    imagem: item.poster_path
                        ? `https://image.tmdb.org/t/p/w500${item.poster_path}`
                        : 'https://via.placeholder.com/200x300?text=Sem+Imagem',
                    media_type: item.media_type // 'movie' or 'tv'
                }));

                // 3. Normalize RAWG Data
                const games = rawgData.results.map((game) => ({
                    id: game.id,
                    title: game.name,
                    imagem: game.background_image || 'https://via.placeholder.com/200x300?text=Sem+Imagem',
                    media_type: 'game' // Manually inject this so React Router knows what to do
                }));

                // 4. Combine both arrays
                const combinedList = [...moviesAndShows, ...games];

                // 5. (Optional) Shuffle the array so they are truly mixed randomly
                const shuffledList = combinedList.sort(() => Math.random() - 0.5);

                setMixedContent(shuffledList);
            } catch (error) {
                console.error("Erro:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchAllContent();
    }, []);

    if (loading) return <div>Carregando destaques...</div>;
    if (error) return <div>Erro: {error}</div>;

    return (
        <div className="home-container">
            <h1 className="home-title">Mídia em Destaque</h1>
            <div className="movies-grid">
                {mixedContent.map((item) => (
                    // The combined array now shares exact same property names
                    <div key={`${item.media_type}-${item.id}`} className="movie-card">
                        <Link to={`/${item.media_type}/${item.id}`}>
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

export default Home;