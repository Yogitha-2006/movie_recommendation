document.addEventListener('DOMContentLoaded', () => {
    const searchInput = document.getElementById('movie-input');
    const searchBtn = document.getElementById('search-btn');
    const autocompleteList = document.getElementById('autocomplete-list');
    const resultsSection = document.getElementById('results-section');
    const moviesGrid = document.getElementById('movies-grid');
    const errorMessage = document.getElementById('error-message');
    const cardTemplate = document.getElementById('movie-card-template');

    let allMovies = [];

    // Fetch all movie titles for autocomplete
    fetch('/api/movies')
        .then(res => res.json())
        .then(data => {
            if (data.movies) {
                allMovies = data.movies;
            }
        })
        .catch(err => console.error("Error fetching movie library:", err));

    let currentFocus;
    
    searchInput.addEventListener('input', function() {
        let val = this.value;
        closeAllLists();
        if (!val) { return false; }
        currentFocus = -1;
        
        autocompleteList.style.display = 'block';
        
        let matchCount = 0;
        for (let i = 0; i < allMovies.length; i++) {
            if (allMovies[i].toLowerCase().includes(val.toLowerCase()) && matchCount < 8) {
                let item = document.createElement('div');
                item.className = 'autocomplete-item';
                let startMatch = allMovies[i].toLowerCase().indexOf(val.toLowerCase());
                item.innerHTML = allMovies[i].substring(0, startMatch) + 
                                "<strong>" + allMovies[i].substring(startMatch, startMatch + val.length) + "</strong>" + 
                                allMovies[i].substring(startMatch + val.length);
                
                item.addEventListener('click', function() {
                    searchInput.value = allMovies[i];
                    closeAllLists();
                    fetchRecommendations();
                });
                autocompleteList.appendChild(item);
                matchCount++;
            }
        }
        
        if (matchCount === 0) {
            autocompleteList.style.display = 'none';
        }
    });

    searchInput.addEventListener('keydown', function(e) {
        let items = autocompleteList.getElementsByTagName('div');
        if (e.keyCode == 40) {
            currentFocus++;
            addActive(items);
        } else if (e.keyCode == 38) {
            currentFocus--;
            addActive(items);
        } else if (e.keyCode == 13) {
            e.preventDefault();
            if (currentFocus > -1) {
                if (items) items[currentFocus].click();
            } else {
                fetchRecommendations();
                closeAllLists();
            }
        }
    });

    function addActive(items) {
        if (!items) return false;
        removeActive(items);
        if (currentFocus >= items.length) currentFocus = 0;
        if (currentFocus < 0) currentFocus = (items.length - 1);
        items[currentFocus].classList.add("autocomplete-active");
        items[currentFocus].scrollIntoView({block: "nearest"});
    }

    function removeActive(items) {
        for (let i = 0; i < items.length; i++) {
            items[i].classList.remove("autocomplete-active");
        }
    }

    function closeAllLists() {
        autocompleteList.innerHTML = '';
        autocompleteList.style.display = 'none';
        currentFocus = -1;
    }

    document.addEventListener('click', function(e) {
        if (e.target !== searchInput) {
            closeAllLists();
        }
    });

    searchBtn.addEventListener('click', () => {
        fetchRecommendations();
    });

    function fetchRecommendations() {
        const title = searchInput.value.trim();
        if (!title) return;

        errorMessage.classList.add('hidden');
        resultsSection.classList.add('hidden');
        moviesGrid.innerHTML = '';
        searchBtn.disabled = true;
        searchBtn.textContent = 'Searching...';

        fetch('/api/recommend', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ title: title })
        })
        .then(res => {
            if (!res.ok) {
                if(res.status === 404) return res.json().then(e => { throw new Error(e.error) });
                throw new Error("Failed to get recommendations.");
            }
            return res.json();
        })
        .then(data => {
            if (data.error) throw new Error(data.error);
            displayRecommendations(data.recommendations);
        })
        .catch(err => {
            errorMessage.textContent = err.message;
            errorMessage.classList.remove('hidden');
        })
        .finally(() => {
            searchBtn.disabled = false;
            searchBtn.textContent = 'Recommend';
        });
    }

    function displayRecommendations(movies) {
        movies.forEach(movie => {
            const clone = cardTemplate.content.cloneNode(true);
            
            clone.querySelector('.movie-title').textContent = movie.title;
            clone.querySelector('.director-name').textContent = movie.director;
            clone.querySelector('.movie-description').textContent = movie.description;
            
            const genresContainer = clone.querySelector('.movie-genres');
            if (movie.genre) {
                const genres = movie.genre.split(' ');
                genres.forEach(g => {
                    const span = document.createElement('span');
                    span.className = 'genre-tag';
                    span.textContent = g;
                    genresContainer.appendChild(span);
                });
            }

            moviesGrid.appendChild(clone);
        });
        
        resultsSection.classList.remove('hidden');
        void resultsSection.offsetWidth; // Trigger reflow for animations
    }
});
