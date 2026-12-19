'use strict';

const frame = document.getElementById('page');
const results = document.getElementById('results');
const summary = document.getElementById('summary');
let passes = 0;
let failures = 0;

function row(pass, name, detail) {
  const line = document.createElement('tr');
  if (!pass) line.className = 'fail';
  const result = document.createElement('td');
  result.className = 'result';
  result.textContent = pass ? 'PASS' : 'FAIL';
  const label = document.createElement('td');
  label.textContent = name;
  const message = document.createElement('td');
  message.className = 'message';
  const code = document.createElement('code');
  code.textContent = detail;
  message.appendChild(code);
  line.append(result, label, message);
  results.appendChild(line);
  if (pass) passes++;
  else failures++;
}

function check(name, action) {
  let pass = false;
  let detail = '';
  try {
    pass = Boolean(action());
  } catch (error) {
    detail = error.name + ': ' + error.message;
  }
  row(pass, name, detail || (pass ? 'ok' : 'no match'));
}

frame.addEventListener('load', function () {
  const doc = frame.contentDocument;
  const $ = function (selector) { return doc.querySelector(selector); };
  const $$ = function (selector) { return Array.from(doc.querySelectorAll(selector)); };

  check('page has en-GB language', () => doc.documentElement.lang === 'en-GB');
  check('page has a title', () => doc.title.length > 10);
  check('viewport meta is present', () => Boolean($('meta[name="viewport"]')));
  check('description meta is present', () => Boolean($('meta[name="description"]')));
  check('stylesheet is linked', () => Boolean($('link[rel="stylesheet"][href="css/styles.css"]')));
  check('skip link targets main', () => $('.skip-link') && $('.skip-link').getAttribute('href') === '#main');
  check('main can receive focus', () => $('#main') && $('#main').getAttribute('tabindex') === '-1');
  check('exactly one main element', () => $$('main').length === 1);
  check('navigation is labelled', () => $('nav') && $('nav').getAttribute('aria-label') === 'Main');
  check('every section has a first heading', () => $$('main > section').every(s => /^H1$/.test(s.querySelector('h1')?.tagName || '')));
  check('each view has its own h1', () => $$('#register-view h1, #form-view h1, #stats-view h1').length === 3);
  check('no duplicate ids', () => {
    const ids = $$('[id]').map(el => el.id);
    return new Set(ids).size === ids.length;
  });
  check('all form controls have labels', () => $$('input, select, textarea').every(el => el.id && $(`label[for="${el.id}"]`)));
  check('all buttons declare a type', () => $$('button').every(el => el.getAttribute('type')));
  check('table has a caption', () => Boolean($('table caption')));
  check('table headers use scope', () => $$('th').every(el => el.getAttribute('scope')));
  check('dialogs are labelled', () => $$('dialog').every(el => el.getAttribute('aria-labelledby')));
  check('described-by targets exist', () => $$('[aria-describedby]').every(el =>
    el.getAttribute('aria-describedby').split(/\s+/).every(id => doc.getElementById(id))));
  check('no heading level skips', () => {
    return $$('main > section').every(section => {
      const levels = Array.from(section.querySelectorAll('h1, h2, h3, h4')).map(h => Number(h.tagName[1]));
      return levels.every((level, index) => index === 0 ? level === 1 : level <= levels[index - 1] + 1);
    });
  });
  check('result count is a live region', () => $('#result-count') && $('#result-count').getAttribute('role') === 'status');
  check('status notice is a live region', () => $('#status') && $('#status').getAttribute('role') === 'status');
  check('alerts use role=alert', () => $$('.notice.error').every(el => el.getAttribute('role') === 'alert'));
  check('form errors start hidden', () => $$('.field-error').every(el => el.hidden));
  check('form disables browser validation', () => $('#patient-form').hasAttribute('novalidate'));
  check('nav marks the current page', () => $('.navigation [aria-current="page"]') !== null);
  check('search input uses type=search', () => $('#search').getAttribute('type') === 'search');
  check('email input uses type=email', () => $('#email').getAttribute('type') === 'email');
  check('mobile input uses numeric inputmode', () => $('#mobile').getAttribute('inputmode') === 'numeric');
  check('age hint is linked to the date field', () => $('#dob').getAttribute('aria-describedby').includes('dob-help'));

  summary.textContent = passes + ' passed, ' + failures + ' failed';
  summary.className = 'summary ' + (failures ? 'fail' : 'pass');
  document.title = (failures ? 'FAIL ' : 'PASS ') + passes + ' passed / ' + failures + ' failed | Markup checks';
  window.testSummary = { passes, failures };
});
