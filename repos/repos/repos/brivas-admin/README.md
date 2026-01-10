# 🧾 Brivas Admin — Internal Project Documentation

## Overview
**Brivas Admin** is the internal administrative tool for managing the Brivas platform.  
It provides the company’s internal team with the necessary interface for monitoring, managing, and maintaining Brivas services and data.  

This project serves as the **admin dashboard** for the Brivas ecosystem and is primarily used by the company’s internal staff.

---

## Tech Stack

| Category | Tools / Technologies |
|-----------|----------------------|
| **Framework** | Next.js (React-based) |
| **Styling** | Tailwind CSS, Shadcn UI |
| **Icons** | Lucide React |
| **State Management** | Zustand |
| **Backend Service** | Brivas-admin-backend |
| **Version Control** | GitHub (Ask Stephen for repository access) |

---

## Architecture & Structure
- The project is built on **Next.js**, leveraging both server and client components for performance and scalability.  
- **Zustand** is used for state management.  
  - The main store uses an `index.ts` file to combine multiple smaller stores.  
  - A custom hook `use-brivas-admin.ts` (in the `hooks` folder) accesses these stores.  
  - Due to performance issues, only critical states like authentication are connected through this structure.  
- UI components are built using **Shadcn UI** for a consistent, accessible design system.  
- **Next.js blocks** are used for modular sidebar components and navigation.  

---

## Features & Responsibilities
- **Frontend Development:** Handled primarily by **Melvin Jisieike**.  
- Assisted by an **intern**, who contributed to a few pages and connected them to the backend using Zustand store logic.  
- Implemented **state-driven backend connectivity**, ensuring that admin actions reflect in real-time data updates.  
- Built responsive layouts and reusable UI components for internal dashboards and data views.  

---

## Backend Integration
- Integrated with **Brivas-admin-backend** (handled by **Chigozie**).  
- Data flow and API calls are managed through Zustand stores and hooks.  
- Authentication and user management are fully integrated with the backend API.  

---

## Collaboration & Workflow
- **Frontend Developer:** Melvin Jisieike  
- **Intern Contribution:** Supported on select pages and store connections  
- **Backend Developer:** Chigozie  
- **Design:** UTI  
- **Version Control:** GitHub (company organization)  
- Standard workflow: feature branches + pull requests for review  

---

## Deployment
- **Hosting:** AWS (company-managed server)  
- **Build System:** Yarn for dependency management and build scripts  

---

## Notes for Future Developers
- Request **GitHub access** from **Stephen**.  
- Review `index.ts` in the Zustand store to understand how stores are combined and accessed.  
- `use-brivas-admin.ts` is the main entry point for shared global state.  
- When adding new pages, use **Shadcn UI components** to maintain design consistency.  
- Consider revisiting store connections to improve performance where possible.  

---

## Status
✅ **Live and in production (internal company use)**
