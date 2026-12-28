# VISTA (Voice, Image, Search, Translation Assistant)

VISTA is an integrated, web-based assistant designed to provide seamless voice control, image search, and multilingual translation within a single educational prototype. Local phrase translation works without a network; browser speech recognition and external search may require internet access.

🚀 Features

Voice Command Interface

Accepts spoken input via microphone

Executes commands like “Search image of cat”, “Translate hello to Hindi”, etc.

Image Search

Search and download images by keyword

Shows default images if no search is performed

Text Translation

Translate words/phrases across multiple languages (English, Hindi, Tamil, etc.)

The included translator uses an in-page phrase dictionary.

User Interface

Responsive design for desktop and mobile

Mic button for voice input

Separate sections for search, translation, and command logs

Offline Functionality

The phrase translator runs offline; voice recognition and web searches may need internet.

🛠️ Tech Stack

Frontend: HTML5, CSS3, JavaScript

Backend: PHP (WAMP/XAMPP server)

Database: MySQL

Voice Processing: Web Speech API / Python (SpeechRecognition, Pyttsx3, PyAudio)

Translation Data: local JavaScript phrase dictionary

📦 Requirements
Hardware

Processor: Dual-Core 2.0 GHz+

RAM: 4 GB

Disk Space: 500 MB

Microphone required

Display: 1024x768 or higher

Software

OS: Windows 7+ / Linux

Web Server: WAMP/XAMPP

PHP: 7+

Browser: Chrome/Firefox

Text Editor: VS Code / Sublime Text

⚙️ Installation & Setup

Clone repository

git clone https://github.com/Harshi115/VISTA.git
cd VISTA


Set up server

Install WAMP/XAMPP

Place the cloned VISTA folder inside htdocs/ (XAMPP) or www/ (WAMP).

Configure database

The login/register prototype expects a MySQL database named voice and a user table. No SQL schema is bundled; set up a local schema and configure the connection in home.php and signup.php before using those flows. The standalone voice and translator pages can be opened directly without registration. This is an educational prototype; do not use the existing login implementation in production.

Run project

Start Apache & MySQL in XAMPP/WAMP

Open in browser:

http://localhost/VISTA/Voice-main/index.html

🧪 Testing

Voice Search: Handles unsupported recognition APIs, permission denial, recognition start failures and the end of listening.

Run the browser-control regression tests with Node.js 18+:

```bash
node --test tests/speak.test.js
```

Actual microphone recognition depends on browser support and may require an internet connection. Translation is a limited local phrase dictionary.

Image Search: Supports case-insensitive queries + download option

Translation: Supports multi-language translation & error handling for unsupported languages

📚 References

SpeechRecognition (Python)

Pyttsx3 Documentation

PyAudio

PHP Docs

MySQL Docs

MDN Web Docs
