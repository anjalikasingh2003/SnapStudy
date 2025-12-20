# SnapStudy Project

StudySnap is a web application designed to help students manage their study materials and collaborate on topics. This project consists of a backend API built with Python and a frontend application built with modern web technologies.


## Backend

The backend is responsible for handling data and business logic. It includes:

- **main.py**: Entry point for the backend application.
- **models.py**: Defines the data models used in the application.
- **database.py**: Manages the database connection and configuration.
- **routers/topics.py**: Contains routing logic for handling requests related to topics.
- **requirements.txt**: Lists the required Python packages for the backend.

## Frontend

The frontend is responsible for the user interface and user experience. It includes:

- **src/**: Contains the source code for the frontend application, including components and styles.
- **index.html**: The main HTML file serving as the entry point for the web application.
- **package.json**: Configuration file for npm, listing dependencies and scripts.

## Setup Instructions

1. **Clone the repository**:
   ```
   git clone =https://github.com/anjalikasingh2003/SnapStudy.git
   ```

2. **Backend Setup**:
   - Create a file:
      ```
     backend/.env
     ```
      Add:
      ```
     GOOGLE_API_KEY="your_api_key_here"

     ```
      Or paste your key inside backend/routers/rag.py if you prefer.
   - Navigate to the backend directory:
     ```
     cd backend
     ```
     Install the required Python packages:
     ```
     pip install -r requirements.txt
     ```
      ```
     pip install  pytesseract Pillow
     ``` 

3. **Frontend Setup**:
   - Navigate to the frontend directory:
     ```
     cd ../frontend
     ```
   - Install the required npm packages:
     ```
     npm install
     ```
4. **Extension Setup**:
   - Open Chrome → Extensions → Enable Developer Mode
   - Click Load unpacked
   - Select the extension/ folder



## Usage

- To start the backend server, first you have to download free Gemini key and paste it in backend/.env GOOGLE_API_KEY="", then run:
  ```
  uvicorn backend.main:app --reload --port 8000
  ```
- Backend runs at:
  ```
  http://localhost:8000
   
  ```
- To start the frontend application, run:
  ```
  cd frontend
  npm run dev
  ```
- Frontend runs at:
  ```
  http://localhost:5173
   
  ```
