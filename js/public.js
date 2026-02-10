(function () {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Mobile nav toggle with enhanced animation
  var toggle = document.getElementById('nav-toggle');
  var navLinks = document.querySelector('.nav-links');
  if (toggle && navLinks) {
    toggle.addEventListener('click', function () {
      navLinks.classList.toggle('open');
      toggle.classList.toggle('active');
      
      // Prevent body scroll when menu is open
      if (navLinks.classList.contains('open')) {
        document.body.style.overflow = 'hidden';
      } else {
        document.body.style.overflow = '';
      }
    });

    // Close menu when clicking outside
    document.addEventListener('click', function (e) {
      if (!toggle.contains(e.target) && !navLinks.contains(e.target)) {
        navLinks.classList.remove('open');
        toggle.classList.remove('active');
        document.body.style.overflow = '';
      }
    });

    // Close menu when clicking on a link
    navLinks.querySelectorAll('a').forEach(function(link) {
      link.addEventListener('click', function() {
        navLinks.classList.remove('open');
        toggle.classList.remove('active');
        document.body.style.overflow = '';
      });
    });
  }

  // Smooth scroll reveal animation
  function revealOnScroll() {
    var reveals = document.querySelectorAll('.portfolio-card, .about-content, .contact-info');
    
    reveals.forEach(function(element) {
      var elementTop = element.getBoundingClientRect().top;
      var elementVisible = 150;
      
      if (elementTop < window.innerHeight - elementVisible) {
        element.style.opacity = '1';
        element.style.transform = 'translateY(0)';
      }
    });
  }

  // Set initial state for reveal elements
  document.addEventListener('DOMContentLoaded', function() {
    var reveals = document.querySelectorAll('.portfolio-card, .about-content, .contact-info');
    reveals.forEach(function(element) {
      element.style.opacity = '0';
      element.style.transform = 'translateY(30px)';
      element.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    });
    
    revealOnScroll();
  });

  window.addEventListener('scroll', revealOnScroll);

  // Scroll progress indicator
  function updateScrollProgress() {
    var scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    var scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    var scrollProgress = (scrollTop / scrollHeight) * 100;
    
    var progressBar = document.querySelector('.scroll-indicator');
    if (!progressBar) {
      progressBar = document.createElement('div');
      progressBar.className = 'scroll-indicator';
      document.body.appendChild(progressBar);
    }
    progressBar.style.width = scrollProgress + '%';
  }

  // Parallax effect for hero section
  window.addEventListener('scroll', function() {
    var scrolled = window.pageYOffset;
    var hero = document.querySelector('.hero');
    if (hero) {
      hero.style.transform = 'translateY(' + scrolled * 0.5 + 'px)';
    }
    updateScrollProgress();
  });

  // Smooth scroll for anchor links
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
    anchor.addEventListener('click', function (e) {
      e.preventDefault();
      var target = document.querySelector(this.getAttribute('href'));
      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });

  // Add typing effect to hero title
  function typeWriter(element, text, speed = 100) {
    var i = 0;
    element.textContent = '';
    
    function type() {
      if (i < text.length) {
        element.textContent += text.charAt(i);
        i++;
        setTimeout(type, speed);
      }
    }
    type();
  }

  // Initialize typing effect on page load
  document.addEventListener('DOMContentLoaded', function() {
    var heroTitle = document.querySelector('.hero-title');
    if (heroTitle && heroTitle.textContent) {
      var originalText = heroTitle.textContent;
      typeWriter(heroTitle, originalText, 80);
    }
  });

  // Add hover effect to portfolio cards with 3D tilt
  document.addEventListener('DOMContentLoaded', function() {
    var cards = document.querySelectorAll('.portfolio-card');
    
    cards.forEach(function(card) {
      card.addEventListener('mousemove', function(e) {
        var rect = card.getBoundingClientRect();
        var x = e.clientX - rect.left;
        var y = e.clientY - rect.top;
        
        var centerX = rect.width / 2;
        var centerY = rect.height / 2;
        
        var rotateX = (y - centerY) / 10;
        var rotateY = (centerX - x) / 10;
        
        card.style.transform = 'perspective(1000px) rotateX(' + rotateX + 'deg) rotateY(' + rotateY + 'deg) translateZ(10px)';
      });
      
      card.addEventListener('mouseleave', function() {
        card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) translateZ(0)';
      });
    });
  });

  function renderPortfolioContent(data) {
    if (!data) return;
    if (data.heroTitle) {
      var el = document.getElementById('hero-title');
      if (el) el.textContent = data.heroTitle;
    }
    if (data.heroSubtitle) {
      var el = document.getElementById('hero-subtitle');
      if (el) el.textContent = data.heroSubtitle;
    }
    if (data.aboutText) {
      var el = document.getElementById('about-text');
      if (el) el.textContent = data.aboutText;
    }
    if (data.contactEmail) {
      var el = document.getElementById('contact-email');
      if (el) { el.textContent = data.contactEmail; el.href = 'mailto:' + data.contactEmail; }
    }
    if (data.contactPhone) {
      var el = document.getElementById('contact-phone');
      if (el) { el.textContent = data.contactPhone; el.href = 'tel:' + data.contactPhone; }
    }
  }

  function renderSales(snap) {
    var grid = document.getElementById('portfolio-grid');
    var loading = document.getElementById('portfolio-loading');
    if (!grid) return;

    if (loading) loading.remove();

    var docs = snap && snap.docs ? snap.docs : [];
    if (docs.length === 0) {
      grid.innerHTML = '<p class="empty">No projects to show yet.</p>';
      return;
    }

    grid.innerHTML = docs.map(function (doc) {
      var d = doc.data();
      var date = d.date ? (d.date.toDate ? d.date.toDate() : new Date(d.date)) : null;
      var dateStr = date ? date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '—';
      var priceStr = d.price != null ? '₹' + Number(d.price).toLocaleString() : '—';
      var link = d.websiteLink ? ('<a class="link" href="' + d.websiteLink + '" target="_blank" rel="noopener">Visit site →</a>') : '';
      var screenshot = d.websiteLink ? ('<div class="website-preview"><img src="https://api.screenshotone.com/take?access_key=free&url=' + encodeURIComponent(d.websiteLink) + '&format=png&width=400&height=300&device=desktop&full_page=false" alt="' + (d.shopName || 'Website') + ' preview" loading="lazy" onerror="this.style.display=\'none\'; this.nextElementSibling.style.display=\'flex\';"><div class="preview-placeholder" style="display: none;"><span>🌐</span><p>Website Preview</p></div></div>') : '';
      return (
        '<article class="portfolio-card">' +
          (d.websiteLink ? screenshot : '') +
          '<div class="card-content">' +
            '<h3>' + (d.shopName || 'Project') + '</h3>' +
            (d.websiteType ? '<span class="type">' + d.websiteType + '</span>' : '') +
            '<p class="meta">' +
              '<span>💰 ' + priceStr + '</span>' +
              '<span>📅 ' + dateStr + '</span>' +
            '</p>' +
            link +
          '</div>' +
        '</article>'
      );
    }).join('');
  }

  if (typeof firebaseDb !== 'undefined') {
    // Create initial portfolio content document if it doesn't exist
    firebaseDb.collection('portfolioContent').doc('site').get().then(function(doc) {
      if (!doc.exists) {
        // Create initial document with default values
        var initialData = {
          heroTitle: 'Freelance Web Developer',
          heroSubtitle: 'Building modern websites for businesses. Cake shops, bakeries, stores & more.',
          aboutText: "I'm a freelance web developer specializing in custom websites for small businesses. From cake shops to bakeries and online stores, I build fast, responsive sites that help you grow.",
          contactEmail: 'bbavesh2007@gmail.com',
          contactPhone: '+91 7010 480 897',
          createdAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        return firebaseDb.collection('portfolioContent').doc('site').set(initialData);
      }
    }).then(function() {
      console.log('Portfolio content initialized');
    }).catch(function(error) {
      console.error('Error initializing portfolio content:', error);
    });

    // Portfolio content (single doc)
    firebaseDb.collection('portfolioContent').doc('site').onSnapshot(
      function (snap) {
        if (snap.exists()) {
          console.log('Portfolio content loaded:', snap.data());
          renderPortfolioContent(snap.data());
        } else {
          console.log('Portfolio content not found, using defaults');
          renderPortfolioContent({
            heroTitle: 'Freelance Web Developer',
            heroSubtitle: 'Building modern websites for businesses.',
            aboutText: "I'm a freelance web developer specializing in custom websites for small businesses.",
            contactEmail: 'bbavesh2007@gmail.com',
            contactPhone: '+91 7010 480 897'
          });
        }
      },
      function (error) {
        console.error('Error loading portfolio content:', error);
        renderPortfolioContent({
          heroTitle: 'Freelance Web Developer',
          heroSubtitle: 'Building modern websites for businesses.',
          aboutText: "I'm a freelance web developer specializing in custom websites for small businesses.",
          contactEmail: 'bbavesh2007@gmail.com',
          contactPhone: '+91 7010 480 897'
        });
      }
    );

    // Sales (portfolio items)
    firebaseDb.collection('sales').orderBy('date', 'desc').onSnapshot(
      function (snap) { renderSales(snap); },
      function () {
        var grid = document.getElementById('portfolio-grid');
        var loading = document.getElementById('portfolio-loading');
        if (loading) loading.remove();
        if (grid) grid.innerHTML = '<p class="empty">Unable to load portfolio.</p>';
      }
    );
  } else {
    var loading = document.getElementById('portfolio-loading');
    if (loading) loading.textContent = 'Configure Firebase to load portfolio.';
  }
})();
