# SE-2522 Aikyn Turash

Variant 19: **Job Board and Internships**. A1: net salary calculator on plain Node.js (no Express).
Author: Aikyn Turash, 254015.

## Install and run
Requires Node.js 24 LTS.

    npm install
    npm test
    npm start      # http://localhost:3000
    npm run dev    # restart on changes

## Environment variables
| Name | Default | Meaning |
| --- | --- | --- |
| PORT | 3000 | Server port. Set it in the terminal; `.env` is not loaded automatically |

## Formula
pension = 10% of gross; medical = 2% of gross; taxable = max(0, gross − pension − medical − 44 000);
tax = 10% of taxable; net = gross − pension − medical − tax.
Rates and the deduction are in `config.js`. Categories: `tax-free` (taxable = 0) and `taxable`.

## Endpoints
| Method | Path | Result |
| --- | --- | --- |
| GET | / | Form |
| GET | /style.css | Styles |
| POST | /calculate | Result page; 400, 413 |
| GET | /api/calculate?gross=200000 | JSON; 400 |
| GET | /api/history?limit=20 | JSON, newest first; 400 |
| DELETE | /api/history | 204 |
| GET | /api/history.csv | CSV download |
| GET | /history | Last 10 calculations |
| GET | /about | Author information |

Unknown path: 404. Wrong method: 405 with `Allow`. Server error: 500.

## Screenshots
![Form](screenshots/FORM.png)
![Result](screenshots/result.png)
![400 page](screenshots/error400.png)
![Postman](screenshots/GETPOSTMAN.png)

## Decisions
The calculator is a pure function, so it can be tested without a server and reused with Express in A2.
Routes are stored in a Map, which lets 404 and 405 be handled in one place.
History writes go through a promise queue so that simultaneous requests do not overwrite each other.
The variant defines no result categories, so I use `tax-free` and `taxable`, which follow directly from the formula.
