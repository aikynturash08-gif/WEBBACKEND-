# Assignment 2 — Variant 19: Job Board and Internships

## Setup & Run
```bash
npm install
npm test
npm start
```

## Page Routes
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | Home page |
| GET | `/vacancies` | List vacancies with search, filter, sort, pagination |
| GET | `/vacancies/new` | Create vacancy form |
| POST | `/vacancies` | Create vacancy (303 redirect) |
| GET | `/vacancies/:id` | Vacancy details |
| GET | `/vacancies/:id/edit` | Edit vacancy form |
| POST | `/vacancies/:id` | Update vacancy (303 redirect) |
| POST | `/vacancies/:id/delete` | Delete vacancy (303 redirect) |
| GET | `/calculator` | Net salary calculator (A1) |
| GET | `/about` | Student & variant info |

## JSON API Endpoints
| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/api/vacancies` | List vacancies |
| GET | `/api/vacancies/:id` | Single vacancy JSON or 404 |
| GET | `/api/calculate` | Net salary breakdown JSON |

## Business Rules
- `salaryTo >= salaryFrom` (`400 BadRequest` if violated).
- `deadline` must be a future date (`400 BadRequest` if violated).
- Unique `(title, company, city)` vacancy (`409 Conflict` on duplicate).
- Salary deduction rates live in `config/config.js` (pension 10%, medical 2%, income tax 10% on max(0, gross - pension - medical - deduction)).
## Screenshots

### List with filters
![List with filters](screenshots/1.png)

### Form with validation errors
![Form with validation errors](screenshots/2.png)

### Vacancy details
![Vacancy details](screenshots/3.png)

### 404 Not Found page
![404 page](screenshots/4.png)

### XSS test (<script>alert(1)</script>)
![XSS test](screenshots/5.png)