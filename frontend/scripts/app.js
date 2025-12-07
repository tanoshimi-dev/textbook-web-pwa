let deferredPrompt;
let swRegistration;

const BACKEND_URL = 'http://localhost:3001';

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
  initServiceWorker();
  initInstallPrompt();
  initOnlineStatus();
  initCacheManagement();
  initNotifications();
  initBackgroundSync();
  initAPIDemo();
  checkPWAStatus();
});

// Service Worker Registration
async function initServiceWorker() {
  if ('serviceWorker' in navigator) {
    try {
      swRegistration = await navigator.serviceWorker.register('./service-worker.js');
      console.log('Service Worker registered:', swRegistration);
      updateStatus('sw-status', '✅ 登録済み', 'success');
      
      // Check for updates
      swRegistration.addEventListener('updatefound', () => {
        const newWorker = swRegistration.installing;
        newWorker.addEventListener('statechange', () => {
          if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
            showUpdateToast();
          }
        });
      });
    } catch (error) {
      console.error('Service Worker registration failed:', error);
      updateStatus('sw-status', '❌ 未登録', 'error');
    }
  } else {
    updateStatus('sw-status', '❌ 非対応', 'error');
  }
}

// Install Prompt
function initInstallPrompt() {
  window.addEventListener('beforeinstallprompt', (e) => {
    console.log('beforeinstallprompt event fired');
    e.preventDefault();
    deferredPrompt = e;
    document.getElementById('install-banner').classList.remove('hidden');
  });

  document.getElementById('install-button').addEventListener('click', async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log('Install prompt outcome:', outcome);
        
        if (outcome === 'accepted') {
          console.log('User accepted the install prompt');
        } else {
          console.log('User dismissed the install prompt');
        }
      } catch (error) {
        console.error('Install prompt error:', error);
      }
      
      deferredPrompt = null;
      document.getElementById('install-banner').classList.add('hidden');
    }
  });

  document.getElementById('dismiss-button').addEventListener('click', () => {
    document.getElementById('install-banner').classList.add('hidden');
    deferredPrompt = null;
  });

  window.addEventListener('appinstalled', () => {
    console.log('PWA installed');
    updateStatus('install-status', '✅ インストール済み', 'success');
    deferredPrompt = null;
  });
}

// Online/Offline Status
function initOnlineStatus() {
  const updateOnlineStatus = () => {
    const status = navigator.onLine ? '✅ オンライン' : '❌ オフライン';
    const type = navigator.onLine ? 'success' : 'error';
    updateStatus('online-status', status, type);
  };

  window.addEventListener('online', async () => {
    console.log('🌐 Network is back online!');
    updateOnlineStatus();
    
    // Show notification that we're retrying
    showInfo('sync-queue', '🔄 オンラインに復帰しました。メッセージを送信中...', 'success');
    
    // Trigger background sync for pending messages
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('sync-messages');
        console.log('🔄 Background sync re-triggered on online event');
      } catch (error) {
        console.error('Failed to trigger sync:', error);
      }
    }
    
    // Refresh DB viewer to show current state
    setTimeout(() => {
      displayIndexedDBContent();
    }, 1000);
  });

  window.addEventListener('offline', () => {
    console.log('📵 Network went offline');
    updateOnlineStatus();
    showInfo('sync-queue', '⚠️ オフラインモードです。メッセージは後で送信されます。', 'warning');
  });
  
  updateOnlineStatus();
}

// Cache Management
function initCacheManagement() {
  document.getElementById('clear-cache').addEventListener('click', async () => {
    try {
      const cacheNames = await caches.keys();
      await Promise.all(cacheNames.map(name => caches.delete(name)));
      
      showInfo('cache-info', '✅ キャッシュをクリアしました', 'success');
      setTimeout(() => location.reload(), 1000);
    } catch (error) {
      console.error('Cache clear error:', error);
      showInfo('cache-info', '❌ エラーが発生しました', 'error');
    }
  });

  document.getElementById('update-app').addEventListener('click', async () => {
    if (swRegistration) {
      try {
        await swRegistration.update();
        showInfo('cache-info', '✅ 更新を確認しました', 'success');
      } catch (error) {
        console.error('Update check error:', error);
        showInfo('cache-info', '❌ 更新確認に失敗しました', 'error');
      }
    }
  });
}

// Push Notifications
function initNotifications() {
  const checkPermission = () => {
    if ('Notification' in window) {
      const permission = Notification.permission;
      updateStatus('notification-status', 
        permission === 'granted' ? '✅ 許可' : 
        permission === 'denied' ? '❌ 拒否' : '⚠️ 未設定',
        permission === 'granted' ? 'success' : 'warning'
      );
      
      document.getElementById('send-notification').disabled = permission !== 'granted';
    } else {
      updateStatus('notification-status', '❌ 非対応', 'error');
    }
  };

  // Add message display container (if not exists)
  const notificationSection = document.querySelector('.card:has(#enable-notifications)');
  let messageBox = notificationSection.querySelector('#notification-messages');
  if (!messageBox) {
    messageBox = document.createElement('div');
    messageBox.id = 'notification-messages';
    messageBox.className = 'info-box';
    notificationSection.appendChild(messageBox);
  }

  document.getElementById('enable-notifications').addEventListener('click', async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      checkPermission();
      
      if (permission === 'granted') {
        new Notification('通知が有効になりました', {
          body: 'PWA Demoからの通知を受け取れます'
        });
        showInfo('notification-messages', '✅ 通知が有効になりました！PWA Demoからの通知を受け取れます', 'success');
      } else if (permission === 'denied') {
        showInfo('notification-messages', '❌ 通知が拒否されました。ブラウザの設定から変更できます', 'error');
      } else {
        showInfo('notification-messages', '⚠️ 通知の許可がキャンセルされました', 'warning');
      }
    } else {
      showInfo('notification-messages', '❌ このブラウザは通知機能に対応していません', 'error');
    }
  });

  document.getElementById('send-notification').addEventListener('click', () => {
    if (Notification.permission === 'granted') {
      new Notification('テスト通知', {
        body: 'これはテスト通知です 🎉',
        vibrate: [200, 100, 200]
      });
      const timestamp = new Date().toLocaleTimeString('ja-JP');
      showInfo('notification-messages', `🔔 テスト通知を送信しました (${timestamp})`, 'success');
      
      // Auto-hide message after 5 seconds
      setTimeout(() => {
        const msgBox = document.getElementById('notification-messages');
        if (msgBox && msgBox.textContent.includes('テスト通知を送信しました')) {
          msgBox.textContent = '';
          msgBox.className = 'info-box';
        }
      }, 5000);
    } else {
      showInfo('notification-messages', '⚠️ 通知の許可が必要です', 'warning');

    }
  });

  checkPermission();
}

// Request notification permission and subscribe
async function subscribeToNotifications() {
  try {
    // Request permission
    const permission = await Notification.requestPermission();
    
    if (permission !== 'granted') {
      console.log('Notification permission denied');
      updateNotificationStatus('拒否されました');
      return false;
    }

    // Get VAPID public key from backend
    const vapidResponse = await fetch(`${BACKEND_URL}/api/vapid-public-key`);
    const { publicKey } = await vapidResponse.json();

    // Get service worker registration
    const registration = await navigator.serviceWorker.ready;

    // Subscribe to push notifications
    const subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(publicKey)
    });

    // Send subscription to backend
    const response = await fetch(`${BACKEND_URL}/api/subscribe`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(subscription)
    });

    if (response.ok) {
      console.log('✅ Subscribed to push notifications');
      updateNotificationStatus('有効');
      document.getElementById('send-notification').disabled = false;
      return true;
    } else {
      console.error('Failed to subscribe to backend');
      return false;
    }
  } catch (error) {
    console.error('Error subscribing to notifications:', error);
    updateNotificationStatus('エラー');
    return false;
  }
}

// Convert VAPID key to Uint8Array
function urlBase64ToUint8Array(base64String) {
  const padding = '='.repeat((4 - base64String.length % 4) % 4);
  const base64 = (base64String + padding)
    .replace(/\-/g, '+')
    .replace(/_/g, '/');

  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);

  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

// Check notification status
async function checkNotificationStatus() {
  if (!('Notification' in window)) {
    updateNotificationStatus('非対応');
    return;
  }

  const permission = Notification.permission;
  
  if (permission === 'granted') {
    // Check if already subscribed
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();
    
    if (subscription) {
      updateNotificationStatus('有効');
      document.getElementById('send-notification').disabled = false;
    } else {
      updateNotificationStatus('未登録');
      // Auto-subscribe if permission already granted
      await subscribeToNotifications();
    }
  } else if (permission === 'denied') {
    updateNotificationStatus('拒否されました');
  } else {
    updateNotificationStatus('未許可');
  }
}

// Update notification status display
function updateNotificationStatus(status) {
  const statusElement = document.getElementById('notification-status');
  if (statusElement) {
    statusElement.textContent = status;
  }
}

// Background Sync
function initBackgroundSync() {
  const form = document.getElementById('sync-form');
  const input = document.getElementById('sync-message');
  
  // Listen for sync messages from service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('message', (event) => {
      if (event.data.type === 'SYNC_SUCCESS') {
        console.log('✅ Message synced successfully:', event.data.message);
        
        // Refresh DB viewer immediately
        displayIndexedDBContent();
      }
      
      if (event.data.type === 'SYNC_COMPLETE') {
        const { successCount, failCount } = event.data;
        console.log(`📊 Sync complete: ${successCount} success, ${failCount} failed`);
        
        if (successCount > 0) {
          showInfo('sync-queue', 
            `✅ ${successCount}件のメッセージを送信しました`, 
            'success'
          );
        }
        
        if (failCount > 0) {
          showInfo('sync-queue', 
            `⚠️ ${failCount}件のメッセージの送信に失敗しました（再試行されます）`, 
            'warning'
          );
        }
        
        // Refresh DB viewer
        displayIndexedDBContent();
        
        // Auto-hide success message after 5 seconds
        if (successCount > 0 && failCount === 0) {
          setTimeout(() => {
            document.getElementById('sync-queue').textContent = '';
          }, 5000);
        }
      }
    });
  }
  
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const message = input.value.trim();
    
    if (!message) return;

    console.log('📤 Submitting message:', message);

    try {
      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        // Save to IndexedDB
        const messageId = await saveMessage(message);
        console.log('💾 Message saved to IndexedDB with ID:', messageId);
        
        // Register sync
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('sync-messages');
        console.log('🔄 Background sync registered');
        
        showInfo('sync-queue', 
          `📦 メッセージをキューに追加: "${message}"${navigator.onLine ? ' (送信中...)' : ' (オフライン - オンライン時に送信)'}`, 
          'success'
        );
        input.value = '';
        
        // Refresh DB viewer
        displayIndexedDBContent();
        
      } else {
        // Fallback: send immediately
        console.log('⚠️ Background Sync not supported, sending immediately...');
        await sendMessage(message);
        showInfo('sync-queue', `✅ メッセージを送信しました: "${message}"`, 'success');
        input.value = '';
      }
    } catch (error) {
      console.error('❌ Background sync error:', error);
      showInfo('sync-queue', `❌ エラー: ${error.message}`, 'error');
    }
  });
  
  // IndexedDB viewer buttons
  document.getElementById('refresh-db').addEventListener('click', () => {
    displayIndexedDBContent();
  });
  
  document.getElementById('retry-sync').addEventListener('click', async () => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const db = await openDatabase();
        const messages = await getAllMessages(db);
        
        if (messages.length === 0) {
          showInfo('sync-queue', '📭 送信するメッセージがありません', 'warning');
          return;
        }
        
        showInfo('sync-queue', `🔄 ${messages.length}件のメッセージを再送信中...`, 'success');
        
        const registration = await navigator.serviceWorker.ready;
        await registration.sync.register('sync-messages');
        console.log('🔄 Manual sync triggered');
      } catch (error) {
        console.error('Manual sync error:', error);
        showInfo('sync-queue', '❌ 再送信に失敗しました', 'error');
      }
    } else {
      showInfo('sync-queue', '⚠️ Background Sync非対応', 'warning');
    }
  });
  
  document.getElementById('clear-db').addEventListener('click', async () => {
    if (confirm('すべてのメッセージを削除しますか？')) {
      await clearAllMessages();
      displayIndexedDBContent();
      showInfo('sync-queue', '🗑️ すべてのメッセージを削除しました', 'success');
    }
  });
  
  // Display on load
  displayIndexedDBContent();
}

// Display IndexedDB content
async function displayIndexedDBContent() {
  const dbContent = document.getElementById('db-content');
  
  if (!dbContent) {
    console.error('db-content element not found');
    return;
  }
  
  try {
    const db = await openDatabase();
    const messages = await getAllMessages(db);
    
    if (messages.length === 0) {
      dbContent.innerHTML = '<p class="empty">📭 保存されているメッセージはありません</p>';
      return;
    }
    
    const messagesHtml = messages.map(msg => `
      <div class="db-message-item">
        <div class="message-id">ID: ${msg.id}</div>
        <div class="message-text">💬 "${msg.text}"</div>
        <div class="message-time">⏰ ${new Date(msg.timestamp).toLocaleString('ja-JP')}</div>
        <span class="message-status status-pending">📤 送信待ち</span>
      </div>
    `).join('');
    
    dbContent.innerHTML = `
      <div style="margin-bottom: 0.5rem; color: #666; font-size: 0.9rem;">
        📊 合計: ${messages.length} 件のメッセージ
      </div>
      ${messagesHtml}
    `;
    
  } catch (error) {
    console.error('Error displaying IndexedDB content:', error);
    dbContent.innerHTML = `<p class="empty">❌ エラー: ${error.message}</p>`;
  }
}

// Get all messages from IndexedDB
async function getAllMessages(db) {
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['messages'], 'readonly');
    const store = transaction.objectStore('messages');
    const request = store.getAll();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
  });
}

// Clear all messages from IndexedDB
async function clearAllMessages() {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['messages'], 'readwrite');
    const store = transaction.objectStore('messages');
    const request = store.clear();
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve();
  });
}

// API Demo
function initAPIDemo() {
  document.getElementById('fetch-data').addEventListener('click', async () => {
    const resultDiv = document.getElementById('api-result');
    resultDiv.innerHTML = '<p>読み込み中...</p>';
    
    try {
      // Using a public API for demo
      const response = await fetch('https://api.github.com/users/github');
      const data = await response.json();
      
      resultDiv.innerHTML = `
        <div class="api-result-success">
          <h3>${data.name}</h3>
          <p>Public Repos: ${data.public_repos}</p>
          <p>Followers: ${data.followers}</p>
          <p class="cache-note">
            ${navigator.onLine ? '🌐 ネットワークから取得' : '💾 キャッシュから取得'}
          </p>
        </div>
      `;
    } catch (error) {
      resultDiv.innerHTML = `
        <div class="api-result-error">
          <p>❌ データの取得に失敗しました</p>
          <p>${error.message}</p>
        </div>
      `;
    }
  });
}

// Helper Functions
function updateStatus(id, text, type) {
  const element = document.getElementById(id);
  if (!element) {
    console.error(`Element not found: ${id}`);
    return;
  }
  element.textContent = text;
  element.className = `status-value status-${type}`;
}

function showInfo(id, text, type) {
  const element = document.getElementById(id);
  if (!element) {
    console.error(`Element not found: ${id}`);
    return;
  }
  element.textContent = text;
  element.className = `info-box info-${type}`;
}

function showUpdateToast() {
  const toast = document.getElementById('update-toast');
  toast.classList.remove('hidden');
  
  document.getElementById('reload-button').addEventListener('click', () => {
    window.location.reload();
  });
}

async function checkPWAStatus() {
  // Check if installed
  if (window.matchMedia('(display-mode: standalone)').matches) {
    updateStatus('install-status', '✅ インストール済み', 'success');
  } else {
    updateStatus('install-status', '❌ 未インストール', 'warning');
  }
}

// IndexedDB helpers
function openDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('PWA_Demo', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('messages')) {
        db.createObjectStore('messages', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

async function saveMessage(message) {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(['messages'], 'readwrite');
    const store = transaction.objectStore('messages');
    const request = store.add({
      text: message,
      timestamp: Date.now()
    });
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      console.log('✅ Message saved with ID:', request.result);
      resolve(request.result);
    };
  });
}

async function sendMessage(message) {
  // Simulate API call
  console.log('🌐 Sending message to API:', message);
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log('✅ Message sent successfully:', message);
      resolve();
    }, 1000);
  });
}

// Event Listeners
document.getElementById('enable-notifications')?.addEventListener('click', async () => {
  await subscribeToNotifications();
});

document.getElementById('send-notification')?.addEventListener('click', async () => {
  try {
    const response = await fetch(`${BACKEND_URL}/api/notify/test`, {
      method: 'POST'
    });
    
    if (response.ok) {
      alert('テスト通知が送信されました！');
    } else {
      const data = await response.json();
      alert(`エラー: ${data.error}`);
    }
  } catch (error) {
    alert(`通知の送信に失敗しました: ${error.message}`);
  }
});

// Initialize on page load
window.addEventListener('load', async () => {
  // Check notification status
  await checkNotificationStatus();
});
