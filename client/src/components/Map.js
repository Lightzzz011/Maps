import React, { useState, useCallback, useEffect } from 'react';
import { GoogleMap, useJsApiLoader, Marker, DirectionsRenderer, InfoWindow } from '@react-google-maps/api';
import { useAuth } from '../contexts/AuthContext';
import { getFirestore, doc, getDoc } from 'firebase/firestore';
import { optimizeRoute } from '../utils/routeOptimizer';

const libraries = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100%',
};

const center = {
  lat: 40.7128, // New York City coordinates as default
  lng: -74.0060,
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
};

function Map() {
  const { currentUser } = useAuth();
  const [stops, setStops] = useState([]);
  const [directions, setDirections] = useState(null);
  const [selectedStop, setSelectedStop] = useState(null);
  const [mapInstance, setMapInstance] = useState(null);
  const db = getFirestore();

 const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY || 'AIzaSyDTiBunJw2_qVV3VZ7K7ycfmyqtiwlejd0',
    libraries,
  });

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

  // Calculate directions when stops change
  useEffect(() => {
    if (stops.length >= 2 && isLoaded) {
      const optimizedStops = optimizeRoute(stops);
      calculateRoute(optimizedStops);
    } else {
      setDirections(null);
    }
  }, [stops, isLoaded]);

  const calculateRoute = useCallback((routeStops) => {
    if (!window.google) return;
    
    const directionsService = new window.google.maps.DirectionsService();
    
    // Origin is the first stop
    const origin = routeStops[0].location;
    // Destination is the last stop
    const destination = routeStops[routeStops.length - 1].location;
    // Waypoints are all stops in between
    const waypoints = routeStops.slice(1, routeStops.length - 1).map(stop => ({
      location: stop.location,
      stopover: true
    }));
    
    directionsService.route(
      {
        origin,
        destination,
        waypoints,
        optimizeWaypoints: true,
        travelMode: window.google.maps.TravelMode.DRIVING,
      },
      (result, status) => {
        if (status === window.google.maps.DirectionsStatus.OK) {
          setDirections(result);
        } else {
          console.error(`Directions request failed: ${status}`);
        }
      }
    );
  }, []);

  const onMapLoad = useCallback((map) => {
    setMapInstance(map);
  }, []);

  const handleMarkerClick = (stop) => {
    setSelectedStop(stop);
  };

  const handleInfoWindowClose = () => {
    setSelectedStop(null);
  };

  if (loadError) return <div>Error loading maps</div>;
  if (!isLoaded) return <div>Loading Maps...</div>;

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={center}
      zoom={10}
      options={options}
      onLoad={onMapLoad}
    >
      {/* Render markers for each stop */}
      {stops.map((stop, index) => (
        <Marker
          key={index}
          position={stop.location}
          icon={{
            url: stop.type === 'delivery' 
              ? 'http://maps.google.com/mapfiles/ms/icons/blue-dot.png' 
              : 'http://maps.google.com/mapfiles/ms/icons/green-dot.png',
            scaledSize: new window.google.maps.Size(40, 40)
          }}
          onClick={() => handleMarkerClick(stop)}
          label={{
            text: (index + 1).toString(),
            color: 'white',
            fontWeight: 'bold'
          }}
        />
      ))}

      {/* Show info window for selected stop */}
      {selectedStop && (
        <InfoWindow
          position={selectedStop.location}
          onCloseClick={handleInfoWindowClose}
        >
          <div>
            <h3>{selectedStop.name}</h3>
            <p>{selectedStop.address}</p>
            <p>Type: {selectedStop.type}</p>
            {selectedStop.notes && <p>Notes: {selectedStop.notes}</p>}
          </div>
        </InfoWindow>
      )}

      {/* Render directions if available */}
      {directions && (
        <DirectionsRenderer
          directions={directions}
          options={{
            suppressMarkers: true,
            polylineOptions: {
              strokeColor: '#4285F4',
              strokeWeight: 5,
            },
          }}
        />
      )}
    </GoogleMap>
  );
}

export default Map;