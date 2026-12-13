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

## Try APELLO

Browse the doctor directory by specialization or name. Sign in to book a time, check availability, or manage appointments.

| Demo role | Username | Password |
| --- | --- | --- |
| Patient | `patient` | `patient123` |
| Administrator | `ADMIN` | `ADMIN123` |

Use fictional details only. The demo keeps records in the current browser tab. It makes no real reservations and provides no production access controls.

## Platform

The live build uses the [React components](E%20Channel%20Platform/) with React Router and Bootstrap. The [web directory](web/) supplies the application entry point, responsive layout, scheduling screens, and browser-based sample data. The repository also includes Spring Boot services for MySQL. They run separately from the Vercel demo.

| Area | Original features |
| --- | --- |
| Patients | Registration, sign-in, and account management |
| Appointments | Doctor search, scheduling, and cancellation |
| Administration | Doctor profiles, patient records, and schedules |

## Screenshots

These images show the original application.

![Doctor search on the patient home page](Images/IMG-20250619-WA0030.jpg)

| Patient registration | Admin panel for adding a patient |
| :---: | :---: |
| ![Registration form](Images/IMG-20250619-WA0031.jpg) | ![Patient registration form](Images/IMG-20250619-WA0032.jpg) |

## Run locally

Install Node.js and npm, then build the same files Vercel serves.

```sh
git clone https://github.com/AmjadAzward/E-Channel-Platform.git
cd E-Channel-Platform
npm ci
npm run build
npx serve -s dist
```

Open the local URL printed by the server. Vercel builds the `main` branch and publishes `dist/`.
