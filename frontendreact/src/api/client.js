import axios from 'axios';

// Ensure this matches your Spring Boot server port
const API_URL = 'http://localhost:8080/api';

const client = axios.create({
  baseURL: API_URL,
  // CRITICAL: This is mandatory for CORS/session management to work.
  // It tells the browser to send and receive the JSESSIONID cookie.
  withCredentials: true, 
  headers: {
    'Content-Type': 'application/json',
  },
});

export default client;