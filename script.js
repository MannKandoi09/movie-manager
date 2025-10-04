const movieForm = document.getElementById("movieForm");
const nameInput = document.getElementById("name");
const yearInput = document.getElementById("year");
const genreInput = document.getElementById("genre");
const ratingInput = document.getElementById("rating");
const posterInput = document.getElementById("poster");
const searchInput = document.getElementById("searchInput");
const genreFilter = document.getElementById("genreFilter");
const sortFilter = document.getElementById("sortFilter");
const themeToggle = document.getElementById("themeToggle");
const addBtn = document.getElementById("addBtn");
const updateBtn = document.getElementById("updateBtn");
const movieList = document.getElementById("movieList");

let movies = JSON.parse(localStorage.getItem("movies")) || [];
let editIndex = null;
let darkMode = true;

function displayMovies(filteredMovies = movies) {
  movieList.innerHTML = "";

  if (filteredMovies.length === 0) {
    movieList.innerHTML = `<p style="text-align:center;">No movies found 🎥</p>`;
    return;
  }

  filteredMovies.forEach((movie, index) => {
    const card = document.createElement("div");
    card.classList.add("movie-card");

    const posterSrc = movie.poster || "https://via.placeholder.com/250x300?text=No+Poster";

    card.innerHTML = `
      <img src="${posterSrc}" class="movie-poster" alt="Poster">
      <div class="movie-info">
        <h3>${movie.name}</h3>
        <p><strong>Year:</strong> ${movie.year}</p>
        <p><strong>Genre:</strong> ${movie.genre}</p>
        <p><strong>Rating:</strong> ⭐ ${movie.rating}/10</p>
      </div>
      <div class="card-actions">
        <button class="edit-btn" onclick="editMovie(${index})">Edit</button>
        <button class="delete-btn" onclick="deleteMovie(${index})">Delete</button>
      </div>
    `;
    movieList.appendChild(card);
  });
}

function updateGenreFilter() {
  const genres = ["all", ...new Set(movies.map(m => m.genre.toLowerCase()))];
  genreFilter.innerHTML = genres.map(g => `<option value="${g}">${g.toUpperCase()}</option>`).join("");
}

movieForm.addEventListener("submit", e => {
  e.preventDefault();

  const file = posterInput.files[0];
  const reader = new FileReader();

  reader.onloadend = () => {
    const movieData = {
      name: nameInput.value.trim(),
      year: parseInt(yearInput.value.trim()),
      genre: genreInput.value.trim(),
      rating: parseFloat(ratingInput.value.trim()),
      poster: reader.result || ""
    };

    if (editIndex === null) movies.push(movieData);
    else {
      movies[editIndex] = movieData;
      editIndex = null;
      addBtn.classList.remove("hidden");
      updateBtn.classList.add("hidden");
    }

    localStorage.setItem("movies", JSON.stringify(movies));
    movieForm.reset();
    displayMovies();
    updateGenreFilter();
  };

  if (file) reader.readAsDataURL(file);
  else reader.onloadend();
});

function editMovie(index) {
  const movie = movies[index];
  nameInput.value = movie.name;
  yearInput.value = movie.year;
  genreInput.value = movie.genre;
  ratingInput.value = movie.rating;
  editIndex = index;
  addBtn.classList.add("hidden");
  updateBtn.classList.remove("hidden");
}

updateBtn.addEventListener("click", () => {
  if (editIndex !== null) {
    movies[editIndex] = {
      name: nameInput.value.trim(),
      year: parseInt(yearInput.value.trim()),
      genre: genreInput.value.trim(),
      rating: parseFloat(ratingInput.value.trim()),
      poster: movies[editIndex].poster
    };

    localStorage.setItem("movies", JSON.stringify(movies));
    movieForm.reset();
    editIndex = null;
    addBtn.classList.remove("hidden");
    updateBtn.classList.add("hidden");
    displayMovies();
    updateGenreFilter();
  }
});

function deleteMovie(index) {
  if (confirm("Delete this movie?")) {
    movies.splice(index, 1);
    localStorage.setItem("movies", JSON.stringify(movies));
    displayMovies();
    updateGenreFilter();
  }
}

// ===== Search & Filter =====
searchInput.addEventListener("input", () => {
  const query = searchInput.value.toLowerCase();
  const filtered = movies.filter(m => m.name.toLowerCase().includes(query));
  displayMovies(filtered);
});

genreFilter.addEventListener("change", () => {
  const genre = genreFilter.value;
  if (genre === "all") displayMovies();
  else displayMovies(movies.filter(m => m.genre.toLowerCase() === genre));
});

// ===== Sort =====
sortFilter.addEventListener("change", () => {
  if (sortFilter.value === "rating") movies.sort((a, b) => b.rating - a.rating);
  else if (sortFilter.value === "year") movies.sort((a, b) => b.year - a.year);
  displayMovies();
});

// ===== Theme Toggle =====
themeToggle.addEventListener("click", () => {
  document.body.classList.toggle("light-mode");
  darkMode = !darkMode;
  themeToggle.textContent = darkMode ? "🌙 Dark Mode" : "☀️ Light Mode";
});

displayMovies();
updateGenreFilter();
