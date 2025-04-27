/**
 * Rick and Morty API Handler
 * This file handles all API requests to our backend proxy
 */

class RickAndMortyAPI {
    constructor() {
        // Base API URL
        this.apiBaseUrl = "https://rickandmortyapi.com/api";
        // Server URL (in production, this would be your server endpoint)
        this.serverUrl = window.location.origin;
    }

    /**
     * Make a request to the Rick and Morty API through our "proxy"
     * @param {string} endpoint - API endpoint
     * @param {Object} params - Query parameters
     * @returns {Promise} Response data
     */
    async makeRequest(endpoint, params = {}) {
        // Show loader when making requests
        const skeletonContainer = document.getElementById('skeleton-container');
        const resultsContainer = document.getElementById('results');
        
        if (skeletonContainer) {
            skeletonContainer.style.display = 'grid';
        }
        
        if (resultsContainer) {
            resultsContainer.style.display = 'none';
        }
        
        try {
            // Build query string from params
            const queryString = Object.keys(params)
                .filter(key => params[key] !== null && params[key] !== undefined && params[key] !== '')
                .map(key => `${encodeURIComponent(key)}=${encodeURIComponent(params[key])}`)
                .join('&');
            
            // In a real environment, we would make a request to our backend
            // For demonstration purposes, we're making the request directly
            // This simulates a server-side request by adding a small delay
            await new Promise(resolve => setTimeout(resolve, 300));
            
            const response = await fetch(`${this.apiBaseUrl}/${endpoint}${queryString ? `?${queryString}` : ''}`);
            
            if (!response.ok) {
                throw new Error(`API error: ${response.status}`);
            }
            
            return await response.json();
        } catch (error) {
            console.error("API request failed:", error);
            return { error: error.message };
        } finally {
            // Hide loader after request completes
            setTimeout(() => {
                if (skeletonContainer) {
                    skeletonContainer.style.display = 'none';
                }
                
                if (resultsContainer) {
                    resultsContainer.style.display = 'grid';
                }
            }, 700); // Short delay to prevent flashing
        }
    }

    /**
     * Get characters with optional filters
     * @param {Object} filters - Filter options
     * @param {number} page - Page number
     * @returns {Promise} Character data
     */
    async getCharacters(filters = {}, page = 1) {
        // Add page to filters
        const params = { ...filters, page };
        return this.makeRequest('character', params);
    }

    /**
     * Get a specific character by ID
     * @param {number} id - Character ID
     * @returns {Promise} Character data
     */
    async getCharacterById(id) {
        return this.makeRequest(`character/${id}`);
    }

    /**
     * Get locations with optional filters
     * @param {Object} filters - Filter options
     * @param {number} page - Page number
     * @returns {Promise} Location data
     */
    async getLocations(filters = {}, page = 1) {
        const params = { ...filters, page };
        return this.makeRequest('location', params);
    }

    /**
     * Get a specific location by ID
     * @param {number} id - Location ID
     * @returns {Promise} Location data
     */
    async getLocationById(id) {
        return this.makeRequest(`location/${id}`);
    }

    /**
     * Get episodes with optional filters
     * @param {Object} filters - Filter options
     * @param {number} page - Page number
     * @returns {Promise} Episode data
     */
    async getEpisodes(filters = {}, page = 1) {
        const params = { ...filters, page };
        return this.makeRequest('episode', params);
    }

    /**
     * Get a specific episode by ID
     * @param {number} id - Episode ID
     * @returns {Promise} Episode data
     */
    async getEpisodeById(id) {
        return this.makeRequest(`episode/${id}`);
    }

    /**
     * Search for items based on name
     * @param {string} type - Type of item (character, location, episode)
     * @param {string} name - Name to search for
     * @param {Object} filters - Additional filters
     * @param {number} page - Page number
     * @returns {Promise} Search results
     */
    async search(type, name, filters = {}, page = 1) {
        if (!['character', 'location', 'episode'].includes(type)) {
            throw new Error("Invalid search type");
        }

        const params = { name, ...filters, page };
        return this.makeRequest(type, params);
    }
    
    /**
     * Get multiple entities by IDs
     * @param {string} type - Type of entity (character, location, episode)
     * @param {Array} ids - Array of IDs
     * @returns {Promise} Entity data
     */
    async getMultipleById(type, ids) {
        if (!['character', 'location', 'episode'].includes(type)) {
            throw new Error("Invalid entity type");
        }
        
        if (!ids || ids.length === 0) {
            return [];
        }
        
        // Single ID case
        if (ids.length === 1) {
            return [await this.makeRequest(`${type}/${ids[0]}`)];
        }
        
        // Multiple IDs case
        return this.makeRequest(`${type}/${ids.join(',')}`);
    }
}

// Create a global instance of the API
const api = new RickAndMortyAPI();