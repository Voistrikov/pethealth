# 🐾 Pethealth

![React](https://img.shields.io/badge/React-19.0-blue?logo=react&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-v7-red?logo=react-router&logoColor=white)
![Status](https://img.shields.io/badge/Status-Active-success)

## 📖 Project Overview
**Pethealth** is a comprehensive, digital pet health management platform developed as a university software engineering project. Designed to serve as a modern centralized hub (analogous to national pet registries), it connects **Pet Owners** and **Veterinarians**. The platform facilitates seamless pet health tracking, secure ownership transfers, appointment scheduling, and features a robust missing pet recovery system.

---

## ✨ Features

### 🔍 Common & Public Platforms
* **Missing Pets Portal:** A dedicated, fully functional hub with active lost and found listings.
* **Interactive Reporting Wizard:** A multi-step form to report missing or found pets, equipped with strict validation to prevent duplicate entries for the same pet.
* **Advanced Search & Filtering:** Filter missing pets by type, status, and precise location.
* **Dynamic Landing Page:** Real-time data integration (fetching directly from the JSON database) to showcase active pets, replacing static placeholders, alongside a beautifully styled FAQ section.

### 🧑‍💼 For Pet Owners
* **Owner Onboarding:** A smart, multi-step registration wizard featuring input validation, photo uploads, and session memory across steps.
* **Profile Management:** A dedicated dashboard for owners to view and edit personal and contact information.
* **Returned Pet Declaration:** A specialized form allowing owners to officially mark a previously lost pet as "found and safe," instantly updating the database status.
* **Appointment Booking:** Streamlined interface for finding clinics and scheduling veterinary appointments.

### 🩺 For Veterinarians
* **Vet Onboarding:** Specialized registration wizard tailored for veterinary professionals.
* **Patient Search & Registration:** A comprehensive patient search interface with quick-access shortcuts to register new pets (including photo upload capabilities).
* **Secure Ownership Transfer:** A formalized system for vets to initiate and complete the secure transfer of a pet from one owner to another.
* **Appointment Management:** Detailed views for upcoming consultations, calendar schedules, patient history, and scheduling.

---

## 🛠️ Tech Stack & Dependencies

* **Frontend Framework:** React (v19)
* **Routing:** React Router Dom (v7)
* **Maps & Geolocation:** Leaflet & React-Leaflet
* **Scheduling & Calendars:** FullCalendar & React Big Calendar
* **Document Generation:** `react-to-print` (for generating official pet health booklets)
* **Icons & UI Elements:** Lucide React & React Icons
* **Backend / Database:** `json-server` (Mock REST API) serving data from `src/data/users.json`

---

## 📁 Folder Structure

Below is an overview of the key directories and files in this project:

```text
src/
├── components/          # Reusable UI components
│   ├── owner/          # Components specific to Pet Owners (Scheduler, Navbar, etc.)
│   └── vet/            # Components specific to Vets (AddPetWizard, TransferPetWizard, Calendar, etc.)
├── data/                # Mock database and static data
│   ├── faq.json        # FAQ content
│   └── users.json      # Main JSON database file for json-server
├── pages/               # Main application pages
│   ├── owner/          # Pages for Owners (Profile, Pets, Bookings, Reviews, etc.)
│   └── vet/            # Pages for Vets (Homepage, Patient, Transfer, etc.)
├── styles/              # Custom stylesheet overrides
├── App.js               # Root component and client-side routing setup
└── index.js             # Application entry point
```

---

## 🚀 Installation & Setup Instructions

To run this project locally, you will need to start both the mock backend server and the React development server.

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Installation
Clone the repository and install the required dependencies:

```bash
# Clone the repository
git clone <your-repository-url>

# Navigate to the project directory
cd pethealth

# Install project dependencies
npm install
```

*Note: All library dependencies (such as `@fullcalendar`, `leaflet`, `lucide-react`, `react-to-print`, `react-big-calendar`, and `moment`) will be installed automatically by `npm install` based on the `package.json` file.*

### 3. Start the Mock Backend (`json-server`)
The application relies on a mock database server to store and manage user, vet, and pet profiles. Start it on port `5000` with the following command:

```bash
npx json-server --watch src/data/users.json --port 5000
```

### 4. Start the React Application
In a separate terminal window, start the React development server:

```bash
npm start
```

Open [http://localhost:3000](http://localhost:3000) to view the application in your browser.
