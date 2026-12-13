# 💼 Personal Portfolio

Welcome to my personal portfolio repository.

This project is a modern portfolio website built to showcase my professional experience, technical skills, and software development projects. It also includes a simple CMS that allows me to manage portfolio content without modifying the source code.

---

## 👨‍💻 About Me

I'm a Fullstack Web Developer who enjoys building modern, scalable, and maintainable web applications. My primary expertise includes backend development with Laravel and frontend development using React and Next.js.

This portfolio serves as a central place to showcase my work, experiences, and technologies that I use in my daily development.

---

## ✨ Features

* Responsive Portfolio Website
* Portfolio CMS
* Dynamic Project Management
* Dynamic Work Experience Management
* Dynamic Skills Management
* Cloudinary Image Support
* Contact Form
* Authentication for CMS
* Supabase Integration
* Modern UI built with ShadCN UI

---

## 🛠️ Tech Stack

### Frontend

* Next.js
* React
* TypeScript
* Tailwind CSS
* ShadCN UI
* Lucide React

### Backend

* Next.js Route Handlers
* Supabase

### Services

* Supabase Database
* Cloudinary
* Resend Email API

---

## 📂 Project Structure

```text
app/
components/
lib/
public/

├── app
│   ├── api
│   └── mft-ctrl-7x9k   # obscure CMS routes
│       ├── page.tsx    # CMS dashboard
│       └── access      # login (username + password)
│
├── components
│   ├── cms
│   └── ui
│
├── lib
└── public
```

### CMS login credentials (env)

```bash
CMS_USERNAME=your-username
CMS_PASSWORD=your-strong-password
```

Login URL: `/mft-ctrl-7x9k/access`  
CMS URL: `/mft-ctrl-7x9k`

---

## 📸 Portfolio CMS

The built-in CMS allows me to manage portfolio content easily, including:

* Personal Information
* Skills
* Projects
* Project Images
* Work Experiences

All portfolio data is stored in Supabase, while project images are hosted on Cloudinary.

---

## 🎯 Purpose

This repository is created as my personal portfolio to demonstrate my experience, coding style, UI development, and software architecture.

It represents how I build modern web applications using current technologies and best practices.

---

## 📄 License

This project is intended for personal portfolio purposes.

Feel free to explore the source code for learning and inspiration, but please do not copy or redistribute it as your own work.

---

**Made with ❤️ using Next.js, TypeScript, ShadCN UI, and Supabase.**
