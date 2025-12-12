
    const text = `Welcome to Trashcore — a modular system built for creators, coders, and curious minds.

Whether you're downloading music, converting URLs, chatting with AI, or managing bots, Trashcore gives you fast, clean, and powerful tools in one place.

No clutter. No limits. Just results.

Explore the modules above and unlock your workflow.`;

    let i = 0;
    const speed = 30;
    const typingDiv = document.getElementById("typing");

    function typeWriter() {
      if (i < text.length) {
        typingDiv.innerHTML += text.charAt(i);
        i++;
        setTimeout(typeWriter, speed);
      }
    }

    typeWriter();

    document.addEventListener('DOMContentLoaded', function() {
        const menuButton = document.getElementById('menuButton');
        const menuCloseButton = document.getElementById('menuCloseButton');
        const menuContainer = document.getElementById('menuContainer');

        menuButton.addEventListener('click', function(event) {
            event.stopPropagation();
            menuContainer.classList.add('open');
        });

        menuCloseButton.addEventListener('click', function(event) {
            event.stopPropagation();
            menuContainer.classList.remove('open');
        });

        // Close menu when clicking outside of it
        document.addEventListener('click', function(event) {
            if (!menuContainer.contains(event.target) && !menuButton.contains(event.target)) {
                menuContainer.classList.remove('open');
            }
        });

        // Close menu with Escape key
        document.addEventListener('keydown', function(event) {
            if (event.key === 'Escape') {
                menuContainer.classList.remove('open');
            }
        });
    });
  