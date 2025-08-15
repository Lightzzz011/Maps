import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { LoadScript } from '@react-google-maps/api';
import './App.css';

// Components
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import Map from './components/Map';

// Auth components
import Login from './components/Login';
import Register from './components/Register';

const libraries = ['places'];

function App() {
  const { currentUser, loading } = useAuth();

  const ProtectedRoute = ({ children }) => {
    if (loading) return <div>Loading...</div>;
    if (!currentUser) return <Navigate to="/login" />;
    return children;
  };

  return (
    <div className="App">
      <LoadScript
        googleMapsApiKey={
          import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDTiBunJw2_qVV3VZ7K7ycfmyqtiwlejd0'
        }
        libraries={libraries}
      >
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <div className="app-container">
                  <Sidebar />
                  <div className="map-container">
                    <Header />
                    <Map />
                  </div>
                </div>
              </ProtectedRoute>
            }
          />
        </Routes>
      </LoadScript>
    </div>
  );
}

export default App;
