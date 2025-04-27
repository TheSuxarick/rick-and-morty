/**
 * Theme Handler
 * Handles theme switching and saving theme preference
 */

class ThemeHandler {
    constructor() {
        this.themeToggleBtn = document.getElementById('theme-toggle-btn');
        this.currentTheme = localStorage.getItem('theme') || 'light';
        
        // Initialize theme
        this.setTheme(this.currentTheme);
        
        // Add event listener for theme toggle button
        this.themeToggleBtn.addEventListener('click', () => {
            this.toggleTheme();
        });
    }
    
    /**
     * Set theme
     * @param {string} theme - Theme name (light or dark)
     */
    setTheme(theme) {
        document.body.className = `${theme}-theme`;
        localStorage.setItem('theme', theme);
        this.currentTheme = theme;
    }
    
    /**
     * Toggle between light and dark themes
     */
    toggleTheme() {
        const newTheme = this.currentTheme === 'light' ? 'dark' : 'light';
        this.setTheme(newTheme);
    }
}

// Initialize theme handler after DOM content loaded
document.addEventListener('DOMContentLoaded', () => {
    window.themeHandler = new ThemeHandler();
});