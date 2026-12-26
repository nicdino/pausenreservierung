/* Nur für Push-Nachrichten (Firebase Cloud Messaging). Kein fetch-Handler: die App wird nie zwischengespeichert, Updates kommen sofort. */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js","https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");
firebase.initializeApp({apiKey:"AIzaSyBW1SN71VTkV_2wFIAMWMAT8rWpkAW-vnA",authDomain:"casa-hub-37c76.firebaseapp.com",projectId:"casa-hub-37c76",storageBucket:"casa-hub-37c76.firebasestorage.app",messagingSenderId:"492725742682",appId:"1:492725742682:web:46f06869b5c669c378bc63"});
firebase.messaging();
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
