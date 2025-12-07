const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const webpush = require('web-push');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(bodyParser.json());
app.use(express.static('public'));

// Store subscriptions in memory (use a database in production)
const subscriptions = [];

// VAPID keys configuration
const vapidKeys = {
  publicKey: process.env.VAPID_PUBLIC_KEY,
  privateKey: process.env.VAPID_PRIVATE_KEY
};

// Validate VAPID keys before setting them
if (!vapidKeys.publicKey || !vapidKeys.privateKey || 
    vapidKeys.publicKey === 'your_public_key_here' ||
    vapidKeys.privateKey === 'your_private_key_here') {
  console.error('ERROR: Valid VAPID keys not found in .env file');
  console.error('Please run: node generate-vapid-keys.js');
  process.exit(1);
}

console.log('✅ VAPID keys loaded successfully');
console.log(`Public Key: ${vapidKeys.publicKey.substring(0, 20)}...`);

webpush.setVapidDetails(
  'mailto:your-email@example.com',
  vapidKeys.publicKey,
  vapidKeys.privateKey
);

// Subscribe endpoint
app.post('/api/subscribe', (req, res) => {
  const subscription = req.body;
  
  // Check if subscription already exists
  const existingIndex = subscriptions.findIndex(
    sub => sub.endpoint === subscription.endpoint
  );
  
  if (existingIndex !== -1) {
    console.log('Subscription already exists, updating...');
    subscriptions[existingIndex] = subscription;
  } else {
    subscriptions.push(subscription);
    console.log('✅ New subscription added');
  }
  
  console.log(`📊 Total subscriptions: ${subscriptions.length}`);
  res.status(201).json({ 
    message: 'Subscription added successfully',
    totalSubscriptions: subscriptions.length
  });
});

// Unsubscribe endpoint
app.post('/api/unsubscribe', (req, res) => {
  const { endpoint } = req.body;
  const index = subscriptions.findIndex(sub => sub.endpoint === endpoint);
  if (index !== -1) {
    subscriptions.splice(index, 1);
    console.log('Subscription removed:', endpoint);
    res.json({ message: 'Unsubscribed successfully' });
  } else {
    res.status(404).json({ error: 'Subscription not found' });
  }
});

// Send notification endpoint
app.post('/api/notify', async (req, res) => {
  const { title, body, icon, url, tag, requireInteraction } = req.body;

  if (subscriptions.length === 0) {
    return res.status(400).json({ 
      error: 'No subscriptions available',
      message: 'Please subscribe from the frontend first' 
    });
  }

  const notificationPayload = JSON.stringify({
    title: title || 'Notification',
    body: body || 'You have a new notification',
    icon: icon || '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: tag || 'default-notification',
    requireInteraction: requireInteraction || false,
    data: {
      url: url || '/',
      dateOfArrival: Date.now()
    }
  });

  const promises = subscriptions.map(subscription => {
    return webpush.sendNotification(subscription, notificationPayload)
      .catch(error => {
        console.error('Error sending notification:', error);
        // Remove invalid subscriptions
        if (error.statusCode === 410) {
          const index = subscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
          if (index !== -1) subscriptions.splice(index, 1);
        }
      });
  });

  try {
    await Promise.all(promises);
    res.json({ 
      message: 'Notifications sent successfully',
      count: subscriptions.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send notifications' });
  }
});

// Send test notification
app.post('/api/notify/test', async (req, res) => {
  console.log(`📤 Test notification requested. Current subscriptions: ${subscriptions.length}`);
  
  if (subscriptions.length === 0) {
    console.log('❌ No subscriptions available');
    return res.status(400).json({ 
      error: 'No subscriptions available',
      message: 'Please subscribe from the frontend first',
      hint: 'Make sure the frontend has registered for push notifications and subscribed to this backend'
    });
  }

  const testNotification = JSON.stringify({
    title: '🔔 Test Notification',
    body: 'This is a test message from the backend!',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'test-notification',
    data: {
      url: '/',
      testId: Date.now()
    }
  });

  const promises = subscriptions.map(subscription => {
    return webpush.sendNotification(subscription, testNotification)
      .catch(error => {
        console.error('Error sending test notification:', error);
        if (error.statusCode === 410) {
          const index = subscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
          if (index !== -1) subscriptions.splice(index, 1);
        }
      });
  });

  try {
    await Promise.all(promises);
    res.json({ 
      message: 'Test notification sent successfully',
      count: subscriptions.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send test notification' });
  }
});

// Send notification with actions
app.post('/api/notify/action', async (req, res) => {
  const { title, body, actions } = req.body;

  if (subscriptions.length === 0) {
    return res.status(400).json({ 
      error: 'No subscriptions available' 
    });
  }

  const notificationPayload = JSON.stringify({
    title: title || '📬 Action Required',
    body: body || 'Please take an action',
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'action-notification',
    requireInteraction: true,
    actions: actions || [
      { action: 'view', title: 'View' },
      { action: 'dismiss', title: 'Dismiss' }
    ],
    data: {
      url: '/',
      timestamp: Date.now()
    }
  });

  const promises = subscriptions.map(subscription => {
    return webpush.sendNotification(subscription, notificationPayload)
      .catch(error => {
        console.error('Error sending action notification:', error);
        if (error.statusCode === 410) {
          const index = subscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
          if (index !== -1) subscriptions.splice(index, 1);
        }
      });
  });

  try {
    await Promise.all(promises);
    res.json({ 
      message: 'Action notification sent successfully',
      count: subscriptions.length 
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to send action notification' });
  }
});

// Broadcast message to all subscribers
app.post('/api/broadcast', async (req, res) => {
  const { message, type } = req.body;

  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  if (subscriptions.length === 0) {
    return res.status(400).json({ 
      error: 'No subscriptions available' 
    });
  }

  const icons = {
    info: '💡',
    warning: '⚠️',
    success: '✅',
    error: '❌',
    default: '📢'
  };

  const notificationPayload = JSON.stringify({
    title: `${icons[type] || icons.default} Broadcast Message`,
    body: message,
    icon: '/icon-192x192.png',
    badge: '/icon-192x192.png',
    tag: 'broadcast',
    data: {
      url: '/',
      type: type || 'default',
      timestamp: Date.now()
    }
  });

  const promises = subscriptions.map(subscription => {
    return webpush.sendNotification(subscription, notificationPayload)
      .catch(error => {
        console.error('Error broadcasting:', error);
        if (error.statusCode === 410) {
          const index = subscriptions.findIndex(sub => sub.endpoint === subscription.endpoint);
          if (index !== -1) subscriptions.splice(index, 1);
        }
      });
  });

  try {
    await Promise.all(promises);
    res.json({ 
      message: 'Broadcast sent successfully',
      count: subscriptions.length,
      payload: message
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to broadcast message' });
  }
});

// Get VAPID public key
app.get('/api/vapid-public-key', (req, res) => {
  res.json({ publicKey: vapidKeys.publicKey });
});

// Get all subscriptions (for debugging)
app.get('/api/subscriptions', (req, res) => {

  console.log(`📋 Listing all subscriptions. Total: ${subscriptions.length}`);
  res.json({
    count: subscriptions.length,
    subscriptions: subscriptions.map(sub => ({
      endpoint: sub.endpoint.substring(0, 50) + '...',
      keys: sub.keys ? 'present' : 'missing'
    }))
  });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'ok',
    subscriptions: subscriptions.length 
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Backend server running on http://localhost:${PORT}`);
  console.log(`📊 Subscriptions: ${subscriptions.length}`);
  console.log(`🧪 Test page: http://localhost:${PORT}/test.html`);
  console.log('\n📡 Available endpoints:');
  console.log('  POST /api/subscribe - Subscribe to notifications');
  console.log('  POST /api/unsubscribe - Unsubscribe from notifications');
  console.log('  POST /api/notify - Send custom notification');
  console.log('  POST /api/notify/test - Send test notification');
  console.log('  POST /api/notify/action - Send notification with actions');
  console.log('  POST /api/broadcast - Broadcast message to all');
  console.log('  GET  /api/vapid-public-key - Get VAPID public key');
  console.log('  GET  /api/subscriptions - List all subscriptions (debug)');
  console.log('  GET  /api/health - Health check');
  console.log('\n💡 To receive notifications:');
  console.log('  1. Open your frontend app');
  console.log('  2. Allow notifications when prompted');
  console.log('  3. The frontend will automatically subscribe to this backend');
  console.log('  4. Then you can send test notifications\n');
});
