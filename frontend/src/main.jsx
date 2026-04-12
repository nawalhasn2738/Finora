import React from 'react'
import ReactDOM from 'react-dom/client'
import { GoogleOAuthProvider } from '@react-oauth/google'
import App from './App'

// PLEASE REPLACE THIS WITH YOUR REAL GOOGLE CLIENT ID!
const GOOGLE_CLIENT_ID = "819179995102-2hb54pernmhiejkudg7b16dmge4beq4m.apps.googleusercontent.com";

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <App />
    </GoogleOAuthProvider>
  </React.StrictMode>
)
