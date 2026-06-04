// Register ScrollTrigger
gsap.registerPlugin(ScrollTrigger);

// Same-page contact scroll (footer #contact on every page)
document.addEventListener('click', function (e) {
    var target = e.target;
    if (!target || !target.closest) return;
    var link = target.closest('a[href="/#contact"], a[href="#contact"]');
    if (!link) return;
    var href = link.getAttribute('href');
    if (href !== '/#contact' && href !== '#contact') return;
    var contact = document.getElementById('contact');
    if (!contact) return;
    e.preventDefault();
    contact.scrollIntoView({ behavior: 'smooth', block: 'start' });
}, false);

// Master Slider handles hero section
document.addEventListener('DOMContentLoaded', function() {
    // Master Slider is now handling the hero section
    // Master Slider handles all hero animations
});

// Navbar scroll effect
let lastScroll = 0;
window.addEventListener('scroll', () => {
    const navbar = document.getElementById('navbar');
    const currentScroll = window.pageYOffset;
    
    if (currentScroll > 50) {
        navbar.classList.add('scrolled');
    } else {
        navbar.classList.remove('scrolled');
    }
    
    lastScroll = currentScroll;
});

// Sticky Navigation Background Detection - Generic
function detectLightBackground() {
    const stickyNav = document.querySelector('.sticky-nav');
    if (!stickyNav) return;
    
    // Get the current scroll position
    const scrollY = window.pageYOffset;
    const windowHeight = window.innerHeight;
    
    // Find the section that's currently in view
    const sections = document.querySelectorAll('section, .main-section, .content-section');
    let currentSection = null;
    let isOverSlider = false;
    
    sections.forEach(section => {
        const rect = section.getBoundingClientRect();
        const sectionTop = rect.top + scrollY;
        const sectionBottom = sectionTop + rect.height;
        
        // Check if section is in view (at least 50% visible)
        if (scrollY + windowHeight * 0.5 >= sectionTop && scrollY + windowHeight * 0.5 <= sectionBottom) {
            currentSection = section;
            
            // Check if this section contains a slider
            const hasSlider = section.querySelector('.hero-slider, .slider, .carousel, .owl-carousel');
            if (hasSlider) {
                isOverSlider = true;
            }
        }
    });
    
    // Remove all background classes first
    stickyNav.classList.remove('sticky-nav-light-bg', 'sticky-nav-over-slider');
    
    // Check if current section has light-theme class
    if (currentSection) {
        const hasLightTheme = currentSection.classList.contains('light-theme');
        
        if (hasLightTheme) {
            stickyNav.classList.add('sticky-nav-light-bg');
        } else if (isOverSlider) {
            stickyNav.classList.add('sticky-nav-over-slider');
        }
    }
}

// Run detection on scroll and initial load
window.addEventListener('scroll', detectLightBackground);
window.addEventListener('load', detectLightBackground);

// Smooth Scroll for navigation using native browser API
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const targetPosition = target.offsetTop - 80;
            
            // Use native smooth scrolling
            window.scrollTo({
                top: targetPosition,
                behavior: 'smooth'
            });
        }
    });
});

// Professional Hero Timeline
const heroTimeline = gsap.timeline({ delay: 0.3 });

heroTimeline
    .from('.hero-title', {
    opacity: 0,
    y: 30,
        duration: 0.8,
        ease: 'power2.out'
    })
    .from('.hero-subtitle', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.out'
    }, "-=0.4")
    .from('.hero-content .d-flex', {
        opacity: 0,
        y: 20,
        duration: 0.6,
        ease: 'power2.out'
    }, "-=0.3");

// Subtle parallax for background elements only
gsap.utils.toArray('.stats-showcase-section::after, .news-section::after').forEach((element, index) => {
    gsap.to(element, {
        y: -20,
        ease: "none",
        scrollTrigger: {
            trigger: element,
            start: "top bottom",
            end: "bottom top",
            scrub: 1
        }
    });
});

// Professional Text Filling Effect
function animateTitle(selector) {
    const titles = document.querySelectorAll(selector);
    
    titles.forEach(title => {
        // Simple fade in with slight upward movement
        gsap.fromTo(title,
            { 
                opacity: 0,
                y: 30
            },
            {
                opacity: 1,
                y: 0,
                duration: 0.8,
                ease: 'power2.out',
                scrollTrigger: {
                    trigger: title,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            }
        );
    });
}

// Apply text animation to section titles
animateTitle('.section-title');

// Stats showcase animations
gsap.utils.toArray('.showcase-stat-item').forEach((item, index) => {
    gsap.fromTo(item, 
        { opacity: 0, y: 30 },
        {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.showcase-stats-grid',
                start: 'top 85%',
                toggleActions: 'play none none none'
            },
            delay: index * 0.1
        }
    );
});

// Stats showcase cards animation
gsap.utils.toArray('.stat-showcase-card').forEach((card, index) => {
    gsap.fromTo(card,
        { opacity: 0, y: 50, scale: 0.95 },
        {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.stats-showcase-section',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            delay: index * 0.2
        }
    );
});

// Stats showcase left content animation
gsap.fromTo('.stats-showcase-left',
    { opacity: 0, x: -50 },
    {
        opacity: 1,
        x: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.stats-showcase-section',
            start: 'top 80%',
            toggleActions: 'play none none none'
        }
    }
);


// GSAP Platform Cards Animation with ScrollTrigger - Earlier version
// Set initial state for all platform cards
gsap.set('.platform-card-wrapper', {
        opacity: 0,
    y: 100,
    scale: 0.8
    });
    
// Individual card reveal animations - one by one on scroll
document.querySelectorAll('.platform-card-wrapper').forEach((wrapper, index) => {
    gsap.to(wrapper, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration: 1.2,
        ease: "power3.out",
        scrollTrigger: {
            trigger: wrapper,
            start: "top 85%",
            end: "bottom 15%",
            toggleActions: "play none none reverse",
            scrub: false
        }
    });
    
    // Individual wrapper hover animations - GSAP only for this section
    gsap.set(wrapper, { transformOrigin: "center center" });
    
    wrapper.addEventListener('mouseenter', () => {
        gsap.to(wrapper, {
            scale: 1.05,
            y: -10,
            duration: 0.4,
            ease: "power2.out"
        });
    });
    
    wrapper.addEventListener('mouseleave', () => {
        gsap.to(wrapper, {
            scale: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out"
        });
    });
});

// Platform Integration Value Animation - Similar to platform-card-wrapper
gsap.set('.platform-integration-value', {
    opacity: 0,
    y: 100,
    scale: 0.8
});

gsap.to('.platform-integration-value', {
                opacity: 1,
                y: 0,
    scale: 1,
    duration: 1.2,
    ease: "power3.out",
                scrollTrigger: {
        trigger: '.platform-integration-value',
        start: "top 85%",
        end: "bottom 15%",
        toggleActions: "play none none reverse",
        scrub: false
    }
});

// Callout box large hover effect - similar to platform-card-wrapper
const calloutBoxLarge = document.querySelector('.callout-box-large');
if (calloutBoxLarge) {
    gsap.set(calloutBoxLarge, { transformOrigin: "center center" });
    
    calloutBoxLarge.addEventListener('mouseenter', () => {
        gsap.to(calloutBoxLarge, {
                scale: 1.02,
            y: -5,
                duration: 0.4,
            ease: "power2.out"
        });
    });
    
    calloutBoxLarge.addEventListener('mouseleave', () => {
        gsap.to(calloutBoxLarge, {
            scale: 1,
            y: 0,
            duration: 0.4,
            ease: "power2.out"
        });
    });
}

// Diff items animation with stagger
gsap.utils.toArray('.diff-item').forEach((item, index) => {
    gsap.fromTo(item,
        { opacity: 0, y: 30, scale: 0.9 },
        {
            opacity: 1,
            y: 0,
                scale: 1,
            duration: 0.6,
            ease: "power2.out",
            scrollTrigger: {
                trigger: '.platform-integration-value',
                start: "top 80%",
                toggleActions: "play none none none"
            },
            delay: index * 0.1
        }
    );
});

// Professional Service Cards Animation
gsap.utils.toArray('.service-card').forEach((card, index) => {
    // Simple, professional entrance animation
    gsap.fromTo(card,
        { opacity: 0, y: 30 },
        {
            opacity: 1,
            y: 0,
            duration: 0.6,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.services-section',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            delay: index * 0.1
        }
    );
    
    // Professional hover effects - subtle and corporate
    // Only apply hover effect when not hovering over badge links
    card.addEventListener('mouseenter', (e) => {
        // Check if the hover is on a badge link
        if (e.target.closest('.service-key-services .badge')) {
            return; // Don't apply card hover effect
        }
        gsap.to(card, {
            y: -3,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    
    card.addEventListener('mouseleave', (e) => {
        // Check if leaving to a badge link
        if (e.relatedTarget && e.relatedTarget.closest('.service-key-services .badge')) {
            return; // Don't reset if moving to badge
        }
        gsap.to(card, {
            y: 0,
            duration: 0.3,
            ease: 'power2.out'
        });
    });
    
    // Prevent card hover when hovering over badges
    const badgeLinks = card.querySelectorAll('.service-key-services .badge');
    badgeLinks.forEach(badge => {
        badge.addEventListener('mouseenter', (e) => {
            e.stopPropagation(); // Stop event from bubbling to card
        });
        badge.addEventListener('mouseleave', (e) => {
            e.stopPropagation(); // Stop event from bubbling to card
        });
    });
});

// Service cards drag functionality
const slider = document.getElementById('servicesScroll');
let isDown = false;
let startX;
let scrollLeft;

if (slider) {
slider.addEventListener('mousedown', (e) => {
    isDown = true;
    startX = e.pageX - slider.offsetLeft;
    scrollLeft = slider.scrollLeft;
    slider.style.cursor = 'grabbing';
});

slider.addEventListener('mouseleave', () => {
    isDown = false;
    slider.style.cursor = 'grab';
});

slider.addEventListener('mouseup', () => {
    isDown = false;
    slider.style.cursor = 'grab';
});

slider.addEventListener('mousemove', (e) => {
    if (!isDown) return;
    e.preventDefault();
    const x = e.pageX - slider.offsetLeft;
    const walk = (x - startX) * 2.5;
    slider.scrollLeft = scrollLeft - walk;
});

// Touch support
let touchStartX = 0;
let touchScrollLeft = 0;

slider.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].pageX - slider.offsetLeft;
    touchScrollLeft = slider.scrollLeft;
});

slider.addEventListener('touchmove', (e) => {
    const x = e.touches[0].pageX - slider.offsetLeft;
    const walk = (x - touchStartX) * 2;
    slider.scrollLeft = touchScrollLeft - walk;
});
} // Close the if statement for slider

// Hyperscalers grid animation
gsap.utils.toArray('.hyperscaler-logo').forEach((logo, index) => {
    gsap.fromTo(logo,
        { opacity: 0, y: 30, scale: 0.9 },
        {
            opacity: 1,
            y: 0,
            scale: 1,
            duration: 0.6,
            ease: 'back.out(1.7)',
            scrollTrigger: {
                trigger: '.hyperscalers-grid',
                start: 'top 80%',
                toggleActions: 'play none none none'
            },
            delay: index * 0.05
        }
    );
});

// News section animations
gsap.fromTo('.news-left',
    { opacity: 0, x: -50 },
    {
        opacity: 1,
        x: 0,
        duration: 0.8,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.news-section',
            start: 'top 75%',
            toggleActions: 'play none none none'
        }
    }
);

gsap.utils.toArray('.news-card').forEach((card, index) => {
    gsap.fromTo(card,
        { opacity: 0, y: 50 },
        {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
                trigger: '.news-section',
                start: 'top 75%',
                toggleActions: 'play none none none'
            },
            delay: 0.3 + (index * 0.15)
        }
    );
    
    // News card hover effects
    card.addEventListener('mouseenter', () => {
        gsap.to(card, {
            y: -8,
            scale: 1.03,
            duration: 0.4,
            ease: "power2.out"
        });
    });
    
    card.addEventListener('mouseleave', () => {
        gsap.to(card, {
            y: 0,
            scale: 1,
            duration: 0.4,
            ease: "power2.out"
        });
    });
});


// Contact form animation
gsap.fromTo('.contact-form',
    { opacity: 0, y: 50 },
    {
        opacity: 1,
        y: 0,
        duration: 1,
        ease: 'power3.out',
        scrollTrigger: {
            trigger: '.contact-section',
            start: 'top 75%',
            toggleActions: 'play none none none'
        }
    }
);

// Footer animations
gsap.utils.toArray('.footer-link').forEach((link, index) => {
    gsap.fromTo(link,
        { opacity: 0, x: -20 },
        {
            opacity: 1,
            x: 0,
            duration: 0.5,
            ease: 'power2.out',
            scrollTrigger: {
                trigger: '.footer',
                start: 'top 90%',
                toggleActions: 'play none none none'
            },
            delay: index * 0.02
        }
    );
});

// Animated Cursor Follower - Always visible (DISABLED)
// const cursorFollower = document.createElement('div');
// cursorFollower.className = 'cursor-follower';
// cursorFollower.style.cssText = `
//     position: fixed;
//     width: 12px;
//     height: 12px;
//     background: rgba(0, 98, 230, 0.6);
//     border-radius: 50%;
//     pointer-events: none;
//     z-index: 9998;
//     opacity: 1;
//     will-change: transform;
//     backface-visibility: hidden;
//     -webkit-backface-visibility: hidden;
//     left: 0;
//     top: 0;
// `;
// document.body.appendChild(cursorFollower);

// Custom Cursor for Interactive Elements - DISABLED
// const customCursor = document.createElement('div');
// customCursor.className = 'custom-cursor';
// customCursor.style.cssText = `
//     position: fixed;
//     width: 20px;
//     height: 20px;
//     background: #0062E6;
//     border: 2px solid rgba(255, 255, 255, 0.8);
//     border-radius: 50%;
//     pointer-events: none;
//     z-index: 9999;
//     opacity: 0;
//     will-change: transform, background-color;
//     backface-visibility: hidden;
//     -webkit-backface-visibility: hidden;
//     box-shadow: 0 0 20px rgba(0, 98, 230, 0.8);
//     left: 0;
//     top: 0;
// `;
// document.body.appendChild(customCursor);

// Set initial positions
// gsap.set(cursorFollower, { xPercent: -50, yPercent: -50 }); // DISABLED
// gsap.set(customCursor, { xPercent: -50, yPercent: -50 }); // DISABLED

// Create optimized quickTo functions for cursor follower (always visible) - DISABLED
// let followerXTo = gsap.quickTo(cursorFollower, "x", { duration: 0.4, ease: "power2.out" });
// let followerYTo = gsap.quickTo(cursorFollower, "y", { duration: 0.4, ease: "power2.out" });

// Create optimized quickTo functions for custom cursor (interactive elements) - DISABLED
// let cursorXTo = gsap.quickTo(customCursor, "x", { duration: 0.3, ease: "power2.out" });
// let cursorYTo = gsap.quickTo(customCursor, "y", { duration: 0.3, ease: "power2.out" });
// let scaleTo = gsap.quickTo(customCursor, "scale", { duration: 0.2, ease: "power2.out" });
// let opacityTo = gsap.quickTo(customCursor, "opacity", { duration: 0.1, ease: "power2.out" });
// let colorTo = gsap.quickTo(customCursor, "backgroundColor", { duration: 0.2, ease: "power2.out" });

// Mouse move tracking for both cursors - DISABLED
// document.addEventListener('mousemove', (e) => {
//     // Cursor follower always follows - DISABLED
//     // followerXTo(e.clientX);
//     // followerYTo(e.clientY);
//     
//     // Custom cursor also follows (for smooth transition)
//     cursorXTo(e.clientX);
//     cursorYTo(e.clientY);
// });

// Show custom cursor on interactive elements - DISABLED
// gsap.utils.toArray('a, button, .service-card, .platform-card, .btn-primary-gradient, .btn-outline-gradient').forEach(element => {
//     element.addEventListener('mouseenter', () => {
//         opacityTo(1);
//         scaleTo(1.5);
//         colorTo('#db05e7');
//         element.style.cursor = 'none';
//     });
//     
//     element.addEventListener('mouseleave', () => {
//         opacityTo(0);
//         scaleTo(1);
//         colorTo('#0062E6');
//         element.style.cursor = 'default';
//     });
// });

// Platform card cursor effects (not affecting GSAP hover animations) - DISABLED
// gsap.utils.toArray('.platform-card').forEach(card => {
//     card.addEventListener('mouseenter', () => {
//         opacityTo(1);
//         scaleTo(2);
//         colorTo('#db05e7');
//         card.style.cursor = 'none';
//     });
//     
//     card.addEventListener('mouseleave', () => {
//         opacityTo(0);
//         scaleTo(1);
//         colorTo('#0062E6');
//         card.style.cursor = 'default';
//     });
// });

// Button hover effects - DISABLED
// gsap.utils.toArray('.btn-primary-gradient, .btn-outline-gradient').forEach(button => {
//     button.addEventListener('mouseenter', () => {
//         opacityTo(1);
//         scaleTo(1.8);
//         colorTo('#ff7a00');
//         button.style.cursor = 'none';
//     });
//     
//     button.addEventListener('mouseleave', () => {
//         opacityTo(0);
//         scaleTo(1);
//         colorTo('#0062E6');
//         button.style.cursor = 'default';
//     });
// });

// Keep default cursor on body and other elements - DISABLED (use browser default)
// document.body.style.cursor = 'default';
// document.documentElement.style.cursor = 'default';

// Professional Loading Animation
const loadingTimeline = gsap.timeline();
loadingTimeline
    .from('.navbar', { y: -20, opacity: 0, duration: 0.8, ease: 'power2.out' })
    .from('.hero-video-container', { opacity: 0, duration: 1, ease: 'power2.out' }, "-=0.4");

// Professional form submission
const contactForm = document.querySelector('.contact-form form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    const submitBtn = e.target.querySelector('button[type="submit"]');
    
    // Simple button feedback
    gsap.to(submitBtn, {
        scale: 0.98,
        duration: 0.1,
        yoyo: true,
        repeat: 1,
        ease: 'power2.inOut',
        onComplete: () => {
    alert('Thank you! We will get back to you soon.');
        }
    });
});
} // Close the if statement for contactForm


// Offcanvas mega menu
document.addEventListener('DOMContentLoaded', function() {
    const menuItems = document.querySelectorAll('.menu-item[data-submenu]');
    const megaMenuContents = document.querySelectorAll('.mega-menu-content');
    const offcanvasLeft = document.querySelector('.offcanvas-left');
    const offcanvasRight = document.querySelector('.offcanvas-right');
    
    // Show mega menu on hover
    menuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            const submenuId = this.getAttribute('data-submenu');
            
            // Remove active from all menu items
            menuItems.forEach(mi => mi.classList.remove('active'));
            
            // Add active to current
            this.classList.add('active');
            
            // Hide all mega menu contents
            megaMenuContents.forEach(content => {
                content.classList.remove('active');
            });
            
            // Show corresponding mega menu
            const targetMenu = document.getElementById('submenu-' + submenuId);
            if (targetMenu) {
                targetMenu.classList.add('active');
            }
        });
    });
    
    // Mobile: Scroll to right panel on menu-link click
    function isMobile() {
        return window.innerWidth <= 992; // Match Bootstrap's md breakpoint
    }
    
    const menuLinks = document.querySelectorAll('.menu-link');
    menuLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            if (isMobile()) {
                e.preventDefault();
                const menuItem = this.closest('.menu-item');
                const submenuId = menuItem ? menuItem.getAttribute('data-submenu') : null;
                
                // Remove active from all menu items
                menuItems.forEach(mi => mi.classList.remove('active'));
                
                // Add active to current
                if (menuItem) {
                    menuItem.classList.add('active');
                }
                
                // Hide all mega menu contents
                megaMenuContents.forEach(content => {
                    content.classList.remove('active');
                });
                
                // Show corresponding mega menu
                if (submenuId) {
                    const targetMenu = document.getElementById('submenu-' + submenuId);
                    if (targetMenu) {
                        targetMenu.classList.add('active');
                    }
                }
                
                // Scroll to right panel (mobile only)
                if (offcanvasRight) {
                    setTimeout(() => {
                        // Scroll the offcanvas body to show the right panel
                        const offcanvasBody = document.querySelector('.offcanvas-body');
                        if (offcanvasBody) {
                            // Get header height for padding
                            const offcanvasHeader = document.querySelector('.offcanvas-header');
                            const headerHeight = offcanvasHeader ? offcanvasHeader.offsetHeight : 0;
                            
                            const rightPanelTop = offcanvasRight.offsetTop;
                            // Add header height + some padding for better visibility
                            const scrollPosition = rightPanelTop - headerHeight - 20;
                            
                            offcanvasBody.scrollTo({
                                top: Math.max(0, scrollPosition), // Ensure non-negative
                                behavior: 'smooth'
                            });
                        } else {
                            // Fallback: scroll the right panel into view
                            offcanvasRight.scrollIntoView({ 
                                behavior: 'smooth', 
                                block: 'start',
                                inline: 'nearest'
                            });
                        }
                    }, 100);
                }
            }
        });
    });
    
    // Keep active menu when hovering over right panel
    offcanvasRight.addEventListener('mouseenter', function() {
        // Don't change anything - keep current active state
    });
    
    // Show services by default when opening offcanvas
    const servicesMenu = document.getElementById('submenu-services');
    const servicesMenuItem = document.querySelector('.menu-item[data-submenu="services"]');
    
    // Set services as active by default
    if (servicesMenuItem && servicesMenu) {
        servicesMenuItem.classList.add('active');
        servicesMenu.classList.add('active');
    }
    
    // Show default content when leaving the entire offcanvas menu area
    const offcanvasElement = document.getElementById('offcanvasMenu');
    offcanvasElement.addEventListener('mouseleave', function() {
        menuItems.forEach(mi => mi.classList.remove('active'));
        megaMenuContents.forEach(content => content.classList.remove('active'));
        // Show services by default
        if (servicesMenuItem && servicesMenu) {
            servicesMenuItem.classList.add('active');
            servicesMenu.classList.add('active');
        }
    });
    
    // Menu items without submenu (single links) - keep last active submenu
    const singleMenuItems = document.querySelectorAll('.menu-item:not([data-submenu])');
    singleMenuItems.forEach(item => {
        item.addEventListener('mouseenter', function() {
            // For single links, don't change the active submenu - keep the last one active
            // Just remove active from menu items but keep the submenu content active
            menuItems.forEach(mi => mi.classList.remove('active'));
            // Don't clear mega menu contents - keep the last active one
        });
    });
    
    // Handle mega menu item clicks - ensure navigation works
    // Remove data-bs-dismiss from mega menu items to prevent Bootstrap from interfering
    const megaMenuItems = document.querySelectorAll('.mega-menu-item[data-bs-dismiss]');
    megaMenuItems.forEach(item => {
        item.removeAttribute('data-bs-dismiss');
        
        // Add our own click handler
        item.addEventListener('click', function(e) {
            const href = this.getAttribute('href');
            
            // If it's a valid link (not empty and not just #)
            if (href && href !== '#' && href !== '') {
                // Close offcanvas
                const offcanvas = bootstrap.Offcanvas.getInstance(document.getElementById('offcanvasMenu'));
                if (offcanvas) {
                    offcanvas.hide();
                }
                
                // For anchor links on same page, handle smoothly
                if (href.startsWith('#')) {
                    e.preventDefault();
                    const target = document.querySelector(href);
                    if (target) {
                        // Wait for offcanvas to close, then scroll
                        setTimeout(() => {
                            target.scrollIntoView({ behavior: 'smooth' });
                        }, 300);
                    }
                } else {
                    // For page navigation links, navigate immediately
                    // Use setTimeout to allow offcanvas closing animation to start
                    setTimeout(() => {
                        window.location.href = href;
                    }, 150);
                    e.preventDefault(); // Prevent immediate navigation until offcanvas starts closing
                }
            }
        });
    });
    
    // Sticky Navigation Functionality
    const stickyNav = document.getElementById('stickyNav');
    const stickyNavItems = document.querySelectorAll('.sticky-nav-item');
    const sections = document.querySelectorAll('section[id]');
    
    // Sticky nav is always visible - no auto-hide
    function toggleStickyNav() {
        // Navigation is always visible
        return;
    }
    
    // Update active nav item based on scroll position
    function updateActiveNavItem() {
        let currentSection = '';
        const scrollY = window.scrollY;
        const windowHeight = window.innerHeight;
        const triggerPoint = windowHeight * 0.25; // Trigger at top 25% of viewport (earlier detection)
        
        // Check both sections and platform-card-wrapper elements
        const allTargets = document.querySelectorAll('section[id], .platform-card-wrapper[id]');
        
        // Store all visible targets with their positions
        const visibleTargets = [];
        
        allTargets.forEach(target => {
            const rect = target.getBoundingClientRect();
            const targetTop = rect.top;
            const targetBottom = rect.bottom;
            
            // Check if target is visible in viewport (entered viewport and not completely past)
            // Element is considered active if its top is above the trigger point and bottom is below it
            if (targetTop <= triggerPoint && targetBottom >= triggerPoint) {
                if (target.id) {
                    visibleTargets.push({
                        id: target.id,
                        top: targetTop,
                        distance: Math.abs(targetTop - triggerPoint) // Distance from trigger point
                    });
                }
            }
        });
        
        // If multiple targets are visible, choose the one closest to the trigger point
        if (visibleTargets.length > 0) {
            // Sort by distance from trigger point (closest first)
            visibleTargets.sort((a, b) => a.distance - b.distance);
            currentSection = visibleTargets[0].id;
        }
        
        // Fallback: If no section found and we're in platforms section, find which card is visible
        if (!currentSection && scrollY > 0) {
            const platformsSection = document.getElementById('platforms');
            if (platformsSection) {
                const platformsRect = platformsSection.getBoundingClientRect();
                // Check if platforms section is in view
                if (platformsRect.top < windowHeight && platformsRect.bottom > 0) {
                    // Find which platform card is closest to trigger point
                    const platformCards = document.querySelectorAll('.platform-card-wrapper[id]');
                    let closestCard = null;
                    let closestDistance = Infinity;
                    
                    platformCards.forEach(card => {
                        const cardRect = card.getBoundingClientRect();
                        // Check if card is in viewport
                        if (cardRect.top <= windowHeight && cardRect.bottom >= 0) {
                            const distance = Math.abs(cardRect.top - triggerPoint);
                            if (distance < closestDistance) {
                                closestDistance = distance;
                                closestCard = card;
                            }
                        }
                    });
                    
                    if (closestCard && closestCard.id) {
                        currentSection = closestCard.id;
                    }
                }
            }
        }
        
        stickyNavItems.forEach(item => {
            item.classList.remove('active');
            if (item.dataset.section === currentSection) {
                item.classList.add('active');
            }
        });
    }
    
    // Smooth scroll to section
    function scrollToSection(sectionId) {
        const section = document.getElementById(sectionId);
        if (section) {
            const offsetTop = section.offsetTop - 78; // Account for fixed header and better positioning
            window.scrollTo({
                top: offsetTop,
                behavior: 'smooth'
            });
        }
    }
    
    // Add click event listeners to nav items
    stickyNavItems.forEach(item => {
        item.addEventListener('click', function() {
            const sectionId = this.dataset.section;
            scrollToSection(sectionId);
        });
    });
    
    // Throttled scroll event listener
    let ticking = false;
    function handleScroll() {
        if (!ticking) {
            requestAnimationFrame(() => {
                toggleStickyNav();
                updateActiveNavItem();
                ticking = false;
            });
            ticking = true;
        }
    }
    
    // Add scroll event listener
    window.addEventListener('scroll', handleScroll);
    
    // Initial call
    toggleStickyNav();
    updateActiveNavItem();
    
    console.log('✅ Offcanvas mega menu loaded');
});



// Platform Page Animations
document.addEventListener('DOMContentLoaded', function() {
    // Register ScrollTrigger plugin
    gsap.registerPlugin(ScrollTrigger);
    
    // Animate elements with data-gsap attribute
    const gsapElements = document.querySelectorAll('[data-gsap]');
    
    gsapElements.forEach(element => {
        const animation = element.getAttribute('data-gsap');
        const delay = parseFloat(element.getAttribute('data-gsap-delay')) || 0;
        
        if (animation === 'fadeIn') {
            // Set initial state
            gsap.set(element, {
                opacity: 0,
                y: 50
            });
            
            // Animate on scroll
            gsap.to(element, {
                opacity: 1,
                y: 0,
                duration: 0.8,
                delay: delay,
                scrollTrigger: {
                    trigger: element,
                    start: 'top 85%',
                    toggleActions: 'play none none none'
                }
            });
        }
    });
    
    // Solution cards hover effect
    const solutionCards = document.querySelectorAll('.solution-card');
    solutionCards.forEach(card => {
        card.addEventListener('mouseenter', function() {
            gsap.to(this, {
                scale: 1.02,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
        
        card.addEventListener('mouseleave', function() {
            gsap.to(this, {
                scale: 1,
                duration: 0.3,
                ease: 'power2.out'
            });
        });
    });
});

// Enhanced homepage helpers
(function() {
    'use strict';

    // Animate Elements on Scroll (Intersection Observer)
    function initScrollAnimations() {
        const observerOptions = {
            threshold: 0.1,
            rootMargin: '0px 0px -100px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('animate-in');
                    observer.unobserve(entry.target);
                }
            });
        }, observerOptions);

        // Observe stat cards
        document.querySelectorAll('.stat-showcase-card').forEach(card => {
            observer.observe(card);
        });

        // Platform cards are handled by GSAP animations - not using Intersection Observer

        // Observe service cards
        document.querySelectorAll('.service-card').forEach(card => {
            observer.observe(card);
        });
    }

    // Add animation CSS dynamically
    function addAnimationStyles() {
        if (document.getElementById('homepage-animations')) return; // Already added
        
        const style = document.createElement('style');
        style.id = 'homepage-animations';
        style.textContent = `
            .stat-showcase-card,
            .service-card {
                opacity: 0;
                transform: translateY(30px);
                transition: opacity 0.6s ease, transform 0.6s ease;
            }
            
            .stat-showcase-card.animate-in,
            .service-card.animate-in {
                opacity: 1;
                transform: translateY(0);
            }
        `;
        document.head.appendChild(style);
    }

    // Counter Animation for Stats
    function animateCounters() {
        const counters = document.querySelectorAll('.stat-showcase-number');
        
        const observerOptions = {
            threshold: 0.5
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                    entry.target.classList.add('counted');
                    animateCounter(entry.target);
                }
            });
        }, observerOptions);

        counters.forEach(counter => observer.observe(counter));
    }

    function animateCounter(element) {
        const text = element.textContent;
        const hasNumber = /\d+/.test(text);
        
        if (!hasNumber) return;

        const number = parseInt(text.match(/\d+/)[0]);
        const suffix = text.replace(/\d+/, '').trim();
        
        // Faster animation for numbers 5 or less
        let duration = 2000; // Default duration (2 seconds)
        let steps = 60; // Default steps
        
        if (number <= 5) {
            // Much faster animation for numbers 5 or less
            duration = 400; // 400ms for numbers 1-5
            steps = 20; // Fewer steps for faster animation
        }
        
        const increment = number / steps;
        let current = 0;
        
        const timer = setInterval(() => {
            current += increment;
            if (current >= number) {
                element.textContent = `${number}${suffix ? ' ' + suffix : ''}`;
                clearInterval(timer);
            } else {
                element.textContent = `${Math.floor(current)}${suffix ? ' ' + suffix : ''}`;
            }
        }, duration / steps);
    }

    // Form Validation
    function initFormValidation() {
        const form = document.querySelector('.contact-form form');
        
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            
            const name = form.querySelector('input[type="text"]');
            const email = form.querySelector('input[type="email"]');
            
            let isValid = true;

            // Simple validation
            if (name && !name.value.trim()) {
                showFieldError(name, 'Name is required');
                isValid = false;
            }

            if (email && !isValidEmail(email.value)) {
                showFieldError(email, 'Valid email is required');
                isValid = false;
            }

            if (isValid) {
                // Here you would normally submit the form
                showSuccessMessage('Thank you! We will be in touch soon.');
                form.reset();
            }
        });
    }

    function showFieldError(field, message) {
        field.classList.add('is-invalid');
        
        // Remove existing error message
        const existingError = field.parentElement.querySelector('.error-message');
        if (existingError) existingError.remove();
        
        // Add new error message
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message text-danger mt-1 small';
        errorDiv.textContent = message;
        field.parentElement.appendChild(errorDiv);
        
        // Remove error on input
        field.addEventListener('input', () => {
            field.classList.remove('is-invalid');
            errorDiv.remove();
        }, { once: true });
    }

    function showSuccessMessage(message) {
        const alertDiv = document.createElement('div');
        alertDiv.className = 'alert alert-success mt-3';
        alertDiv.textContent = message;
        
        const form = document.querySelector('.contact-form form');
        form.appendChild(alertDiv);
        
        setTimeout(() => alertDiv.remove(), 5000);
    }

    function isValidEmail(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    // Lazy Load Images
    function initLazyLoading() {
        const images = document.querySelectorAll('img[data-src]');
        
        if (images.length === 0) return;
        
        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src;
                    img.removeAttribute('data-src');
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Animate Global Reach & Partners Sections
    function initSectionAnimations() {
        // Global Reach Stats Animation
        const globalStats = document.querySelectorAll('[data-animate="stats"] [data-animate-item]');
        if (globalStats.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }, index * 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            
            globalStats.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(30px)';
                item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                observer.observe(item);
            });
        }
        
        // Global Reach Distribution Cards Animation
        const distributionCards = document.querySelectorAll('[data-animate="distribution"] [data-animate-item]');
        if (distributionCards.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0)';
                        }, index * 150);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            
            distributionCards.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(40px)';
                item.style.transition = 'opacity 0.8s ease, transform 0.8s ease';
                observer.observe(item);
            });
        }
        
        // Partner Stats Animation
        const partnerStats = document.querySelectorAll('[data-animate="partner-stats"] [data-animate-item]');
        if (partnerStats.length > 0) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach((entry, index) => {
                    if (entry.isIntersecting) {
                        setTimeout(() => {
                            entry.target.style.opacity = '1';
                            entry.target.style.transform = 'translateY(0) scale(1)';
                        }, index * 100);
                        observer.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.1 });
            
            partnerStats.forEach(item => {
                item.style.opacity = '0';
                item.style.transform = 'translateY(30px) scale(0.95)';
                item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
                observer.observe(item);
            });
        }
        
        // Counter animations for stats
        function animateCounterElement(element) {
            const counter = element.getAttribute('data-counter');
            if (!counter) return;
            
            const targetValue = parseInt(counter.replace(/\D/g, ''));
            const suffix = counter.replace(/\d/g, '').trim();
            const duration = 2000;
            const steps = 60;
            const increment = targetValue / steps;
            let current = 0;
            
            const timer = setInterval(() => {
                current += increment;
                if (current >= targetValue) {
                    element.textContent = counter;
                    clearInterval(timer);
                } else {
                    if (suffix.includes('+')) {
                        element.textContent = `${Math.floor(current)}${suffix}`;
                    } else {
                        element.textContent = `${Math.floor(current)}${suffix ? ' ' + suffix : ''}`;
                    }
                }
            }, duration / steps);
        }
        
        // Animate counters when in view
        const counters = document.querySelectorAll('[data-counter]');
        if (counters.length > 0) {
            const counterObserver = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                        entry.target.classList.add('counted');
                        animateCounterElement(entry.target);
                        counterObserver.unobserve(entry.target);
                    }
                });
            }, { threshold: 0.5 });
            
            counters.forEach(counter => counterObserver.observe(counter));
        }
    }

    // Platform Pages Section Animations - Minimal Professional Animations
    function initPlatformPageAnimations() {
        // Animate outcome cards with section-border - subtle fade and slide
        const outcomeCards = document.querySelectorAll('.bg-dark.border.section-border, .section-border');
        if (outcomeCards.length > 0) {
            gsap.utils.toArray(outcomeCards).forEach((card, index) => {
                gsap.fromTo(card, 
                    {
                        opacity: 0,
                        y: 20
                    },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: card,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.05
                    }
                );
            });
        }

        // Animate section icons - simple fade
        const sectionIcons = document.querySelectorAll('.section-icon');
        if (sectionIcons.length > 0) {
            gsap.utils.toArray(sectionIcons).forEach((icon, index) => {
                gsap.fromTo(icon,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.4,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: icon.closest('.card') || icon,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.03
                    }
                );
            });
        }

        // Animate section text elements - simple fade
        const sectionTexts = document.querySelectorAll('.section-text');
        if (sectionTexts.length > 0) {
            gsap.utils.toArray(sectionTexts).forEach((text, index) => {
                gsap.fromTo(text,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.4,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: text,
                            start: "top 92%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.03
                    }
                );
            });
        }

        // Animate section background cards - simple fade
        const sectionBgCards = document.querySelectorAll('.section-bg');
        if (sectionBgCards.length > 0) {
            gsap.utils.toArray(sectionBgCards).forEach((card, index) => {
                gsap.fromTo(card,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.5,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: card,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.05
                    }
                );
            });
        }

        // Animate section table headers - simple fade
        const sectionTableHeaders = document.querySelectorAll('.section-table-header');
        if (sectionTableHeaders.length > 0) {
            gsap.utils.toArray(sectionTableHeaders).forEach((header, index) => {
                gsap.fromTo(header,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.4,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: header.closest('table') || header,
                            start: "top 85%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.05
                    }
                );
            });
        }

        // Animate comparison table rows - simple fade
        const comparisonRows = document.querySelectorAll('.section-table-header ~ tbody tr, .section-table-header + tbody tr');
        if (comparisonRows.length > 0) {
            gsap.utils.toArray(comparisonRows).forEach((row, index) => {
                gsap.fromTo(row,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.3,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: row,
                            start: "top 92%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.02
                    }
                );
            });
        }

        // Animate card headers with section-bg - simple fade
        const cardHeaders = document.querySelectorAll('.card-header.section-bg');
        if (cardHeaders.length > 0) {
            gsap.utils.toArray(cardHeaders).forEach((header, index) => {
                gsap.fromTo(header,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.4,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: header.closest('.card') || header,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.03
                    }
                );
            });
        }

        // Animate capability items - simple fade
        const capabilityIcons = document.querySelectorAll('.rounded-circle.section-bg, .section-opacity-bg.rounded-circle');
        if (capabilityIcons.length > 0) {
            gsap.utils.toArray(capabilityIcons).forEach((icon, index) => {
                gsap.fromTo(icon,
                    {
                        opacity: 0
                    },
                    {
                        opacity: 1,
                        duration: 0.4,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: icon,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.05
                    }
                );
            });
        }

        // Animate phase cards - simple fade and slight slide
        const phaseCards = document.querySelectorAll('.card.section-border:not(.bg-dark)');
        if (phaseCards.length > 0) {
            gsap.utils.toArray(phaseCards).forEach((card, index) => {
                gsap.fromTo(card,
                    {
                        opacity: 0,
                        y: 15
                    },
                    {
                        opacity: 1,
                        y: 0,
                        duration: 0.5,
                        ease: "power1.out",
                        scrollTrigger: {
                            trigger: card,
                            start: "top 90%",
                            toggleActions: "play none none none"
                        },
                        delay: index * 0.08
                    }
                );
            });
        }

        // Minimal hover effects - subtle lift only
        outcomeCards.forEach(card => {
            const hoverTimeline = gsap.timeline({ paused: true });
            
            hoverTimeline.to(card, {
                y: -3,
                duration: 0.2,
                ease: "power1.out"
            });
            
            card.addEventListener('mouseenter', () => hoverTimeline.play());
            card.addEventListener('mouseleave', () => hoverTimeline.reverse());
        });
    }

    // Initialize enhanced functions when DOM is ready
    function initEnhanced() {
        addAnimationStyles();
        initScrollAnimations();
        animateCounters();
        initFormValidation();
        initLazyLoading();
        initSectionAnimations();
        initPlatformPageAnimations();
    }

    // Wait for DOM to be ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initEnhanced);
    } else {
        initEnhanced();
    }
})();

// Owl Carousel — optional page sections (homepage testimonials, legacy client strip, etc.)
document.addEventListener('DOMContentLoaded', function() {
    if (typeof jQuery === 'undefined' || !jQuery.fn.owlCarousel) {
        return;
    }
    var $ = jQuery;

    if ($('#testimonialsLogosCarousel').length) {
        $('#testimonialsLogosCarousel').owlCarousel({
            loop: true,
            margin: 16,
            nav: false,
            dots: true,
            autoplay: true,
            autoplayTimeout: 3500,
            autoplayHoverPause: true,
            smartSpeed: 600,
            responsive: {
                0: { items: 1 },
                480: { items: 2 },
                768: { items: 3 },
                992: { items: 4 },
                1200: { items: 5 }
            }
        });
    }

    if ($('#testimonialsQuotesCarousel').length) {
        $('#testimonialsQuotesCarousel').owlCarousel({
            loop: true,
            margin: 24,
            nav: false,
            dots: true,
            mouseDrag: true,
            touchDrag: true,
            pullDrag: true,
            freeDrag: false,
            autoplay: true,
            autoplayTimeout: 8000,
            autoplayHoverPause: true,
            smartSpeed: 500,
            responsive: {
                0: { items: 1 },
                576: { items: 2 },
                992: { items: 3 }
            }
        });
    }

    if (document.getElementById('clientLogosCarousel')) {
        $('#clientLogosCarousel').owlCarousel({
            loop: true,
            margin: 20,
            nav: false,
            dots: false,
            autoplay: true,
            autoplaySpeed: 6000,
            autoplayHoverPause: true,
            slideTransition: 'linear',
            responsive: {
                0: { items: 2 },
                576: { items: 3 },
                768: { items: 4 },
                992: { items: 5 },
                1200: { items: 6 }
            }
        });
    }
});

 