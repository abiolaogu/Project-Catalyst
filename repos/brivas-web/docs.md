# 🧾 Brivas-web — Internal Project Documentation

## Overview
**Brivas-web** is the frontend application for the Brivas platform.  
It serves as the main user interface for accessing Brivas services and communicates with the backend service (**Brivas-api**) to handle data operations and authentication.

The project is actively deployed on the company’s AWS infrastructure.

---

## Tech Stack

| Category | Tools / Technologies |
|-----------|----------------------|
| **Framework** | Next.js (React-based) |
| **Styling** | Tailwind CSS, Shadcn UI |
| **Icons** | Lucide React |
| **State Management** | Zustand |
| **Version Control** | GitHub (Ask Stephen for repository access) |
| **Package Manager** | Yarn |

---

## Architecture & Structure
- Follows the **App Router** structure of Next.js.  
- **`clientlayout.tsx`** and **`authprotected.tsx`** manage route protection and conditional access.  
- **`middleware.tsx`** enforces authentication and handles protected route logic.  
- **Cookies** are used for maintaining user sessions and authentication states.  
- **Shadcn UI** provides standardized, accessible UI components for consistent design across the project.

---

## Backend Integration
- Frontend communicates with **Brivas-api**, developed by **Chigozie** and **Ope**.  
- All API endpoints are consumed via **REST**.  
- Authentication and authorization handled through **tokens stored in cookies**.  

---

## Collaboration & Workflow
- **Frontend Developer:** Melvin Jisieike  
- **Intern Contribution:** Assisted on two routes and responsive design adjustments  
- **Backend Developers:** Chigozie, Ope  
- **Design:** UTI  
- **Version Control:** GitHub (company organization)  
- Workflow: feature branches + pull requests for code review  

---

## Deployment
- **Hosting:** AWS (company-managed server)  
- **Build Commands:** Uses Yarn for dependency management and build scripts  

---

## Notes for Future Developers
- Ensure you have **GitHub access** (contact **Stephen**).  
- Authentication logic depends on **middleware** and **cookies** — review `authprotected.tsx` and `middleware.tsx` before adding new routes.  
- Wrap all new pages with **`clientlayout.tsx`** for consistent layout structure.  
- Use **Shadcn UI** for all new UI components to maintain design consistency.  
- Use **Zustand** for managing global or persistent application state.  

---

## Status
✅ **Live and running on AWS production server**
