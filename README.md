# Gammadda modern restaurant demo
Responsive static HTML/CSS/JS demo using Firebase Firestore and Email/Password Authentication.

## Run
- Open folder in VS Code and install Live Server extension.
- Right-click `index.html` > Open with Live Server.
- Or use `npx serve .`

## Firebase
- Firebase project config is inserted in `firebase.js`.
- Create Firestore and enable Email/Password in Authentication.
- Add a staff account from Authentication > Users > Add user.
- Staff sign-in: open `admin.html`.

## Demo caveats
- Menu prices, restaurant address, phone, hours, and photos are placeholders; confirm with owner.
- Customer orders are written to Firestore collection `orders`.
- The prototype tracking page uses document IDs and prototype rules are not suitable for live customer data. Do not use broad read/write rules in production. Use validated order creation, token-based tracking access, staff role checks, abuse controls and privacy-safe rules before launch.
- Demo menu photos are external Unsplash URLs.
