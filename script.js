"use strict";

function configureLinks() {
  const links = {
    twitter: "https://x.com/dickthememecoin",
    pumpfun: "https://pump.fun/coin/6mT2RdPbx83CtKfNhHicZVKBsyBRkZccdYc5dHJZpump"
  };

  document.querySelector("#twitter").href = links.twitter;
  document.querySelector("#pumpfun").href = links.pumpfun;
}

configureLinks();

const lab = document.querySelector('.lab');
const scientist = document.querySelector('.scientist');
const ingredients = [...document.querySelectorAll('.ingredient')];
const result = document.querySelector('.result');
const button = document.querySelector('#fuse');
const statusText = document.querySelector('#status');
const particles = document.querySelector('.particles');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let state = 'loading';
let angle = -Math.PI * .85;
let lastTime = 0;
let fusionStart = 0;
let fusionAngle = 0;
const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

function placeAnimals(currentAngle, radius = 1, scale = 1) {
  const rx = lab.clientWidth * .35;
  const ry = lab.clientHeight * .26;
  ingredients.forEach((animal, index) => {
    const a = currentAngle + index * Math.PI;
    animal.style.transform = `translate(-50%, -50%) translate(${Math.cos(a) * rx * radius}px, ${Math.sin(a) * ry * radius}px) scale(${scale})`;
    animal.style.zIndex = Math.sin(a) > 0 ? '4' : '1';
  });
}

function frame(now) {
  const delta = lastTime ? Math.min(now - lastTime, 50) : 0;
  lastTime = now;
  if (state === 'idle') {
    if (!reducedMotion.matches) {
      angle += delta * .00048;
    }
    placeAnimals(angle);
  } else if (state === 'fusing') {
    const progress = Math.min((now - fusionStart) / (reducedMotion.matches ? 150 : 1500), 1);
    const eased = progress * progress * (3 - 2 * progress);
    placeAnimals(
      fusionAngle + (reducedMotion.matches ? 0 : progress * 3),
      1 - eased,
      1 - eased * .7
    );
    if (progress >= 1) {
      explode();
    }
  }
  requestAnimationFrame(frame);
}

async function explode() {
  state = 'exploding';
  ingredients.forEach(animal => {
    animal.hidden = true;
  });
  scientist.hidden = true;
  lab.classList.add('exploding');
  statusText.textContent = 'SCIENCE!!!';
  if (!reducedMotion.matches) {
    for (let i = 0; i < 30; i++) {
      const particle = document.createElement('i');
      particle.className = 'particle';
      const a = Math.random() * Math.PI * 2;
      const distance = 80 + Math.random() * Math.min(lab.clientWidth * .4, 240);
      particle.style.setProperty('--x', `${Math.cos(a) * distance}px`);
      particle.style.setProperty('--y', `${Math.sin(a) * distance}px`);
      particle.style.setProperty(
        '--color',
        ['#bfff00', '#a3ff00', '#76e600', '#dcff66'][i % 4]
      );
      particles.append(particle);
    }
  }
  await wait(reducedMotion.matches ? 50 : 300);
  result.hidden = false;
  lab.classList.add('finished');
  await wait(reducedMotion.matches ? 100 : 700);
  lab.classList.remove('exploding');
  particles.replaceChildren();
  state = 'done';
  button.disabled = false;
  button.textContent = 'make another dick';
  statusText.textContent = 'dog + tick = dick. science did it again.';
}

function reset() {
  result.hidden = true;
  scientist.hidden = false;
  ingredients.forEach(animal => {
    animal.hidden = false;
  });
  lab.classList.remove('finished', 'exploding');
  angle = -Math.PI * .85;
  state = 'idle';
  placeAnimals(angle);
  button.textContent = 'click to make a dick';
  statusText.textContent = 'two animals. one very bad idea.';
}

button.addEventListener('click', () => {
  if (state === 'done') {
    reset();
    return;
  }
  if (state !== 'idle') {
    return;
  }
  state = 'fusing';
  fusionStart = performance.now();
  fusionAngle = angle;
  button.disabled = true;
  button.textContent = 'making a dick...';
  statusText.textContent = 'let him cook.';
});

Promise.all([...document.images].map(image => image.decode())).then(() => {
  reset();
  button.disabled = false;
}).catch(() => {
  statusText.textContent = 'the experiment failed. the animals escaped.';
  button.textContent = 'missing image';
});
placeAnimals(angle);
requestAnimationFrame(frame);
