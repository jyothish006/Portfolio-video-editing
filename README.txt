JYOTHISH PORTFOLIO — SPLIT PROJECT

The HTML is divided into small components, and the CSS is now divided by section too.

FOLDER STRUCTURE
- index.html                 Main page shell; loads all component stylesheets
- components/                HTML for each section
- css/base.css               Small set of site-wide variables, reset and shared helpers
- css/progress.css           Progress indicator
- css/navbar.css             Navigation
- css/hero.css               Hero / opening animation
- css/marquee.css            Moving services strip
- css/work.css               Selected work cards and video showcase
- css/about.css              About and skills section
- css/showreel.css           Showreel section
- css/contact.css            Contact section and footer
- css/dialog.css             Project detail popup
- js/loader.js               Loads the HTML components
- js/portfolio.js            Main interactions and scroll animations
- js/showreel.js             Showreel player
- js/video-players.js        Work card video players

EDITING STYLES
Open the CSS file with the same name as the section you want to change.
For example, edit css/hero.css for the hero design or css/about.css for the About section.
base.css contains only styles shared across the whole site, such as theme variables and the global reset.

RUNNING THE PROJECT
Because the page loads component HTML with fetch(), do not open index.html directly with file://.
Use VS Code Live Server, or run this command in this folder:
  python -m http.server 8000
Then open http://localhost:8000

ASSETS
Add your own thumb1.jpg and thumb2.jpg files beside index.html if the page references them, or update those image paths.
