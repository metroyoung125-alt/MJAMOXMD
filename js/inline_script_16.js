
        // Smooth scroll + active nav item management
        document.addEventListener('DOMContentLoaded', () => {
            const navItems = document.querySelectorAll('.nav-item');
            const sections = document.querySelectorAll('.section[id]');
            
            // Set initial active state
            setActiveNavItem();

            // Handle click on nav items
            navItems.forEach(item => {
                item.addEventListener('click', function(e) {
                    e.preventDefault();
                    const targetId = this.getAttribute('href');
                    
                    // Remove active class from all
                    navItems.forEach(nav => nav.classList.remove('active'));
                    // Add active to clicked
                    this.classList.add('active');
                    
                    // Scroll to target
                    const targetElement = document.querySelector(targetId);
                    if (targetElement) {
                        window.scrollTo({
                            top: targetElement.offsetTop - 70,
                            behavior: 'smooth'
                        });
                    }
                });
            });

            // Update active nav on scroll
            window.addEventListener('scroll', () => {
                setActiveNavItem();
            });

            function setActiveNavItem() {
                let currentSection = '';
                
                sections.forEach(section => {
                    const sectionTop = section.offsetTop - 100;
                    const sectionHeight = section.clientHeight;
                    
                    if (pageYOffset >= sectionTop && pageYOffset < sectionTop + sectionHeight) {
                        currentSection = '#' + section.getAttribute('id');
                    }
                });
                
                navItems.forEach(item => {
                    item.classList.remove('active');
                    if (item.getAttribute('href') === currentSection) {
                        item.classList.add('active');
                    }
                });
            }
        });
    