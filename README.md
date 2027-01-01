Frontend: https://project-manager-web-wmcb.onrender.com/
API base URL: https://project-manager-api-rhgg.onrender.com/api

If the backend service is inactive for a long period of time, it may take a minute to wake up and work the initial request.

Creating and Managing Projects:

•	Enter project name AND description in the form (need both fields to be filled)
•	Press the Add project button to create the record
•	Select Edit to modify an existing project.
•	Select Delete to remove a project and its associated issues and comments together.

Creating and Managing Issue:

•	Press View issues button underneath existing project.
•	Enter Issues name AND description in the form (need both fields to be filled)
•	Press the Add Issue button to create the record
•	Use Edit and Delete button to manage Issues

Issue status can be managed using buttons

•	Start – Changes open issue to in_progress
•	Pause - Changes in_progress issue to open
•	Close – Changes in_progress issue to closed
•	Reopen – Returns closed issue to open

Creating and Managing Comments:

•	Select View Comments underneath a preexisting issue
•	Enter Authors name and Comment description
•	Select Add Comment button to create the comment.
•	Existing comments can be modified or removed using Edit and Delete buttons

Running application locally:

•	Clone or download repository from GitHub
•	Create PostgreSQL database on pgAdmin 4, and import schema.sql
•	Configure .env file using variables in .env.example file and the relevant database credentials
•	Install backend and frontend dependencies using npm install in both directories.
•	Use npm start in project root directory to start backend
•	Open another terminal and cd into the frontend directory, then execute npm run dev
•	Ensure both frontend and backend can communicate, then open the port provided by the frontend.
