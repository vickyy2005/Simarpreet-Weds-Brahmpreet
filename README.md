# Wedding Invitation Website

A complete, high-fidelity heirloom digital wedding invitation website cloned from `https://arshdeep-dilmeet.theinvitationandco.com/`.

---

## 📂 Project Structure

```text
├── index.html            # Main website HTML structure and content
├── app.js                # Core interactive JavaScript (carousel, scratch card, countdown, music, RSVP, wishes)
├── app.original.js       # Untouched original app.js backup
├── style.css             # Main stylesheet (typography, layout, animations, responsive design, floral borders)
├── events.css            # Celebration event cards & itinerary styling
├── api/
│   └── wishes            # Static mock endpoint for offline/static deployment
├── assets/               # All visual and audio media files
│   ├── wedding-song.mp3         # Background music track (audio)
│   ├── scratch-paper.png        # Canvas scratch-off texture
│   ├── clock-flourish.png       # Decorative floral countdown border
│   ├── vintage-arrow.png        # Gallery navigation arrows
│   ├── heritage.png             # Heritage graphic
│   ├── heading-invitation.png   # "Together with our families" ornament
│   ├── heading-date.png         # "A date to remember" ornament
│   ├── heading-celebrations.png # "The Celebrations" ornament
│   ├── heading-families.png     # "Two Families" ornament
│   ├── heading-rsvp.png         # RSVP header ornament
│   ├── heading-wishes.png       # Wishes header ornament
│   ├── event-bhog.png           # Bhog illustration
│   ├── event-bhog-v2.png
│   ├── event-jaggo.png          # Jaggo illustration
│   ├── event-jaago-v2.png
│   ├── event-mehendi.png        # Mehndi illustration
│   ├── event-wattna-v2.png      # Wattna illustration
│   ├── event-newyear-v2.png     # New Year celebration illustration
│   ├── event-newyear-v3.png
│   ├── event-anand.png          # Anand Kaaraj illustration
│   ├── event-anand-v2.png
│   ├── event-reception.png      # Reception illustration
│   ├── event-reception-v2.png
│   ├── event-reception-v3.png
│   ├── moment-1-new.png         # Gallery photos
│   ├── moment-7-new.png
│   └── moment-1.jpg ~ moment-7.jpg # Photos for the interactive gallery carousel
└── _tools/               # Automation scripts used for asset extraction & testing
```

---

## 🚀 How to Run Locally

You can run this website on any modern browser:

### Option 1: Python HTTP Server (Recommended)
Open a terminal in this folder and run:
```bash
python -m http.server 8000
```
Then visit: `http://localhost:8000`

### Option 2: Node.js Serve
```bash
npx serve .
```

### Option 3: VS Code Live Server
Right-click `index.html` in VS Code and select **"Open with Live Server"**.

---

## ✨ Features Included

1. **Gate Entry Screen**: Vintage curtain gate with "Tap to begin" button that triggers background music and unfolds the invitation with falling flower petals.
2. **Background Audio Player**: Persistent floating toggle (`♫ Music on / Music off`) linked to `assets/wedding-song.mp3`.
3. **Photo Gallery Carousel**: 7-photo interactive slider with vintage tilt rotations, slide counter, and lightbox modal.
4. **Interactive Scratch Card**: HTML5 Canvas scratch keepsake with paper texture (`assets/scratch-paper.png`). Scratch with mouse/touch or tap "Or tap to reveal" to reveal the wedding date accompanied by a petal burst.
5. **3D Flip Countdown Timer**: Real-time flip clock counting down days, hours, minutes, and seconds to the wedding moment.
6. **Itinerary / Celebration Cards**: Detailed multi-event schedule with date, time, program, and venue with Google Maps integration.
7. **WhatsApp RSVP Integration**: Interactive guest counter (+/-), event checkboxes, and one-tap submission that generates a formatted message and launches WhatsApp.
8. **Guest Wishes Wall**: Interactive guest book to submit blessings and congratulations.

---

## ✏️ Customization Guide (For Brahmpreet & Simarpreet)

### 1. Couple Names & Families (`index.html`)
- Open `index.html` and search for:
  - `Brahmpreet` & `Simarpreet` -> Replace with `Brahmpreet` & `Simarpreet`.
  - Parent & family names in the `<section id="invitation">` section.

### 2. Countdown Target Date (`app.js`)
- Open `app.js` and locate line 72:
  ```javascript
  const target = new Date('2027-01-02T11:00:00+05:30').getTime();
  ```
  Change this to your wedding date and time (ISO format with timezone offset).

### 3. WhatsApp RSVP Phone Number (`app.js`)
- Open `app.js` and locate line 124:
  ```javascript
  const url = 'https://wa.me/919356334333?text=' + encodeURIComponent(message);
  ```
  Replace `+91 9356334333` with your phone number (including country code, digits only).

### 4. Photos (`assets/`)
- Replace `moment-1.jpg` through `moment-9.jpg` (or `moment-1-new.png` / `moment-7-new.png`) with your own high-resolution couple photos.
- Update photo captions in `app.js` (line 5):
  ```javascript
  const captions = ['A moment, just us', ...];
  ```

### 5. Background Song (`assets/wedding-song.mp3`)
- Replace `assets/wedding-song.mp3` with your preferred track.
