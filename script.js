/* ICE ARENA - interactive booking and feedback (demonstration only) */
'use strict';

const prices = { skating: 12, sports: 10, charity: 5, business: 15, study: 6, cooking: 18 };
const eventNames = { skating: 'Public Ice Skating', sports: 'Sports Session', charity: 'Charity Event', business: 'Business Workshop', study: 'Study Session', cooking: 'Cooking Workshop' };
const pounds = value => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(value);

function showMessage(node, message, type) {
  node.textContent = message;
  node.className = 'message show ' + type;
  node.setAttribute('role', type === 'error' ? 'alert' : 'status');
}

const bookingForm = document.querySelector('#booking-form');
if (bookingForm) {
  const eventInput = document.querySelector('#event');
  const quantityInput = document.querySelector('#quantity');
  const dateInput = document.querySelector('#date');
  const bookingMessage = document.querySelector('#booking-message');
  const today = new Date();
  const localToday = [today.getFullYear(), String(today.getMonth()+1).padStart(2,'0'), String(today.getDate()).padStart(2,'0')].join('-');
  dateInput.min = localToday;

  const queryEvent = new URLSearchParams(window.location.search).get('event');
  if (queryEvent && Object.hasOwn(prices, queryEvent)) eventInput.value = queryEvent;

  function updatePrice() {
    const count = Number(quantityInput.value) || 0;
    const unitPrice = prices[eventInput.value] || 0;
    document.querySelector('#ticket-type').textContent = eventNames[eventInput.value] || 'Choose an event';
    document.querySelector('#unit-price').textContent = pounds(unitPrice);
    document.querySelector('#ticket-count').textContent = String(count);
    document.querySelector('#total-price').textContent = pounds(count * unitPrice);
  }
  eventInput.addEventListener('change', updatePrice);
  quantityInput.addEventListener('input', updatePrice);
  updatePrice();

  bookingForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!bookingForm.reportValidity()) return;
    const chosenDate = dateInput.value;
    const quantity = Number(quantityInput.value);
    if (chosenDate < localToday || !Object.hasOwn(prices, eventInput.value) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      showMessage(bookingMessage, 'Please choose a valid future date, event and quantity (1-10).', 'error');
      return;
    }
    const name = document.querySelector('#full-name').value.trim();
    const email = document.querySelector('#email').value.trim();
    if (!name || !email) { showMessage(bookingMessage, 'Please enter your name and email.', 'error'); return; }
    const total = prices[eventInput.value] * quantity;
    const reference = 'ICE-' + Math.floor(100000 + Math.random() * 900000);
    // Demo data is only stored in this browser, not sent anywhere.
    const booking = { reference, event: eventNames[eventInput.value], date: chosenDate, quantity, total, name, email };
    try { localStorage.setItem('iceArenaLastBooking', JSON.stringify(booking)); } catch (_) { /* site still works without storage */ }
    showMessage(bookingMessage, `Demo booking created: ${reference}. ${quantity} ticket(s) for ${booking.event} on ${chosenDate}. Total: ${pounds(total)}. No payment has been taken and no real reservation has been made.`, 'success');
    bookingForm.reset();
    updatePrice();
  });
}

const feedbackForm = document.querySelector('#feedback-form');
if (feedbackForm) {
  const messageBox = document.querySelector('#feedback-message');
  const feedbackList = document.querySelector('#feedback-list');
  function getFeedback() {
    try { return JSON.parse(localStorage.getItem('iceArenaFeedback') || '[]'); } catch (_) { return []; }
  }
  function renderFeedback() {
    feedbackList.replaceChildren();
    const saved = getFeedback();
    if (!saved.length) {
      const empty = document.createElement('p'); empty.className = 'muted';
      empty.textContent = 'No feedback submitted in this browser yet.';
      feedbackList.append(empty); return;
    }
    for (const item of saved.slice(-5).reverse()) {
      const article = document.createElement('article'); article.className = 'feedback-item';
      const heading = document.createElement('strong'); heading.textContent = `${item.name} - ${item.rating}/5 stars`;
      const comment = document.createElement('p'); comment.textContent = item.comment;
      article.append(heading, comment); feedbackList.append(article);
    }
  }
  renderFeedback();
  feedbackForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!feedbackForm.reportValidity()) return;
    const item = {
      name: document.querySelector('#visitor-name').value.trim(),
      rating: document.querySelector('#rating').value,
      comment: document.querySelector('#comment').value.trim()
    };
    if (!item.name || !item.comment) { showMessage(messageBox, 'Please complete all fields.', 'error'); return; }
    const items = getFeedback(); items.push(item);
    try { localStorage.setItem('iceArenaFeedback', JSON.stringify(items));
      showMessage(messageBox, 'Thanks! Your feedback has been saved in this browser as a demonstration.', 'success');
    } catch (_) { showMessage(messageBox, 'Your browser could not save this feedback.', 'error'); }
    feedbackForm.reset(); renderFeedback();
  });
}

const contactForm = document.querySelector('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', event => {
    event.preventDefault();
    if (!contactForm.reportValidity()) return;
    showMessage(document.querySelector('#contact-message'), 'Demo only: your message has not been sent. A real website would need an email service or a backend.', 'success');
    contactForm.reset();
  });
}
