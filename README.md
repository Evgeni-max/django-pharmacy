# Pharmacy Web Application

A full-featured online **pharmacy web application** built with Django. Developed as web-development coursework (BSUIR), it covers a realistic e-commerce-style domain: catalog, user roles, shopping cart, orders, news, reviews and an admin panel.

The repository also contains `lab4/` — a separate implementation of the same pharmacy domain on a **React + Node.js/Express + MongoDB** stack.

## Features

- **Custom user model** with roles (employee / customer), phone & age validation
- **Medication catalog** with departments, suppliers and search/filtering
- **Shopping cart & orders** (cart items, order items, order history)
- **Promo codes, sales and pickup points**
- **Content**: news with a slider, FAQ, company info, partners, vacancies
- **Customer reviews**
- **Role-based access control** and Django admin integration

## Tech stack

| Layer | Technology |
|-------|-----------|
| Backend | Python, Django |
| Database | SQLite (dev) |
| Frontend | Django Templates, HTML/CSS/JS |
| `lab4/` alt stack | React, Node.js, Express, MongoDB, JWT auth |

## Project structure

```
core/            Main Django app (models, views, forms, templates, admin)
pharmacy/        Django project settings & URLs
static/          CSS, JS, images
media/           User-uploaded files (gitignored; folder structure kept)
manage.py        Django entry point
lab4/            Alternative MERN-style implementation
```

## Running

```bash
pip install django
python manage.py migrate
python manage.py runserver
```

App is served at `http://127.0.0.1:8000/`.

> **Note on secrets:** real credentials are never committed. See `lab4/backend/.env.example` for the required environment variables — copy it to `.env` and fill in your own values.

## What this demonstrates

- End-to-end web application design (models → views → templates)
- Relational data modeling for a non-trivial domain
- Authentication, authorization and role-based access
- Working across two stacks (Django and MERN) for the same problem
