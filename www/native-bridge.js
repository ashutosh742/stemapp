/*
 * STEM App — native bridge
 * Include this on the WEB side (stemapp.in) so existing pages can call real
 * native GPS / camera / push when running inside the Android app, and fall back
 * to the browser when on desktop. Detect with window.Capacitor?.isNativePlatform().
 *
 * How to use in the web app (e.g. Day Management / Fieldcheck / meeting photo):
 *   if (window.STEMNative?.isApp) {
 *     const pos = await STEMNative.getLocation();     // {lat,lng,accuracy}
 *     const photo = await STEMNative.takePhoto();      // dataUrl (jpeg)
 *   } else { ...existing browser geolocation / <input type=file capture>... }
 *
 * Load Capacitor + plugins via the bundled runtime the app injects. If you serve
 * this from stemapp.in, guard every call with the isApp check so desktop is unaffected.
 */
(function () {
  const Cap = window.Capacitor;
  const isApp = !!(Cap && Cap.isNativePlatform && Cap.isNativePlatform());

  const STEMNative = {
    isApp,

    /** Native GPS check-in — high accuracy for day-start / meeting geofence. */
    async getLocation() {
      if (!isApp) throw new Error('not-native');
      const { Geolocation } = Cap.Plugins;
      const p = await Geolocation.getCurrentPosition({ enableHighAccuracy: true, timeout: 15000 });
      return { lat: p.coords.latitude, lng: p.coords.longitude, accuracy: p.coords.accuracy, ts: p.timestamp };
    },

    /** Native camera — meeting / field photo, returns a jpeg dataURL to POST as today. */
    async takePhoto() {
      if (!isApp) throw new Error('not-native');
      const { Camera } = Cap.Plugins;
      const img = await Camera.getPhoto({
        quality: 70, allowEditing: false, resultType: 'dataUrl',
        source: 'CAMERA', saveToGallery: false
      });
      return img.dataUrl; // "data:image/jpeg;base64,...."
    },

    /** Register for push (FCM). Call once after login; POST the token to your server. */
    async registerPush(onToken) {
      if (!isApp) return;
      const { PushNotifications } = Cap.Plugins;
      let perm = await PushNotifications.checkPermissions();
      if (perm.receive !== 'granted') perm = await PushNotifications.requestPermissions();
      if (perm.receive !== 'granted') return;
      await PushNotifications.register();
      PushNotifications.addListener('registration', (t) => onToken && onToken(t.value));
      PushNotifications.addListener('pushNotificationReceived', (n) => {
        // optional: toast/badge while app is foregrounded
      });
    }
  };

  window.STEMNative = STEMNative;
})();
