# SchoolPortal
School Management Portal

## PWA releases and notifications

Set the `application-version` meta value in `index.html` for each release. The app displays this value in its header and Settings, and uses it to version the service-worker caches. When a device detects a new version, it installs the new shell, displays a generic system notification if notifications are allowed, and reloads the open app. Browsers may only check for updates when the app is opened, so a closed app is not guaranteed to update immediately. Browsers control native installation prompts, so the app provides an install action and browser-specific instructions rather than forcing installation.

Web push requires HTTPS, browser permission, and an enabled device subscription. Notifications are sent only for relevant notices, absent/late attendance, fee changes, and published results, with generic message text. Signing out removes that account’s device token; push delivery is limited to the opted-in, relevant recipients and their registered devices.

On the first signed-in use of a browser, the app offers a push opt-in card with Accept and Cancel actions. The subscription is associated with that signed-in account; canceling suppresses the prompt for that account on that browser.
