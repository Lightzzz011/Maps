const admin = require('../config/firebaseConfig');
const db = admin.firestore();

// Get all routes for a user
exports.getRoutes = async (req, res) => {
  try {
    const userId = req.user.uid;
    const routesSnapshot = await db.collection('routes')
      .where('userId', '==', userId)
      .get();
    
    const routes = [];
    routesSnapshot.forEach(doc => {
      routes.push({
        id: doc.id,
        ...doc.data()
      });
    });
    
    res.status(200).json(routes);
  } catch (error) {
    console.error('Error getting routes:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create a new route
exports.createRoute = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { name, stops } = req.body;
    
    if (!name || !stops || !Array.isArray(stops)) {
      return res.status(400).json({ message: 'Invalid route data' });
    }
    
    const routeData = {
      userId,
      name,
      stops,
      createdAt: admin.firestore.FieldValue.serverTimestamp(),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    const routeRef = await db.collection('routes').add(routeData);
    
    res.status(201).json({
      id: routeRef.id,
      ...routeData
    });
  } catch (error) {
    console.error('Error creating route:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get a route by ID
exports.getRouteById = async (req, res) => {
  try {
    const userId = req.user.uid;
    const routeId = req.params.id;
    
    const routeDoc = await db.collection('routes').doc(routeId).get();
    
    if (!routeDoc.exists) {
      return res.status(404).json({ message: 'Route not found' });
    }
    
    const routeData = routeDoc.data();
    
    // Check if the route belongs to the user
    if (routeData.userId !== userId) {
      return res.status(403).json({ message: 'Unauthorized access to this route' });
    }
    
    res.status(200).json({
      id: routeDoc.id,
      ...routeData
    });
  } catch (error) {
    console.error('Error getting route:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update a route
exports.updateRoute = async (req, res) => {
  try {
    const userId = req.user.uid;
    const routeId = req.params.id;
    const { name, stops } = req.body;
    
    const routeDoc = await db.collection('routes').doc(routeId).get();
    
    if (!routeDoc.exists) {
      return res.status(404).json({ message: 'Route not found' });
    }
    
    const routeData = routeDoc.data();
    
    // Check if the route belongs to the user
    if (routeData.userId !== userId) {
      return res.status(403).json({ message: 'Unauthorized access to this route' });
    }
    
    const updateData = {
      ...(name && { name }),
      ...(stops && { stops }),
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    };
    
    await db.collection('routes').doc(routeId).update(updateData);
    
    res.status(200).json({
      id: routeId,
      ...routeData,
      ...updateData
    });
  } catch (error) {
    console.error('Error updating route:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Delete a route
exports.deleteRoute = async (req, res) => {
  try {
    const userId = req.user.uid;
    const routeId = req.params.id;
    
    const routeDoc = await db.collection('routes').doc(routeId).get();
    
    if (!routeDoc.exists) {
      return res.status(404).json({ message: 'Route not found' });
    }
    
    const routeData = routeDoc.data();
    
    // Check if the route belongs to the user
    if (routeData.userId !== userId) {
      return res.status(403).json({ message: 'Unauthorized access to this route' });
    }
    
    await db.collection('routes').doc(routeId).delete();
    
    res.status(200).json({ message: 'Route deleted successfully' });
  } catch (error) {
    console.error('Error deleting route:', error);
    res.status(500).json({ message: 'Server error' });
  }
};