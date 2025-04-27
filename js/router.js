/**
 * Router Handler
 * Handles client-side routing for single page application
 */

class Router {
    constructor() {
        this.routes = {};
        
        // Handle browser back/forward navigation
        window.addEventListener('popstate', () => {
            this.handleRoute();
        });
        
        // Handle initial route
        window.addEventListener('DOMContentLoaded', () => {
            this.handleRoute();
        });
    }
    
    /**
     * Add a route
     * @param {string} path - Route path
     * @param {Function} handler - Route handler function
     */
    addRoute(path, handler) {
        this.routes[path] = handler;
    }
    
    /**
     * Navigate to a route
     * @param {string} path - Route path
     * @param {Object} state - State to pass to the history API
     */
    navigate(path, state = {}) {
        window.history.pushState(state, '', path);
        this.handleRoute();
    }
    
    /**
     * Get URL parameters
     * @returns {Object} URL parameters
     */
    getParams() {
        const queryString = window.location.search;
        const urlParams = new URLSearchParams(queryString);
        const params = {};
        
        for (const [key, value] of urlParams.entries()) {
            params[key] = value;
        }
        
        return params;
    }
    
    /**
     * Handle current route
     */
    handleRoute() {
        const path = window.location.pathname;
        const params = this.getParams();
        
        // Get the page name from the path
        const pageName = path.split('/').pop();
        
        // Find matching route handler
        let handler = null;
        for (const routePath in this.routes) {
            if (path.includes(routePath) || pageName.includes(routePath)) {
                handler = this.routes[routePath];
                break;
            }
        }
        
        // Use fallback if no handler found
        if (!handler) {
            handler = this.routes['*'];
        }
        
        if (handler) {
            handler(params);
        }
    }
}

// Initialize router
const router = new Router();

// Helper function to determine which page we're on
function getCurrentPage() {
    const path = window.location.pathname;
    if (path.includes('character.html')) return 'character';
    if (path.includes('location.html')) return 'location';
    if (path.includes('episode.html')) return 'episode';
    return 'index';
}

// Handle route based on current page
document.addEventListener('DOMContentLoaded', () => {
    const currentPage = getCurrentPage();
    
    if (currentPage === 'character') {
        router.addRoute('character.html', (params) => {
            if (params.id) {
                loadCharacterDetails(params.id);
            }
        });
    }
    else if (currentPage === 'location') {
        router.addRoute('location.html', (params) => {
            if (params.id) {
                loadLocationDetails(params.id);
            }
        });
    }
    else if (currentPage === 'episode') {
        router.addRoute('episode.html', (params) => {
            if (params.id) {
                loadEpisodeDetails(params.id);
            }
        });
    }
    
    // Fallback route
    router.addRoute('*', () => {
        console.error('Page not found');
    });
    
    // Handle the current route
    router.handleRoute();
});

// Detail page loaders
async function loadCharacterDetails(id) {
    const characterData = await api.getCharacterById(id);
    renderCharacterDetails(characterData);
}

async function loadLocationDetails(id) {
    const locationData = await api.getLocationById(id);
    renderLocationDetails(locationData);
}

async function loadEpisodeDetails(id) {
    const episodeData = await api.getEpisodeById(id);
    renderEpisodeDetails(episodeData);
}

// Detail page renderers
function renderCharacterDetails(character) {
    if (!character || character.error) {
        document.getElementById('character-details').innerHTML = `
            <div class="error-message">
                <p>Character not found</p>
                <button onclick="window.location.href='/'">Back to Home</button>
            </div>
        `;
        return;
    }
    
    document.getElementById('character-details').innerHTML = `
        <div class="character-card">
            <img src="${character.image}" alt="${character.name}" class="character-image">
            <div class="character-info">
                <h1>${character.name}</h1>
                <p>
                    <span class="status-indicator status-${character.status.toLowerCase()}"></span>
                    ${character.status} - ${character.species}
                </p>
                <p><strong>Gender:</strong> ${character.gender}</p>
                <p><strong>Origin:</strong> ${character.origin.name}</p>
                <p><strong>Location:</strong> ${character.location.name}</p>
                <button id="ai-info-btn" class="ai-button">Get AI Description</button>
                <div id="ai-description" class="ai-description hidden"></div>
            </div>
        </div>
        <div class="episode-list">
            <h2>Episodes</h2>
            <ul id="episode-list"></ul>
        </div>
    `;
    
    // Add event listener for AI description button
    document.getElementById('ai-info-btn').addEventListener('click', () => {
        getAIDescription(character);
    });
    
    // Load episodes
    loadEpisodesList(character.episode);
}

function renderLocationDetails(location) {
    if (!location || location.error) {
        document.getElementById('location-details').innerHTML = `
            <div class="error-message">
                <p>Location not found</p>
                <button onclick="window.location.href='/'">Back to Home</button>
            </div>
        `;
        return;
    }
    
    document.getElementById('location-details').innerHTML = `
        <div class="location-card">
            <div class="location-info">
                <h1>${location.name}</h1>
                <p><strong>Type:</strong> ${location.type}</p>
                <p><strong>Dimension:</strong> ${location.dimension}</p>
                <button id="ai-info-btn" class="ai-button">Get AI Description</button>
                <div id="ai-description" class="ai-description hidden"></div>
            </div>
        </div>
        <div class="residents-list">
            <h2>Residents</h2>
            <div id="residents-grid" class="results-container"></div>
        </div>
    `;
    
    // Add event listener for AI description button
    document.getElementById('ai-info-btn').addEventListener('click', () => {
        getAIDescription(location);
    });
    
    // Load residents
    loadResidentsList(location.residents);
}

function renderEpisodeDetails(episode) {
    if (!episode || episode.error) {
        document.getElementById('episode-details').innerHTML = `
            <div class="error-message">
                <p>Episode not found</p>
                <button onclick="window.location.href='/'">Back to Home</button>
            </div>
        `;
        return;
    }
    
    document.getElementById('episode-details').innerHTML = `
        <div class="episode-card">
            <div class="episode-info">
                <h1>${episode.name}</h1>
                <p><strong>Episode:</strong> ${episode.episode}</p>
                <p><strong>Air Date:</strong> ${episode.air_date}</p>
                <button id="ai-info-btn" class="ai-button">Get AI Description</button>
                <div id="ai-description" class="ai-description hidden"></div>
            </div>
        </div>
        <div class="characters-list">
            <h2>Characters</h2>
            <div id="characters-grid" class="results-container"></div>
        </div>
    `;
    
    // Add event listener for AI description button
    document.getElementById('ai-info-btn').addEventListener('click', () => {
        getAIDescription(episode);
    });
    
    // Load characters
    loadCharactersList(episode.characters);
}

// Helper functions for loading related items
async function loadEpisodesList(episodes) {
    const episodeList = document.getElementById('episode-list');
    episodeList.innerHTML = '<p>Loading episodes...</p>';
    
    try {
        // Extract episode IDs from URLs
        const episodeIds = episodes.map(url => url.split('/').pop());
        
        // Fetch each episode
        const episodePromises = episodeIds.map(id => api.getEpisodeById(id));
        const episodeData = await Promise.all(episodePromises);
        
        // Render episodes
        episodeList.innerHTML = '';
        episodeData.forEach(episode => {
            const li = document.createElement('li');
            li.innerHTML = `
                <a href="episode.html?id=${episode.id}">
                    ${episode.episode} - ${episode.name}
                </a>
            `;
            episodeList.appendChild(li);
        });
    } catch (error) {
        episodeList.innerHTML = '<p>Failed to load episodes</p>';
    }
}

async function loadResidentsList(residents) {
    const residentsGrid = document.getElementById('residents-grid');
    residentsGrid.innerHTML = '<p>Loading residents...</p>';
    
    if (residents.length === 0) {
        residentsGrid.innerHTML = '<p>No residents found</p>';
        return;
    }
    
    try {
        // Extract resident IDs from URLs
        const residentIds = residents.map(url => url.split('/').pop());
        
        // Fetch each resident (only first 20 to avoid too many requests)
        const residentsToLoad = residentIds.slice(0, 20);
        const residentPromises = residentsToLoad.map(id => api.getCharacterById(id));
        const residentData = await Promise.all(residentPromises);
        
        // Render residents
        residentsGrid.innerHTML = '';
        residentData.forEach(resident => {
            residentsGrid.appendChild(createCharacterCard(resident));
        });
        
        // Add note if there are more residents
        if (residentIds.length > 20) {
            const note = document.createElement('p');
            note.className = 'more-note';
            note.textContent = `Showing 20 of ${residentIds.length} residents`;
            residentsGrid.appendChild(note);
        }
    } catch (error) {
        residentsGrid.innerHTML = '<p>Failed to load residents</p>';
    }
}

async function loadCharactersList(characters) {
    const charactersGrid = document.getElementById('characters-grid');
    charactersGrid.innerHTML = '<p>Loading characters...</p>';
    
    try {
        // Extract character IDs from URLs
        const characterIds = characters.map(url => url.split('/').pop());
        
        // Fetch each character (only first 20 to avoid too many requests)
        const charactersToLoad = characterIds.slice(0, 20);
        const characterPromises = charactersToLoad.map(id => api.getCharacterById(id));
        const characterData = await Promise.all(characterPromises);
        
        // Render characters
        charactersGrid.innerHTML = '';
        characterData.forEach(character => {
            charactersGrid.appendChild(createCharacterCard(character));
        });
        
        // Add note if there are more characters
        if (characterIds.length > 20) {
            const note = document.createElement('p');
            note.className = 'more-note';
            note.textContent = `Showing 20 of ${characterIds.length} characters`;
            charactersGrid.appendChild(note);
        }
    } catch (error) {
        charactersGrid.innerHTML = '<p>Failed to load characters</p>';
    }
}

// Helper function to create character card in detail pages
function createCharacterCard(character) {
    const card = document.createElement('div');
    card.className = 'card';
    
    // Get status class
    const statusClass = character.status ? 
        `status-${character.status.toLowerCase()}` : 'status-unknown';
    
    card.innerHTML = `
        <img src="${character.image}" alt="${character.name}" class="card-image">
        <div class="card-content">
            <h3 class="card-title">${character.name}</h3>
            <p class="card-info">
                <span class="status-indicator ${statusClass}"></span>
                ${character.status} - ${character.species}
            </p>
            <a href="character.html?id=${character.id}" class="card-link">View Details</a>
        </div>
    `;
    
    return card;
}