# InternTrack – Internship Application Management System

## 1. Project Description

InternTrack is a full-stack web application designed to help students manage and track their internship applications in one place.

It allows students to record internship details, monitor application status, and organize their internship search process efficiently.

## 2. Features and Functionality

- User registration and login.
- Secure authentication using JWT.
- Add new internship applications.
- Edit and delete application details.
- Store company name, job role and location.
- Select work mode (Onsite, Offline, Hybrid or Remote).
- Track application status.
- Search and filter internship applications.
- Store application information in MongoDB.

## 3. Technologies Used

**Frontend:**
- React.js
- HTML
- CSS
- JavaScript
- Vite

**Backend:**
- Node.js
- Express.js

**Database:**
- MongoDB Atlas
- Mongoose

**Authentication:**
- JSON Web Token (JWT)
- bcrypt

**Development Tools:**
- Visual Studio Code
- Git
- GitHub

## 4. Application Architecture

InternTrack follows a three-layer architecture.

1. Frontend: React provides the user interface.
2. Backend: Node.js and Express handle API requests and application logic.
3. Database: MongoDB stores user accounts and internship application details.

**Architecture flow:**

React Frontend → Express REST API → Node.js Backend → MongoDB Database

## 5. Setup and Installation

### Prerequisites
- Node.js and npm
- MongoDB Atlas account
- Git
- Visual Studio Code

### Step 1: Clone the repository

```bash
git clone https://github.com/Poorvika-7884/InternTrack.git
cd InternTrack
```

### Step 2: Install backend dependencies

```bash
cd backend
npm install
```

### Step 3: Configure environment variables

Create a `.env` file inside the backend folder.

Add your own MongoDB connection string and JWT secret:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

Never upload your `.env` file to GitHub.

### Step 4: Start the backend

```bash
npm run dev
```

### Step 5: Install frontend dependencies

Open another terminal:

```bash
cd frontend
npm install
```

### Step 6: Start the frontend

```bash
npm run dev
```

Open the local URL shown in the terminal, usually:

http://localhost:5173/

## 6. Screenshots and Demonstration

Add screenshots of the following application screens:

- Login page
- Registration page
- Main dashboard
- Add internship application form
- Application list with search and filters

Screenshots can be added to a folder named `screenshots` in the project repository.

## 7. AI Development Experience – Code0

Code0 was used as an AI development assistant during the development of InternTrack.

Examples of development tasks to document (include only those actually performed using Code0):

1. Frontend development: Assistance with React components, application forms and user interface improvements.
2. Backend development: Assistance with Express API routes for managing internship applications.
3. Database integration: Assistance with MongoDB and Mongoose data handling.
4. Debugging: Assistance with identifying and resolving frontend-backend communication and application errors.
5. Project documentation: Assistance with preparing setup instructions and project documentation.

AI assistance was used to support development, understand errors and improve the implementation. The application was tested during development to verify its functionality.

## 8. Future Enhancements

- Email notifications for application updates.
- Interview scheduling and reminders.
- Resume management.
- Internship recommendations.
- Analytics dashboard for application progress.

## 9. GitHub Repository

https://github.com/Poorvika-7884/InternTrack

## 10. Conclusion

InternTrack provides a simple and organized platform for students to manage internship applications. It helps students maintain application records and track their progress efficiently.

## 6. Screenshots

### Login Page
![login ](screenshots/login.png)

### Dashboard
![dashboard](screenshots/dashboard.png)

### Add Application
![application](screenshots/application.png)

### Application List
![Application List](screenshots/application%20list.png)

## AI Development Experience – Code0

During the development of InternTrack, Code0 was used as an AI-assisted development tool. It helped me understand code, develop features, solve errors, and improve the application. It also supported my learning of full-stack web development.

### Specific Tasks Performed Using Code0

1. **Frontend Development:** Used Code0 for assistance in creating React components and designing the application interface.
2. **Backend Development:** Used Code0 for assistance with Node.js, Express.js, and API development.
3. **Database Integration:** Used Code0 for guidance on connecting MongoDB Atlas and managing application data.
4. **Debugging:** Used Code0 to identify errors and find solutions during development.
5. **Code Explanation:** Used Code0 to understand the project code and improve my knowledge of full-stack development.
