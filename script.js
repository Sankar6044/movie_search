document.addEventListener('DOMContentLoaded', () => {
    initThemeToggle();
    initSearch();
    initSpaceBackground();
    initCard3DEffect();
});

// Theme Toggle
function initThemeToggle() {
    const themeBtn = document.getElementById('theme-toggle');
    const iconSun = document.querySelector('.icon-sun');
    const iconMoon = document.querySelector('.icon-moon');
    const root = document.documentElement;
    
    let isLight = false;

    themeBtn.addEventListener('click', () => {
        isLight = !isLight;
        
        if (isLight) {
            root.setAttribute('data-theme', 'light');
            iconSun.style.display = 'none';
            iconMoon.style.display = 'block';
        } else {
            root.removeAttribute('data-theme');
            iconMoon.style.display = 'none';
            iconSun.style.display = 'block';
        }
    });
}

// Search interactions and mock loading
function initSearch() {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const suggestionsBox = document.getElementById('search-suggestions');
    const movieGrid = document.getElementById('movie-grid');
    const loader = document.getElementById('loader');

    const mockSuggestions = [
        "Blade Runner 2049",
        "Interstellar",
        "The Matrix",
        "Dune",
        "Gravity"
    ];

    // Show suggestions on input
    searchInput.addEventListener('input', (e) => {
        const val = e.target.value.trim().toLowerCase();
        
        if (val.length > 0) {
            const matches = mockSuggestions.filter(s => s.toLowerCase().includes(val));
            
            if (matches.length > 0) {
                suggestionsBox.innerHTML = '';
                matches.forEach(match => {
                    const div = document.createElement('div');
                    div.className = 'suggestion-item';
                    div.textContent = match;
                    div.addEventListener('click', () => {
                        searchInput.value = match;
                        suggestionsBox.classList.add('hidden');
                        performSearch();
                    });
                    suggestionsBox.appendChild(div);
                });
                suggestionsBox.classList.remove('hidden');
            } else {
                suggestionsBox.classList.add('hidden');
            }
        } else {
            suggestionsBox.classList.add('hidden');
        }
    });

    // Hide suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-container')) {
            suggestionsBox.classList.add('hidden');
        }
    });

    // Handle search button
    searchBtn.addEventListener('click', performSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    function performSearch() {
        if (!searchInput.value.trim()) return;
        
        suggestionsBox.classList.add('hidden');
        movieGrid.classList.add('hidden');
        loader.classList.remove('hidden');

        // Simulate network request
        setTimeout(() => {
            loader.classList.add('hidden');
            movieGrid.classList.remove('hidden');
            // Mock re-arranging the grid slightly to look like new results
            Array.from(movieGrid.children).forEach(card => {
                card.style.animation = 'none';
                card.offsetHeight; /* trigger reflow */
                card.style.animation = null; 
            });
        }, 2000);
    }
}

// 3D Card tilt effect on mouse move
function initCard3DEffect() {
    const cards = document.querySelectorAll('.movie-card');

    cards.forEach(card => {
        card.addEventListener('mousemove', (e) => {
            // Disable native float animation temporarily
            card.classList.remove('floating');
            
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left; // x position within the element.
            const y = e.clientY - rect.top;  // y position within the element.
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = ((y - centerY) / centerY) * -10;
            const rotateY = ((x - centerX) / centerX) * 10;

            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale3d(1.05, 1.05, 1.05) translateY(-10px)`;
        });

        card.addEventListener('mouseleave', () => {
            card.style.transform = '';
            // Re-enable native float animation
            setTimeout(() => {
                card.classList.add('floating');
            }, 500); // Wait for transition to finish
        });
    });
}

// Particle Background
function initSpaceBackground() {
    const canvas = document.getElementById('space-canvas');
    const ctx = canvas.getContext('2d');
    
    let width, height;
    let particles = [];

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.size = Math.random() * 2;
            this.baseX = this.x;
            this.baseY = this.y;
            this.density = (Math.random() * 30) + 1;
            this.speed = Math.random() * 0.2 + 0.05;
            
            // For glowing effect
            this.color = Math.random() > 0.8 ? '#00f3ff' : 
                         Math.random() > 0.8 ? '#b500ff' : '#ffffff';
        }

        update() {
            // Slow upward drift
            this.y -= this.speed;
            
            // Wrap around
            if (this.y < 0) {
                this.y = height;
                this.x = Math.random() * width;
            }
        }

        draw() {
            ctx.fillStyle = this.color;
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
            ctx.closePath();
            
            // Add glow for larger particles
            if (this.size > 1.5) {
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
            } else {
                ctx.shadowBlur = 0;
            }
            
            ctx.fill();
        }
    }

    function init() {
        particles = [];
        const numParticles = Math.floor((width * height) / 8000); // Density based on screen size
        for (let i = 0; i < numParticles; i++) {
            particles.push(new Particle());
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);
        
        // Use composite operation to blend themes better
        const isLight = document.documentElement.getAttribute('data-theme') === 'light';
        ctx.globalAlpha = isLight ? 0.3 : 0.8;

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }
        
        requestAnimationFrame(animate);
    }

    init();
    animate();
}
