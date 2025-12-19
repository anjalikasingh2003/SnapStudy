# StudySnap Project

StudySnap is a web application designed to help students manage their study materials and collaborate on topics. This project consists of a backend API built with Python and a frontend application built with modern web technologies.

## Project Structure

```
studysnap
├── backend
│   ├── main.py
│   ├── models.py
│   ├── database.py
│   ├── routers
│   │   └── topics.py
│   └── requirements.txt
├── frontend
│   ├── src
│   ├── index.html
│   └── package.json
└── README.md
```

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
   git clone <repository-url>
   cd studysnap
   ```

2. **Backend Setup**:
   - Navigate to the backend directory:
     ```
     cd backend
     ```
   - Install the required Python packages:
     ```
     pip install -r requirements.txt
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

## Usage

- To start the backend server, run:
  ```
  python main.py
  ```

- To start the frontend application, run:
  ```
  npm start
  ```

## Contributing

Contributions are welcome! Please open an issue or submit a pull request for any improvements or bug fixes.

## License

This project is licensed under the MIT License. See the LICENSE file for details.