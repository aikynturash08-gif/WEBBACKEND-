const fs = require('node:fs/promises');
const path = require('node:path');
const { escapeHtml } = require('./http-utils');

const STUDENT = { name: 'Aikyn Turash', id: '254015', variant: 19, domain: 'Job Board and Internships' };

const money = (n) => `${n.toLocaleString('en-US', { maximumFractionDigits: 2 })} KZT`;

const footer = `<footer>${STUDENT.name} · Student ID ${STUDENT.id}</footer>`;

function layout(title, content) {
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <link rel="stylesheet" href="/style.css">
</head>
<body>
  <main>${content}</main>
  ${footer}
</body>
</html>`;
}

async function formPage(value = '', errors = {}) {
  const template = await fs.readFile(path.join(__dirname, '..', 'public', 'index.html'), 'utf8');
  const list = Object.values(errors).map((m) => `<li>${escapeHtml(m)}</li>`).join('');
  return template
    .replace('{{errors}}', () => (list ? `<ul class="errors" role="alert">${list}</ul>` : ''))
    .replace('{{gross}}', () => escapeHtml(value));
}

function resultPage({ input, result }) {
  const label = result.category === 'taxable' ? 'Taxable: income tax applies' : 'Tax-free: no income tax';
  return layout('Result', `
    <h1>Your net salary</h1>
    <p class="badge ${result.category}">${label}</p>
    <dl>
      <dt>Gross salary</dt><dd>${money(input.gross)}</dd>
      <dt>Pension (10%)</dt><dd>${money(result.pension)}</dd>
      <dt>Medical insurance (2%)</dt><dd>${money(result.medical)}</dd>
      <dt>Standard deduction</dt><dd>${money(result.standardDeduction)}</dd>
      <dt>Taxable income</dt><dd>${money(result.taxableIncome)}</dd>
      <dt>Income tax (10%)</dt><dd>${money(result.incomeTax)}</dd>
      <dt><strong>Net salary</strong></dt><dd><strong>${money(result.netSalary)}</strong></dd>
    </dl>
    <p><a href="/">Calculate again</a> · <a href="/history">Last 10 calculations</a></p>`);
}

function historyPage(items) {
  const rows = items.map((i) => `<tr>
      <td>${escapeHtml(i.createdAt)}</td>
      <td>${money(i.input.gross)}</td>
      <td>${money(i.result.netSalary)}</td>
      <td>${escapeHtml(i.result.category)}</td>
    </tr>`).join('');
  return layout('History', `
    <h1>Last 10 calculations</h1>
    <div class="scroll"><table>
      <tr><th>Date</th><th>Gross</th><th>Net</th><th>Category</th></tr>
      ${rows || '<tr><td colspan="4">No calculations yet</td></tr>'}
    </table></div>
    <p><a href="/">Calculate again</a></p>`);
}

const aboutPage = () => layout('About', `
    <h1>About</h1>
    <p>Name: ${STUDENT.name}</p>
    <p>Student ID: ${STUDENT.id}</p>
    <p>Variant ${STUDENT.variant}: ${STUDENT.domain}</p>
    <p><a href="/">Back to the calculator</a></p>`);

const messagePage = (title, message) =>
  layout(title, `<h1>${title}</h1><p>${message}</p><p><a href="/">Back to the calculator</a></p>`);

module.exports = { formPage, resultPage, historyPage, aboutPage, messagePage };
