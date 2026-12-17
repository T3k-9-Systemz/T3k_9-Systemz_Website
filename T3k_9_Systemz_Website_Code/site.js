'use strict';
const $ = (selector, parent = document) => parent.querySelector(selector);
const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
const nav = $('.navlinks');
const menu = $('.menu');

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) setMenu(false);
});
$('.top').addEventListener('focusout', e => {
  if (e.relatedTarget && !$('.top').contains(e.relatedTarget)) setMenu(false);
});
matchMedia('(max-width: 740px)').addEventListener('change', () => setMenu(false));

const params = new URLSearchParams(location.search);
const filters = $('.filters');
if (filters) {
  filters.hidden = false;
  function show(group) {
    let count = 0;
    for (const card of $$('.project')) {
      card.hidden = group !== 'All' && card.dataset.category !== group;
      if (!card.hidden) count++;
    }
    for (const button of $$('[data-filter]')) button.setAttribute('aria-pressed', String(button.dataset.filter === group));
    $('.count').textContent = count + (count === 1 ? ' project' : ' projects');
  }
  function restore() {
    const filter = new URLSearchParams(location.search).get('filter');
    const item = $$('[data-filter]').find(b => b.dataset.filter.toLowerCase() === filter);
    show(item ? item.dataset.filter : 'All');
  }
  for (const item of $$('[data-filter]')) item.addEventListener('click', () => {
    const url = new URL(location.href);
    const group = item.dataset.filter;
    if(group === 'All') url.searchParams.delete('filter');
    else url.searchParams.set('filter', group.toLowerCase());
    show(group);
    if (url.href !== location.href) {
      try { history.replaceState(null, '', url); } catch { /* Filtering also works from a local folder. */ }
    }
  });
  restore();
  window.addEventListener('popstate', restore);
}

const sides = $('.sides');
if (sides) {
  const img = $('.boardimage');
  const source = img.getAttribute('src');
  const name = $('.viewer').dataset.name;
  sides.hidden = false;
  for(const option of $$('[data-side]')) option.addEventListener('click', () => {
    img.src = source.replace('-F.svg', '-' + option.dataset.side + '.svg');
    img.alt = name + ' PCB, ' + option.textContent.toLowerCase() + ' side';
    for(const b of $$('[data-side]')) b.setAttribute('aria-pressed', String(b === option));
  });
}

// The form stays in this browser. Only the visitor's email application receives a draft.
const form = $('#draft');
if (form) {
  const type = $('#type');
  const service = $('#service');
  const topic = $('#subject');
  const message = $('#message');
  const projectFields = $('.projectfields');
  const feedback = $('.draft-feedback');
  const fallback = $('.manual');
  const inboxes = $$('.emailrow');
  const recipientLabel = $('#recipient');
  function recipientForTopic() {
    const row = inboxes.find(item => item.dataset.topics.split(' ').includes(type.value));
    return $('a', row || inboxes[0]).textContent.trim();
  }
  const knownProjects = {
  "makopad-mk1": "MakoPad Mk1",
  "canendr": "canENDR",
  "bps-analyzer": "BPS Analyzer",
  "t3k9-arkade": "T3k_9 Arkade",
  "engineering-sophomore-solo-project": "My first macropad",
  "weightlifting-calculator": "Weightlifting Calculator",
  "computer-ports-catalog": "Computer Ports Catalog"
};
  const building = params.get('project');
  const projectName = Object.hasOwn(knownProjects, building) ? knownProjects[building] : '';
  const setFromQuery = (field, key) => {
    const val = params.get(key);
    if (val && [...field.options].some(option => option.value === val)) field.value = val;
  };
  setFromQuery(type, 'type');
  setFromQuery(service, 'service');
  function selectedName(field) { return field.options[field.selectedIndex].textContent.trim(); }
  let automaticSubject = '';
  const prompts = {
    question: ['What would you like to know?', 'What are you curious about?'],
    project: ['A short project title', 'What should it do? Include any size limits, parts or design constraints.'],
    collaboration: ['What should we build together?', 'Tell me about your idea and how I could help.'],
    support: ['What do you need help with?', 'Which project are you using? Tell me where you got stuck and what you’ve tried.'],
    bug: ['What went wrong?', 'Which project is affected? Include steps to reproduce the issue, what you expected and what happened instead.']
  };
  function syncForm() {
    recipientLabel.textContent = recipientForTopic();
    fallback.hidden = true;
    feedback.textContent = '';
    const paid = type.value === 'project';
    projectFields.hidden = !paid;
    for(const field of $$('input,select', projectFields)) field.disabled = !paid;
    let next = '';
    if (paid && service.value) next = selectedName(service) + ' project';
    if (type.value === 'question' && projectName) next = 'Question about ' + projectName;
    if (!topic.value.trim() || topic.value === automaticSubject) topic.value = next;
    automaticSubject = next;
    const [subjectHint, messageHint] = prompts[type.value] || prompts.question;
    topic.placeholder = subjectHint;
    message.placeholder = messageHint;
  }
  type.addEventListener('change', syncForm);
  service.addEventListener('change', syncForm);
  form.addEventListener('input', e => {
    if(e.target.setCustomValidity) e.target.setCustomValidity('');
    feedback.textContent = '';
    fallback.hidden = true;
  });
  syncForm();
  form.hidden = false;
  const status = $('.copyfeedback');
  for (const row of inboxes) {
    const address = $('a', row);
    const copyButton = $('.copyaddress', row);
    copyButton.hidden = false;
    copyButton.addEventListener('click', async () => {
      const email = address.textContent.trim();
      try {
        await navigator.clipboard.writeText(email);
        status.textContent = email + ' copied.';
      } catch {
        const range = document.createRange();
        range.selectNodeContents(address);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        status.textContent = 'Address selected. Use your device’s Copy command.';
      }
    });
  }

  function draft() {
    for (const field of $$('[required]', form)) {
      field.setCustomValidity(field.value.trim() ? '' : 'Please fill in this field.');
    }
    if(!form.reportValidity()) return;
    const field = key => form.elements.namedItem(key).value.trim();
    const recipient = recipientForTopic();
    const subject = '[T3k_9 Systemz] ' + selectedName(type) + ' | ' + field('subject');
    const lines = ['Hi Everett,', '', field('message')];
    if(type.value === 'project') {
      lines.push('', 'Service: ' + selectedName(service));
      if(field('budget')) lines.push('Budget: ' + field('budget'));
      if(field('timeline')) lines.push('Timeline: ' + field('timeline'));
    }
    lines.push('', field('name'), field('email'));
    const body = lines.join('\r\n');
    const text = 'To: ' + recipient + '\r\nSubject: ' + subject + '\r\n\r\n' + body;
    return {text, url: 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body)};
  }
  function manualCopy(text, explanation) {
    fallback.hidden = false;
    const box = $('textarea', fallback);
    box.value = text;
    box.focus();
    box.select();
    feedback.textContent = explanation;
  }
  $('.copytext').addEventListener('click', async () => {
    const data = draft();
    if(!data) return;
    try {
      await navigator.clipboard.writeText(data.text);
      fallback.hidden = true;
      feedback.textContent = 'Draft copied. Paste it into your email app to send it.';
    } catch {
      manualCopy(data.text, 'Select and copy this draft into your email app.');
    }
  });
  form.addEventListener('submit', e => {
    e.preventDefault();
    const data = draft();
    if (!data) return;
    if (data.url.length > 1950) {
      manualCopy(data.text, 'This draft is too long for some email apps. Copy the complete message below.');
      return;
    }
    feedback.textContent = 'Send the draft in your email app. If it didn’t open, use Copy draft.';
    window.location.href = data.url;
  });
}

