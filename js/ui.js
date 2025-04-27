/**
 * UI Handler
 * This file handles all UI interactions and rendering
 */

class RickAndMortyUI {
    constructor(api) {
        this.api = api;
        this.currentSection = 'characters';
        this.currentPage = 1;
        this.totalPages = 0;
        this.currentFilters = {};
        this.currentSearchTerm = '';
        
        // Initialize UI elements
        this.initializeUI();
        
        // Load initial data
        this.loadData();
    }
    
    /**
     * Initialize UI elements and event listeners
     */
    initializeUI() {
        // Navigation links
        document.querySelectorAll('.nav-links a').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                
                // Update active nav link
                document.querySelectorAll('.nav-links a').forEach(l => l.classList.remove('active'));
                e.target.classList.add('active');
                
                // Update current section and load data
                this.currentSection = e.target.dataset.section;
                this.currentPage = 1;
                this.currentFilters = {};
                this.currentSearchTerm = '';
                
                // Reset search input
                document.getElementById('search-input').value = '';
                
                // Update filters visibility
                this.updateFiltersVisibility();
                
                // Load data
                this.loadData();
            });
        });
        
        // Search form
        const searchBtn = document.getElementById('search-btn');
        const searchInput = document.getElementById('search-input');
        
        searchBtn.addEventListener('click', () => {
            this.currentSearchTerm = searchInput.value.trim();
            this.currentPage = 1;
            this.loadData();
        });
        
        searchInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.currentSearchTerm = searchInput.value.trim();
                this.currentPage = 1;
                this.loadData();
            }
        });
        
        // Filters
        document.getElementById('status-filter').addEventListener('change', (e) => {
            this.currentFilters.status = e.target.value;
            this.currentPage = 1;
            this.loadData();
        });
        
        document.getElementById('species-filter').addEventListener('change', (e) => {
            this.currentFilters.species = e.target.value;
            this.currentPage = 1;
            this.loadData();
        });
        
        document.getElementById('gender-filter').addEventListener('change', (e) => {
            this.currentFilters.gender = e.target.value;
            this.currentPage = 1;
            this.loadData();
        });
        
        // Initialize skeletons
        this.initSkeletons();
        
        // Show character filters by default
        this.updateFiltersVisibility();
    }
    
    /**
     * Update filters visibility based on current section
     */
    updateFiltersVisibility() {
        const characterFilters = document.getElementById('character-filters');
        
        // Only show character filters when on characters section
        if (this.currentSection === 'characters') {
            characterFilters.style.display = 'flex';
        } else {
            characterFilters.style.display = 'none';
        }
    }
    
    /**
     * Initialize skeleton loaders
     */
    initSkeletons() {
        const skeletonContainer = document.getElementById('skeleton-container');
        
        // Create 8 skeleton cards
        for (let i = 0; i < 8; i++) {
            const skeletonCard = document.createElement('div');
            skeletonCard.className = 'skeleton-card';
            
            skeletonCard.innerHTML = `
                <div class="skeleton skeleton-image"></div>
                <div class="skeleton skeleton-title"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-text"></div>
                <div class="skeleton skeleton-button"></div>
            `;
            
            skeletonContainer.appendChild(skeletonCard);
        }
    }
    
    /**
     * Load data based on current section and filters
     */
    async loadData() {
        let data;
        const filters = this.currentSearchTerm ? { name: this.currentSearchTerm, ...this.currentFilters } : this.currentFilters;
        
        // Get data based on current section
        if (this.currentSection === 'characters') {
            data = await this.api.getCharacters(filters, this.currentPage);
        } else if (this.currentSection === 'locations') {
            data = await this.api.getLocations(filters, this.currentPage);
        } else if (this.currentSection === 'episodes') {
            data = await this.api.getEpisodes(filters, this.currentPage);
        }
        
        // Update results count and pagination
        if (data && !data.error) {
            this.updateResultsCount(data.info?.count || 0);
            this.renderItems(data.results || []);
            this.updatePagination(data.info);
        } else {
            this.renderError(data?.error || 'No results found');
        }
    }
    
    /**
     * Update results count
     * @param {number} count - Number of results
     */
    updateResultsCount(count) {
        const resultsCount = document.getElementById('results-count');
        resultsCount.textContent = `${count} results found`;
    }
    
    /**
     * Render items in the results container
     * @param {Array} items - Items to render
     */
    renderItems(items) {
        const resultsContainer = document.getElementById('results');
        resultsContainer.innerHTML = '';
        
        if (items.length === 0) {
            this.renderError('No results found');
            return;
        }
        
        items.forEach(item => {
            if (this.currentSection === 'characters') {
                resultsContainer.appendChild(this.createCharacterCard(item));
            } else if (this.currentSection === 'locations') {
                resultsContainer.appendChild(this.createLocationCard(item));
            } else if (this.currentSection === 'episodes') {
                resultsContainer.appendChild(this.createEpisodeCard(item));
            }
        });
    }
    
    /**
     * Create a character card
     * @param {Object} character - Character data
     * @returns {HTMLElement} Character card element
     */
    createCharacterCard(character) {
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
                <p class="card-info">
                    <strong>Origin:</strong> ${character.origin.name}
                </p>
                <p class="card-info">
                    <strong>Location:</strong> ${character.location.name}
                </p>
                <a href="pages/character.html?id=${character.id}" class="card-link">View Details</a>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Create a location card
     * @param {Object} location - Location data
     * @returns {HTMLElement} Location card element
     */
    createLocationCard(location) {
        const card = document.createElement('div');
        card.className = 'card';
        
        card.innerHTML = `
            <div class="card-content">
                <h3 class="card-title">${location.name}</h3>
                <p class="card-info">
                    <strong>Type:</strong> ${location.type}
                </p>
                <p class="card-info">
                    <strong>Dimension:</strong> ${location.dimension}
                </p>
                <p class="card-info">
                    <strong>Residents:</strong> ${location.residents.length}
                </p>
                <a href="pages/location.html?id=${location.id}" class="card-link">View Details</a>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Create an episode card
     * @param {Object} episode - Episode data
     * @returns {HTMLElement} Episode card element
     */
    createEpisodeCard(episode) {
        const card = document.createElement('div');
        card.className = 'card';
        
        card.innerHTML = `
            <div class="card-content">
                <h3 class="card-title">${episode.name}</h3>
                <p class="card-info">
                    <strong>Episode:</strong> ${episode.episode}
                </p>
                <p class="card-info">
                    <strong>Air Date:</strong> ${episode.air_date}
                </p>
                <p class="card-info">
                    <strong>Characters:</strong> ${episode.characters.length}
                </p>
                <a href="pages/episode.html?id=${episode.id}" class="card-link">View Details</a>
            </div>
        `;
        
        return card;
    }
    
    /**
     * Render error message
     * @param {string} message - Error message
     */
    renderError(message) {
        const resultsContainer = document.getElementById('results');
        resultsContainer.innerHTML = `
            <div class="error-message">
                <p>${message}</p>
                <button class="retry-button" onclick="ui.loadData()">Try Again</button>
            </div>
        `;
    }
    
    /**
     * Update pagination
     * @param {Object} info - Pagination info
     */
    updatePagination(info) {
        const paginationContainer = document.getElementById('pagination');
        paginationContainer.innerHTML = '';
        
        if (!info || !info.pages) {
            return;
        }
        
        this.totalPages = info.pages;
        
        // Create previous button
        const prevButton = document.createElement('button');
        prevButton.textContent = 'Previous';
        prevButton.disabled = this.currentPage === 1;
        prevButton.addEventListener('click', () => {
            if (this.currentPage > 1) {
                this.currentPage--;
                this.loadData();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
        paginationContainer.appendChild(prevButton);
        
        // Create page buttons
        const createPageButton = (page) => {
            const button = document.createElement('button');
            button.textContent = page;
            button.classList.toggle('active', page === this.currentPage);
            button.addEventListener('click', () => {
                this.currentPage = page;
                this.loadData();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            });
            return button;
        };
        
        // Logic for page buttons to show (max 5 buttons)
        let startPage = Math.max(1, this.currentPage - 2);
        let endPage = Math.min(this.totalPages, startPage + 4);
        
        if (endPage - startPage < 4) {
            startPage = Math.max(1, endPage - 4);
        }
        
        // First page
        if (startPage > 1) {
            paginationContainer.appendChild(createPageButton(1));
            
            if (startPage > 2) {
                const ellipsis = document.createElement('span');
                ellipsis.textContent = '...';
                ellipsis.className = 'pagination-ellipsis';
                paginationContainer.appendChild(ellipsis);
            }
        }
        
        // Page numbers
        for (let i = startPage; i <= endPage; i++) {
            paginationContainer.appendChild(createPageButton(i));
        }
        
        // Last page
        if (endPage < this.totalPages) {
            if (endPage < this.totalPages - 1) {
                const ellipsis = document.createElement('span');
                ellipsis.textContent = '...';
                ellipsis.className = 'pagination-ellipsis';
                paginationContainer.appendChild(ellipsis);
            }
            
            paginationContainer.appendChild(createPageButton(this.totalPages));
        }
        
        // Create next button
        const nextButton = document.createElement('button');
        nextButton.textContent = 'Next';
        nextButton.disabled = this.currentPage === this.totalPages;
        nextButton.addEventListener('click', () => {
            if (this.currentPage < this.totalPages) {
                this.currentPage++;
                this.loadData();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
        });
        paginationContainer.appendChild(nextButton);
    }
}

// Initialize UI after DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
    window.ui = new RickAndMortyUI(api);
});