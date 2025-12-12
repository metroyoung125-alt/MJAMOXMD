
    const text = `My tech name is Giddy Tennor, a well known technician in WhatsApp bots, Telegram bots and website creation. I'm just a 23 year old guy who loves coding and improving the tech world to the modern era. I'm a University of Nairobi student pursuing Bachelor in Computer Science. Currently taking my first semester as a third year student.

I'm good in JavaScript, Python, HTML and CSS languages. Currently studying Kotlin in Pioneer Technology Academy.

My aim is to passionate the bots world having a 2 year experience in the field now. I like collaborations, unity and humility for every task in the coding field.

With my little knowledge I'm the founder of:

- Vampire Killer Bots
- Hunter Bots
- Bellah Xmd
- Silencer Crasher
- Trashcore Bots
- Wise AI

I've also met various people who have influenced and encouraged me to keep my coding future alive — my best friend Shinxo Tech and the Dark Angel team.

With minimum remarks I would also like to thank everyone who has supported me in this field. Thank you.`;

    let i = 0;
    const speed = 25;
    const target = document.getElementById("typewriter");

    function type() {
      if (i < text.length) {
        target.innerHTML += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    }

    // Start typing after a short delay
    setTimeout(type, 500);

    // --- Menu Toggle Script ---
    const menuToggle = document.getElementById('menuToggle');
    const menuSidebar = document.getElementById('menuSidebar');
    const overlay = document.getElementById('overlay');

    menuToggle.addEventListener('click', () => {
      menuSidebar.classList.toggle('active');
      overlay.classList.toggle('active');
    });

    overlay.addEventListener('click', () => {
        menuSidebar.classList.remove('active');
        overlay.classList.remove('active');
    });

    // Optional: Close menu when clicking the 'X' button inside the menu
    // You can add a close button inside the sidebar if desired.
    // const closeMenuButton = document.createElement('button');
    // closeMenuButton.innerHTML = '<i class="fas fa-times"></i>';
    // closeMenuButton.className = 'close-menu-btn'; // Add styles for this button
    // menuSidebar.insertBefore(closeMenuButton, menuSidebar.firstChild);
    // closeMenuButton.addEventListener('click', () => {
    //     menuSidebar.classList.remove('active');
    //     overlay.classList.remove('active');
    // });

  