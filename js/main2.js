(function () {

  const lenis = new Lenis({
    autoRaf: true,
    anchors: true,
  });


  var animation = false,
    animationstring = 'animation',
    keyframeprefix = '',
    domPrefixes = 'Webkit Moz O ms Khtml'.split(' '),
    pfx = '',
    elm = document.createElement('div');

  if (elm.style.animationName !== undefined) {
    animation = true;
  }

  if (animation === false) {
    for (var i = 0; i < domPrefixes.length; i++) {
      if (elm.style[domPrefixes[i] + 'AnimationName'] !== undefined) {
        pfx = domPrefixes[i];
        animationstring = pfx + 'Animation';
        keyframeprefix = '-' + pfx.toLowerCase() + '-';
        animation = true;
        break;
      }
    }
  }


  if (document.body.classList.contains('with-full-cover') && (/Android|webOS|iPhone|iPad|iPod|BlackBerry/i.test(navigator.platform))) {
    document.getElementsByClassName('cover')[0].style.height = window.innerHeight + 'px';
  }

  const slider = tns({
    container: '#tns1',
    controlsText: [
      '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M20.547 22.107L14.44 16l6.107-6.12L18.667 8l-8 8 8 8 1.88-1.893z"></path></svg>',
      '<svg class="icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><path d="M11.453 22.107L17.56 16l-6.107-6.12L13.333 8l8 8-8 8-1.88-1.893z"></path></svg>',
    ],
    gutter: 30,
    loop: false,
    nav: false,
    responsive: {
      0: {
        items: 1,
      },
      768: {
        items: 2,
      },
      992: {
        items: 3,
      }
    }
  });

  function loadScript(src) {
    return new Promise(function (resolve, reject) {
      if ([].slice.call(document.scripts).some(function (s) {
          return s.src === src;
        })) {
        resolve();
        return;
      }

      var script = document.createElement('script');
      script.src = src;
      script.onload = resolve;
      script.onerror = function () {
        reject(new Error('Failed to load: ' + src));
      };
      document.head.appendChild(script);
    });
  }

  function replaceHeroContent() {
    var description = document.querySelector('.cover-content .cover-description');
    var form = document.querySelector('.cover-content .cover-form');

    if (!description) return false;

    description.innerHTML = '<img src="https://lucasmeine.com/img/Prancheta_6.png" id="meine" alt="Lucas Meine">' +
      '<h2 class="custom-hero-typed">' +
      '  <span>Always </span><span id="typer-text"></span>' +
      '</h2>';

    if (form) form.remove();

    return true;
  }

  function initTypewriter() {
    var el = document.getElementById('typer-text');
    if (!el || typeof Typewriter === 'undefined') return;
    if (el.dataset.initialized === '1') return;

    el.dataset.initialized = '1';
    el.innerHTML = '';

    new Typewriter(el, {
        loop: true,
        delay: 70,
        deleteSpeed: 40,
        cursor: '|'
      })
      .typeString('inventing')
      .pauseFor(1400)
      .deleteAll()
      .typeString('improving')
      .pauseFor(1400)
      .deleteAll()
      .typeString('creating')
      .pauseFor(1400)
      .deleteAll()
      .start();
  }

  function applyHeroFocus() {
    var position = '76% center';

    if (window.matchMedia('(max-width: 430px)').matches) {
      position = '61% center';
    } else if (window.matchMedia('(max-width: 600px)').matches) {
      position = '64% center';
    } else if (window.matchMedia('(max-width: 900px)').matches) {
      position = '70% center';
    }

    [
      '.cover img',
      '.cover picture img',
      '.cover-image img',
      '.site-cover img',
      '.gh-cover img',
      '.post-cover img',
      '.hero-cover img'
    ].forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        if (el.id === 'meine') return;
        el.style.objectFit = 'cover';
        el.style.objectPosition = position;
      });
    });

    [
      '.cover-image',
      '.cover-media',
      '.site-cover',
      '.gh-cover',
      '.post-cover',
      '.cover-picture',
      '.hero-cover'
    ].forEach(function (selector) {
      document.querySelectorAll(selector).forEach(function (el) {
        el.style.backgroundSize = 'cover';
        el.style.backgroundPosition = position;
      });
    });
  }

  function start() {
    var ok = replaceHeroContent();
    applyHeroFocus();
    if (!ok) return;

    Promise.resolve()
      .then(function () {
        return loadScript('https://lucasmeine.com/js/jquery.min.js');
      })
      .then(function () {
        return loadScript('https://lucasmeine.com/js/jquery.typer.js');
      })
      .then(function () {
        return loadScript('https://lucasmeine.com/js/typewriter.js');
      })
      .then(initTypewriter)
      .catch(console.error);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  window.addEventListener('resize', applyHeroFocus);

  new MutationObserver(function () {
    applyHeroFocus();

    var description = document.querySelector('.cover-content .cover-description');
    if (description && !description.querySelector('.custom-hero-typed')) {
      replaceHeroContent();
    }

    var el = document.getElementById('typer-text');
    if (el && typeof Typewriter !== 'undefined' && el.dataset.initialized !== '1') {
      initTypewriter();
    }
  }).observe(document.documentElement, {
    childList: true,
    subtree: true
  });
})();