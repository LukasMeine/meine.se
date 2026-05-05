(() => {
  const textTarget = document.getElementById('typer-text');

  if (!textTarget) {
    return;
  }

  const words = (textTarget.dataset.words || 'inventing,improving,creating')
    .split(',')
    .map((word) => word.trim())
    .filter(Boolean);

  if (!words.length) {
    return;
  }

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    textTarget.textContent = words[0];
    return;
  }

  let wordIndex = 0;
  let charIndex = 0;
  let deleting = false;

  const tick = () => {
    const currentWord = words[wordIndex];

    if (deleting) {
      charIndex -= 1;
    } else {
      charIndex += 1;
    }

    textTarget.textContent = currentWord.slice(0, charIndex);

    let delay = deleting ? 45 : 85;

    if (!deleting && charIndex === currentWord.length) {
      deleting = true;
      delay = 1400;
    } else if (deleting && charIndex === 0) {
      deleting = false;
      wordIndex = (wordIndex + 1) % words.length;
      delay = 250;
    }

    window.setTimeout(tick, delay);
  };

  tick();
})();
