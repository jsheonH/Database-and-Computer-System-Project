# Database-and-Computer-System-Project
## Run Code
**Start frontend**
`cd frontend`
`npm run dev`

**Start backend**
`cd server`
`npm run start`


## IMPORTANT
Our project supports frontend and backend authorization - frontend pages cannot be accessed unless you are logged in and backend routes cannot be accessed without sending valid credentials. 

The backend (express server) implements custom middleware to verify if passed credentials are authenticated with firebase. This requires our backend to assume a firebase service role to make "admin-level" requests to firebase. For security reasons, we have NOT pushed the `.env.local` file containing the firebase service role credentials. 

For the purpose of testing, we have disabled backend auth by default so that when the service key is not provided, the middleware allows calls from anyone. 

Frontend auth will remained enabled as it only relies on a public key to communicate with firebase.


## Frontend
**Framework**: React + Vite

**Dependencies**
- React
- React Router
- Firebase
- TailwindCSS
- GoogleMaps (JS Api Loader)

## Backend
**Framework**: Express.js
**Dependencies**
- Express
- Firebase Admin
- mysql2
- dotenv