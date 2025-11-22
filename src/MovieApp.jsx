import { useState, useEffect } from "react";
import "./MovieApp.css";

export const MovieApp = () => {
  const [search, setSearch] = useState("");
  const [movieList, setMovieList] = useState([]);
  const [cartelera, setCartelera] = useState([]);
  const [proximamente, setProximamente] = useState([]);
  const [populares, setPopulares] = useState([]);
  const [filteredMovies, setFilteredMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSearch, setShowSearch] = useState(false);

  const handleInputChange = ({ target }) => {
    const searchValue = target.value;
    setSearch(searchValue);

    if (searchValue.trim() === "") {
      setFilteredMovies([]);
      setShowSearch(false);
    } else {
      setShowSearch(true);
      const allMovies = [
        ...movieList,
        ...cartelera,
        ...proximamente,
        ...populares,
      ];
      const filtered = allMovies.filter(
        (movie) =>
          movie.title.toLowerCase().includes(searchValue.toLowerCase()) ||
          movie.genres.some((genre) =>
            genre.toLowerCase().includes(searchValue.toLowerCase())
          )
      );
      setFilteredMovies(filtered);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
  };

  const fetchMovies = async () => {
    try {
      setLoading(true);
      const response = await fetch("/movies.json");
      const data = await response.json();
      setMovieList(data.todas || []);
      setCartelera(data.cartelera || []);
      setProximamente(data.proximamente || []);
      setPopulares(data.populares || []);
      setLoading(false);
    } catch (error) {
      console.error("Error fetching movies:", error);
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleImageError = (e) => {
    e.target.style.display = "none";
    e.target.nextElementSibling.style.display = "flex";
  };

  const renderMovieCard = (movie) => (
    <div key={movie.id} className="movie-card">
      <div className="movie-poster">
        <img src={movie.poster} alt={movie.title} onError={handleImageError} />
        <div className="image-placeholder">
          <div className="placeholder-content">
            <span className="placeholder-icon">🎬</span>
            <p className="placeholder-text">No Image Found</p>
          </div>
        </div>
        <div className="movie-overlay">
          <div className="movie-info">
            <h3 className="movie-title">{movie.title}</h3>
            <div className="movie-meta">
              <span className="movie-year">{movie.year}</span>
              {movie.rating && (
                <span className="movie-rating">⭐ {movie.rating}</span>
              )}
              {movie.duration && (
                <span className="movie-duration">{movie.duration} min</span>
              )}
            </div>
            <div className="movie-genres">
              {movie.genres.map((genre, index) => (
                <span key={index} className="genre-tag">
                  {genre}
                </span>
              ))}
            </div>
            <p className="movie-description">{movie.description}</p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="container">
      <h1 className="title">Buscador de Películas</h1>
      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Buscar películas por título o género..."
          value={search}
          onChange={handleInputChange}
          className="search-input"
        />
        <button type="submit" className="search-button">
          Buscar
        </button>
      </form>

      {loading ? (
        <div className="loading">
          <div className="spinner"></div>
          <p>Cargando películas...</p>
        </div>
      ) : (
        <>
          {showSearch ? (
            filteredMovies.length > 0 ? (
              <div className="movie-grid">
                {filteredMovies.map((movie) => renderMovieCard(movie))}
              </div>
            ) : (
              <div className="no-results">
                <h2>😔 No se encontraron películas</h2>
                <p>Intenta buscar con otro término</p>
              </div>
            )
          ) : (
            <div className="sections-container">
              {/* Cartelera */}
              {cartelera.length > 0 && (
                <section className="movie-section">
                  <h2 className="section-title">🎬 En Cartelera</h2>
                  <div className="movie-carousel">
                    {cartelera.map((movie) => renderMovieCard(movie))}
                  </div>
                </section>
              )}

              {/* Próximamente */}
              {proximamente.length > 0 && (
                <section className="movie-section">
                  <h2 className="section-title">🔜 Próximamente</h2>
                  <div className="movie-carousel">
                    {proximamente.map((movie) => renderMovieCard(movie))}
                  </div>
                </section>
              )}

              {/* Populares */}
              {populares.length > 0 && (
                <section className="movie-section">
                  <h2 className="section-title">🔥 Populares</h2>
                  <div className="movie-carousel">
                    {populares.map((movie) => renderMovieCard(movie))}
                  </div>
                </section>
              )}

              {/* Todas las películas */}
              {movieList.length > 0 && (
                <section className="movie-section">
                  <h2 className="section-title">📚 Todas las Películas</h2>
                  <div className="movie-grid">
                    {movieList.map((movie) => renderMovieCard(movie))}
                  </div>
                </section>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};
