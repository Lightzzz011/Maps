import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import StopList from './StopList';
import { getFirestore, doc, setDoc, getDoc } from 'firebase/firestore';
import { StandaloneSearchBox } from '@react-google-maps/api';

function Sidebar() {
  const { currentUser } = useAuth();
  const [stops, setStops] = useState([]);
  const [searchBox, setSearchBox] = useState(null);
  const [address, setAddress] = useState('');
  const [stopType, setStopType] = useState('delivery');
  const [notes, setNotes] = useState('');
  const db = getFirestore();

  // Load user's saved stops from Firestore
  useEffect(() => {
    if (currentUser) {
      const fetchStops = async () => {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);
          
          if (userDoc.exists() && userDoc.data().stops) {
            setStops(userDoc.data().stops);
          }
        } catch (error) {
          console.error('Error fetching stops:', error);
        }
      };
      
      fetchStops();
    }
  }, [currentUser, db]);

  // Save stops to Firestore whenever they change
  useEffect(() => {
    if (currentUser && stops.length > 0) {
      const saveStops = async () => {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          await setDoc(userDocRef, { stops }, { merge: true });
        } catch (error) {
          console.error('Error saving stops:', error);
        }
      };
      
      saveStops();
    }
  }, [stops, currentUser, db]);

  const onSearchBoxLoad = (ref) => {
    setSearchBox(ref);
    console.log("Search box loaded:", ref); // Add this for debugging
  };

  const handlePlaceChanged = () => {
    if (searchBox) {
      const places = searchBox.getPlaces();
      console.log("Places changed:", places); // Add this for debugging
      if (places && places.length > 0) {
        const place = places[0];
        setAddress(place.formatted_address);
      }
    }
  };

  const addStop = () => {
    if (!address) return;
    
    if (searchBox) {
      const places = searchBox.getPlaces();
      console.log("Adding stop, places:", places); // Add this for debugging
      if (places && places.length > 0) {
        const place = places[0];
        const newStop = {
          id: Date.now().toString(),
          name: place.name || 'Unnamed Location',
          address: place.formatted_address,
          location: {
            lat: place.geometry.location.lat(),
            lng: place.geometry.location.lng()
          },
          type: stopType,
          notes: notes,
          placeId: place.place_id
        };
        
        console.log("New stop created:", newStop); // Add this for debugging
        setStops([...stops, newStop]);
        setAddress('');
        setNotes('');
      } else {
        // Fallback for when places API doesn't return results
        alert("Please select a location from the dropdown after typing");
      }
    } else {
      console.error("Search box not initialized");
    }
  };

  const removeStop = (id) => {
    setStops(stops.filter(stop => stop.id !== id));
  };

  const reorderStops = (newOrder) => {
    setStops(newOrder);
  };

  return (
    <div className="sidebar">
      <h2>Route Planner</h2>
      
      <div className="search-container">
        <StandaloneSearchBox
          onLoad={onSearchBoxLoad}
          onPlacesChanged={handlePlaceChanged}
        >
          <input
            type="text"
            className="search-box"
            placeholder="Enter a location"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
          />
        </StandaloneSearchBox>
        
        <div className="form-group">
          <label>
            <input
              type="radio"
              name="stopType"
              value="delivery"
              checked={stopType === 'delivery'}
              onChange={() => setStopType('delivery')}
            />
            Delivery Stop
          </label>
          <label>
            <input
              type="radio"
              name="stopType"
              value="personal"
              checked={stopType === 'personal'}
              onChange={() => setStopType('personal')}
            />
            Personal Stop
          </label>
        </div>
        
        <div className="form-group">
          <textarea
            className="form-control"
            placeholder="Notes (optional)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
        </div>
        
        <button className="btn btn-primary" onClick={addStop}>
          Add Stop
        </button>
      </div>
      
      <StopList 
        stops={stops} 
        onRemoveStop={removeStop} 
        onReorderStops={reorderStops} 
      />
    </div>
  );
}

export default Sidebar;