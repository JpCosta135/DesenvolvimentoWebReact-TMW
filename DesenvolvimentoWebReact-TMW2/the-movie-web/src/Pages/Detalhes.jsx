import { useEffect, useState, useContext } from "react";
import { useParams, useNavigate } from 'react-router-dom';
import '../App.css';
import { FavoritesContext } from './ContextoFavoritos.jsx';

function Detalhes() {
    const { mediaType, id } = useParams();
    // Renamed state from 'movie' to 'item' since it can now be a game
    const [item, setItem] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const { favorites, addFavorite, removeFavorite, isFavorite: checkIsFavorite } = useContext(FavoritesContext);

    const isFavorite = item ? checkIsFavorite(item.id, mediaType) : false;
    const navigate = useNavigate();

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                setLoading(true);
                let response;
                let data;
                let normalizedData = {};

                // 1. Fetch from the correct API based on the URL parameter
                if (mediaType === 'game') {
                    const rawgKey = import.meta.env.VITE_RAWG_API_KEY;
                    response = await fetch(`https://api.rawg.io/api/games/${id}?key=${rawgKey}`);
                    data = await response.json();

                    if (!response.ok) throw new Error('Jogo não encontrado');

                    // 2. Normalize RAWG data to look like TMDB data
                    normalizedData = {
                        id: data.id,
                        title: data.name,
                        overview: data.description_raw || 'Sinopse indisponível.', // RAWG uses description_raw for plain text
                        vote_average: data.rating * 2, // RAWG is out of 5, TMDB is out of 10. Multiply by 2 to match!
                        release_date: data.released,
                        image_url: data.background_image || 'https://via.placeholder.com/500x750?text=Sem+Imagem',
                        genres: data.genres, // RAWG also uses an array of {id, name} for genres, perfect match!
                        media_type: 'game'
                    };

                } else {
                    const tmdbKey = import.meta.env.VITE_TMDB_API_KEY;
                    response = await fetch(`https://api.themoviedb.org/3/${mediaType}/${id}?api_key=${tmdbKey}&language=pt-BR`);
                    data = await response.json();

                    if (!response.ok) throw new Error('Detalhes não encontrados');

                    // 3. Normalize TMDB data
                    normalizedData = {
                        id: data.id,
                        title: data.title || data.name,
                        overview: data.overview || 'Sinopse indisponível.',
                        vote_average: data.vote_average,
                        release_date: data.release_date || data.first_air_date,
                        image_url: data.poster_path ? `https://image.tmdb.org/t/p/w500${data.poster_path}` : 'https://via.placeholder.com/500x750?text=Sem+Imagem',
                        genres: data.genres,
                        media_type: mediaType
                    };
                }

                setItem(normalizedData);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        }
        fetchDetails();
    }, [id, mediaType]);

    if (loading) return <div className="loading">Carregando detalhes...</div>;
    if (error) return <div className="error">Erro: {error}</div>;
    if (!item) return <div>Nenhum dado disponível.</div>;

    function toggleFavorite() {
        if (isFavorite) {
            removeFavorite(item.id, mediaType);
        } else {
            // No need to inject media_type, it's already in the normalized object
            addFavorite(item);
        }
    }

    return (
        <div className="detalhes">
            <div className="top-bar">
                <button className="back-btn" onClick={() => navigate(-1)}>
                    ⬅Voltar
                </button>
                <button className="favorite-btn" onClick={toggleFavorite}>
                    {isFavorite ? '❤️ Favorito' : '🖤 Favorito'}
                </button>
            </div>

            <div className="movie-content-split">
                <div className="left-column">
                    <div className="movie-poster">
                        {/* Now we just use our unified image_url variable */}
                        <img
                            src={item.image_url}
                            alt={`Pôster de ${item.title}`}
                        />
                    </div>
                </div>
                <div className="right-column">
                    <h1 className="movie-title">{item.title}</h1>
                    <div className="movie-info">
                        <p><strong>Sinopse: </strong>{item.overview}</p>
                        <p><strong>Avaliação: ⭐ </strong>{item.vote_average?.toFixed(1)}/10</p>
                        <p><strong>Lançamento: </strong>{item.release_date}</p>
                        <p><strong>Gêneros:</strong></p>
                        <div className="genres">
                            {item.genres && item.genres.map((genre) => (
                                <span key={genre.id} className="genre-tag"> {genre.name} </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Detalhes;