import React, { useState, useEffect } from 'react';

function parseReleaseDate(dateStr) {
  if (!dateStr) return null;
  const parts = dateStr.split('/');
  if (parts.length !== 3) return null;
  const day = parseInt(parts[0], 10);
  const month = parseInt(parts[1], 10) - 1;
  let year = parseInt(parts[2], 10);
  if (year < 100) {
    year += (year <= 30) ? 2000 : 1900;
  }
  return new Date(year, month, day);
}

function formatLocalizedDate(dateStr) {
  const dateObj = parseReleaseDate(dateStr);
  if (!dateObj || isNaN(dateObj.getTime())) return dateStr || 'N/A';

  const localized = dateObj.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

  const now = new Date();
  let yearsDiff = now.getFullYear() - dateObj.getFullYear();
  const monthDiff = now.getMonth() - dateObj.getMonth();
  const dayDiff = now.getDate() - dateObj.getDate();

  if (monthDiff < 0 || (monthDiff === 0 && dayDiff < 0)) {
    yearsDiff--;
  }

  if (yearsDiff > 0) {
    return `${localized} (${yearsDiff} ${yearsDiff === 1 ? 'year' : 'years'} ago)`;
  } else if (yearsDiff === 0) {
    return `${localized} (this year)`;
  }
  return localized;
}

function formatRuntime(runtime) {
  if (!runtime) return 'N/A';
  const hrs = Math.floor(runtime / 60);
  const mins = runtime % 60;

  if (hrs > 0) {
    const hrText = hrs === 1 ? '1 hour' : `${hrs} hours`;
    const minText = mins > 0 ? (mins === 1 ? '1 minute' : `${mins} minutes`) : '';
    return minText ? `${hrText}, ${minText}` : hrText;
  }
  return `${runtime} ${runtime === 1 ? 'minute' : 'minutes'}`;
}

function App() {
  const [movies, setMovies] = useState([]);
  const [selectedMovie, setSelectedMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [error, setError] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    async function fetchMovies() {
      try {
        setLoading(true);
        const response = await fetch('/api/movies');
        if (!response.ok) {
          throw new Error(`Failed to fetch movies: ${response.statusText}`);
        }
        const payload = await response.json();
        setMovies(payload.data || []);
      } catch (err) {
        setError(err.message || 'Something went wrong.');
      } finally {
        setLoading(false);
      }
    }
    fetchMovies();
  }, []);

  const handleSelectMovie = async (id) => {
    try {
      setLoadingDetail(true);
      setError(null);
      const response = await fetch(`/api/movies/${id}`);
      if (!response.ok) {
        throw new Error(`Failed to load details: ${response.statusText}`);
      }
      const payload = await response.json();
      setSelectedMovie(payload.data);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message || 'Could not fetch details.');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleBackToList = () => {
    setSelectedMovie(null);
    setError(null);
  };

  const filteredMovies = movies.filter(movie =>
    movie.title && movie.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="brand-title">Movie Library</h1>

        {!selectedMovie && (
          <div className="search-wrapper">
            <input
              type="text"
              placeholder="Search movies by title..."
              className="search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        )}
      </header>

      {error && <div className="error-message">{error}</div>}

      {loading ? (
        <div className="loading-container">Loading catalog...</div>
      ) : selectedMovie ? (
        <div>
          <button className="back-button" onClick={handleBackToList}>
            ← Back to movies
          </button>

          {loadingDetail ? (
            <div className="loading-container">Loading details...</div>
          ) : (
            <article className="movie-detail-card">
              <h2 className="movie-hero-title">{selectedMovie.title}</h2>
              {selectedMovie.tagline && (
                <p className="movie-hero-tagline">{selectedMovie.tagline}</p>
              )}
              {selectedMovie.overview && (
                <p className="movie-hero-overview">{selectedMovie.overview}</p>
              )}

              <div className="movie-info-grid">
                <div className="info-item">
                  <span className="info-label">Movie ID</span>
                  <span className="info-value">{selectedMovie.id}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Original Title</span>
                  <span className="info-value">{selectedMovie.original_title || 'N/A'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Release Date</span>
                  <span className="info-value info-value-accent">
                    {formatLocalizedDate(selectedMovie.release_date)}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Runtime</span>
                  <span className="info-value">
                    {formatRuntime(selectedMovie.runtime)}
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Status</span>
                  <span className="info-value">{selectedMovie.status || 'Released'}</span>
                </div>

                <div className="info-item">
                  <span className="info-label">Vote Average</span>
                  <span className="info-value info-value-accent">
                    {selectedMovie.vote_average.toFixed(1)} / 10
                  </span>
                </div>

                <div className="info-item">
                  <span className="info-label">Vote Count</span>
                  <span className="info-value">
                    {selectedMovie.vote_count ? selectedMovie.vote_count.toLocaleString() : '0'}
                  </span>
                </div>
              </div>
            </article>
          )}
        </div>
      ) : (
        <>
          <div className="movie-grid">
            {filteredMovies.map((movie) => (
              <div
                key={movie.id}
                className="movie-card"
                onClick={() => handleSelectMovie(movie.id)}
              >
                <div>
                  <h3 className="movie-title">{movie.title}</h3>
                  <p className="movie-tagline">{movie.tagline || 'No tagline'}</p>
                </div>

                <span className="rating-text">
                  Rating: {movie.vote_average.toFixed(1)} / 10
                </span>
              </div>
            ))}
          </div>

          {filteredMovies.length === 0 && (
            <div className="loading-container">
              No movies found matching "{searchQuery}"
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default App;
