const admin = require('firebase-admin');

// You would need to download your service account key from Firebase console
// and save it as serviceAccountKey.json in the config folder
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

module.exports = admin;