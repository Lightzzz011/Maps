// This utility uses the Distance Matrix API to optimize the route
export const optimizeRoute = async (stops) => {
  if (!stops || stops.length <= 2) return stops;
  
  // If Google Maps API is not loaded yet, return original stops
  if (!window.google) return stops;
  
  try {
    const service = new window.google.maps.DistanceMatrixService();
    
    // Extract locations from stops
    const locations = stops.map(stop => stop.location);
    
    // Get distance matrix
    const response = await new Promise((resolve, reject) => {
      service.getDistanceMatrix(
        {
          origins: locations,
          destinations: locations,
          travelMode: window.google.maps.TravelMode.DRIVING,
        },
        (response, status) => {
          if (status === 'OK') {
            resolve(response);
          } else {
            reject(new Error(`Distance Matrix request failed: ${status}`));
          }
        }
      );
    });
    
    // Use nearest neighbor algorithm to find optimized route
    const optimizedIndices = nearestNeighborTSP(response.rows);
    
    // Reorder stops based on optimized indices
    return optimizedIndices.map(index => stops[index]);
  } catch (error) {
    console.error('Error optimizing route:', error);
    return stops;
  }
};

// Nearest Neighbor algorithm for Traveling Salesman Problem
function nearestNeighborTSP(distanceMatrix) {
  const n = distanceMatrix.length;
  const visited = new Array(n).fill(false);
  const path = [0]; // Start with the first stop
  
  visited[0] = true;
  
  while (path.length < n) {
    const current = path[path.length - 1];
    let nearest = -1;
    let minDistance = Infinity;
    
    for (let i = 0; i < n; i++) {
      if (!visited[i]) {
        const distance = distanceMatrix[current].elements[i].distance.value;
        if (distance < minDistance) {
          minDistance = distance;
          nearest = i;
        }
      }
    }
    
    if (nearest !== -1) {
      path.push(nearest);
      visited[nearest] = true;
    } else {
      break;
    }
  }
  
  return path;
}