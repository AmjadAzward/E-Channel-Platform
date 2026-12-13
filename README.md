<div align="center">

![E-Channel Platform](Images/banner.svg)

[![Live demo on Vercel](https://img.shields.io/badge/Live_demo-Vercel-111827?style=for-the-badge&logo=vercel)](https://e-channel-platform.vercel.app/)
![React](https://img.shields.io/badge/React-0969A6?style=for-the-badge&logo=react&logoColor=white)
![Spring Boot](https://img.shields.io/badge/Spring_Boot-368526?style=for-the-badge&logo=springboot&logoColor=white)
![MySQL](https://img.shields.io/badge/MySQL-006C86?style=for-the-badge&logo=mysql&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=111111)

**Find a doctor by specialty, choose a time, and manage upcoming visits.**

[Try the demo](https://e-channel-platform.vercel.app/) · [Screenshots](#screenshots) · [Run locally](#run-locally)

</div>

## Booking demo

Choose a specialty and a date in the next seven days. Select a time and click **Book visit**. The visit appears under **My appointments**, where you can cancel it to reopen the time slot.

The Vercel demo uses sample doctors and saves visits in the current browser. It makes no real reservations.

## Original platform

The [original source](E%20Channel%20Platform/) contains React components and Java Spring Boot services backed by MySQL. The React project is missing its entry point, package manifest, and some imported files. The standalone [demo](web/) uses HTML, CSS, and JavaScript and runs independently of those services.

| Area | Original features |
| --- | --- |
| Patients | Registration, sign-in, and account management |
| Appointments | Doctor search, scheduling, and cancellation |
| Administration | Doctor profiles, patient records, and schedules |

## Screenshots

These images show the original application.

![Doctor search on the patient home page](Images/IMG-20250619-WA0030.jpg)

| Patient registration | Admin panel for adding a doctor |
| :---: | :---: |
| ![Registration form](Images/IMG-20250619-WA0031.jpg) | ![Doctor profile form](Images/IMG-20250619-WA0032.jpg) |

## Run locally

With Python 3 installed, run the following commands.

```sh
git clone https://github.com/AmjadAzward/E-Channel-Platform.git
cd E-Channel-Platform
python3 -m http.server 8000 --directory web
```

Open [localhost on port 8000](http://localhost:8000). Vercel publishes the same `web/` directory from the `main` branch.
