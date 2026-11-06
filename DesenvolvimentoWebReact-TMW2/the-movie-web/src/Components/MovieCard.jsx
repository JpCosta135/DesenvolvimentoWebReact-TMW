import "../App.css"

function MovieCard({titulo, imagem}) {
    return (
        <div className="MovieCard">
        <img src={imagem} alt={titulo} className="Movie-Poster"/>

        <div className="Movie-Info">
            <h3>{titulo}</h3>


         </div>
        </div>


)
}

export default MovieCard;