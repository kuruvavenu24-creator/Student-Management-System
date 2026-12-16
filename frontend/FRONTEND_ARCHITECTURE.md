# Frontend Architecture & Backend Integration Readiness

## Overview

The **Enterprise Student Management System** frontend is organized as a pure-frontend (`HTML5 + CSS3 + Vanilla JavaScript ES6+`) architecture prepared for future **Node.js / Express.js** or **Django** REST integration and **MySQL** relational persistence.

No backend server, database connection, authentication verification, or browser storage database simulation (`localStorage` / `sessionStorage`) is present in this phase.

---

## Directory Structure

```text
index.html                      # Institutional architecture & workspace entry (no role-based auth)
pages/
├── login.html                  # Single common authentication page (Email or Username + Password)
├── forgot-password.html        # Password recovery request interface
├── reset-password.html         # Recovery code & password reset interface
├── admin/                      # Dedicated Admin Portal (17 pages)
├── faculty/                    # Dedicated Faculty Portal (9 pages)
└── student/                    # Dedicated Student Portal (9 pages)
frontend/
├── assets/favicon.svg          # Vector icon asset
├── css/                        # Modular CSS3 architecture (@layer reset, base, layout, components, utilities, responsive)
│   └── portals/                # Portal-specific layouts & color accents (admin.css, faculty.css, student.css)
└── js/
    ├── config.js               # Runtime mode, backend endpoint contracts, and portal page registry (SMSConfig)
    ├── dom.js                  # Safe DOM helpers, responsive drawer, password toggles, native <dialog> confirm modal (SMSDom)
    ├── validators.js           # Shared client-side validators & form binder (SMSValidation)
    ├── core/
    │   ├── feedback.js         # Accessible popover="manual" toasts, live announcements, button spinners (SMSFeedback)
    │   └── table-engine.js     # Reusable multi-filter, Intl.Collator sorting, & pagination engine (SMSTableEngine)
    ├── services/
    │   └── api.service.js      # Unimplemented backend adapter returning honest pending-backend statuses (SMSDataService)
    ├── portals/
    │   ├── shell.js            # Shared portal topbar, search shortcuts, tab keyboard navigation, & logout confirmation (SMSShell)
    │   ├── auth.js             # Unified authentication & recovery flow validation (SMSAuth)
    │   ├── admin.js            # Admin Portal controllers (SMSAdmin)
    │   ├── faculty.js          # Faculty Portal controllers (SMSFaculty)
    │   └── student.js          # Student Portal controllers (SMSStudent)
    └── main.js                 # Page bootstrapper dispatching to active portal initializer
```

---

## Backend Integration Boundaries

1. **Common Authentication & Role Routing:**
   - All users submit credentials through [pages/login.html](file:///pages/login.html) (`POST /api/auth/login`).
   - The backend must authenticate credentials, inspect the user's server-side role (`Admin`, `Faculty`, `Student`), issue HTTP-only session tokens/cookies, and enforce role-based access control on every API route and portal view.
2. **Data Service Replacement (`frontend/js/services/api.service.js`):**
   - Set `SMSConfig.BACKEND.connected = true` and configure `SMSConfig.BACKEND.apiBaseUrl` once REST endpoints exist.
   - Replace `pendingBackendResponse(...)` calls in `SMSDataService` with authenticated `fetch()` requests targeting the mapped endpoints in `SMSConfig.ENDPOINTS`.
3. **Dynamic Lookup Hydration:**
   - Select inputs across forms (`#department`, `#course`, `#academic-year`, `#enrollment-student`, `#attendance-course`, `#grade-course`, etc.) ship with only default prompt options and should be hydrated from API responses on page initialization.
4. **Empty State Replacement:**
   - Once real database records load, populate `<tbody/>` rows with `data-*` attributes matching filter names and run `SMSTableEngine.attach(...)` / `refresh()` to activate live client filtering, sorting, and pagination without modifying HTML templates.
