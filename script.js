import { GoogleGenerativeAI } from "@google/generative-ai";

// ---------------------------------------------------------
// 1. CONFIGURATION
// ---------------------------------------------------------
const API_KEY = "AIzaSyA9vN2KsP7bZTEaZwvZblcLExqirkxxYZ8"; // Your Key

// ---------------------------------------------------------
// 2. HERO ANIMATION & LOADING LOGIC
// ---------------------------------------------------------
const canvas = document.getElementById("hero-canvas");
const ctx = canvas.getContext("2d");
const loader = document.getElementById("loader");

// Frame-based animation settings
const frameCount = 240;
const framePath = i => `frames1/ezgif-frame-${String(i).padStart(3, "0")}.jpg`;

const images = [];
let imagesLoaded = 0;
let currentFrame = 0;
let canvasWidth, canvasHeight;

function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvasWidth = window.innerWidth;
  canvasHeight = window.innerHeight;
  canvas.width = canvasWidth * dpr;
  canvas.height = canvasHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0); 
  render();
}
window.addEventListener("resize", resizeCanvas);

// Preload frames
for (let i = 1; i <= frameCount; i++) {
  const img = new Image();
  img.src = framePath(i);
  img.onload = checkLoad;
  img.onerror = checkLoad;
  images.push(img);
}

function checkLoad() {
  imagesLoaded++;
  if (imagesLoaded === frameCount) {
    if(loader) loader.style.display = "none";
    resizeCanvas();
  }
}

function drawImageCover(img) {
  if (!img || !img.complete) return;
  const canvasRatio = canvasWidth / canvasHeight;
  const imageRatio = img.width / img.height;
  let drawWidth, drawHeight, offsetX, offsetY;

  if (imageRatio > canvasRatio) {
    drawHeight = canvasHeight;
    drawWidth = img.width * (canvasHeight / img.height);
    offsetX = (canvasWidth - drawWidth) / 2;
    offsetY = 0;
  } else {
    drawWidth = canvasWidth;
    drawHeight = img.height * (canvasWidth / img.width);
    offsetX = 0;
    offsetY = (canvasHeight - drawHeight) / 2;
  }
  ctx.drawImage(img, offsetX, offsetY, drawWidth, drawHeight);
}

function render() {
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);
  const frameIndex = Math.min(Math.max(Math.round(currentFrame), 0), frameCount - 1);
  if(images[frameIndex]) drawImageCover(images[frameIndex]);
}

function updateFrame() {
  const scrollTop = window.scrollY;
  const maxScroll = document.body.scrollHeight - window.innerHeight;
  const scrollFraction = Math.min(Math.max(scrollTop / maxScroll, 0), 1);
  const targetFrame = scrollFraction * (frameCount - 1);
  currentFrame += (targetFrame - currentFrame) * 0.12;
  render();
  requestAnimationFrame(updateFrame);
}
updateFrame();

// ---------------------------------------------------------
// 3. CONTACT FORM & NAVIGATION
// ---------------------------------------------------------
const contactForm = document.querySelector('.contact-form');
if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Thank you! This is a demo. Integrate FormSpree or EmailJS for real emails.');
        e.target.reset();
    });
}

document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ---------------------------------------------------------
// 4. MISS MINUTES CHATBOT LOGIC
// ---------------------------------------------------------
const genAI = new GoogleGenerativeAI(API_KEY);
const model = genAI.getGenerativeModel({
  model: "gemini-2.5-flash",
  systemInstruction: `You are Miss Minutes, the quirky AI assistant for Rishikesavan D. 
  Rishikesavan is an ECE student at GCE Srirangam (CGPA 7.4).
  He specializes in Embedded Systems, PIC Microcontrollers, and VLSI. 
  His main project is an ADAS Mini Car using PIC16F887.
  He interned at Manfree Technologies.
  Tone: Cheerful, southern accent ('Sugar', 'Tick-tock'), professional but fun.`
});

const chatWidget = document.getElementById('chat-widget');
const chatToggle = document.getElementById('chat-toggle');
const closeChat = document.getElementById('close-chat');
const chatDisplay = document.getElementById('chat-display');
const userInput = document.getElementById('user-msg');
const sendBtn = document.getElementById('send-btn');

if (chatWidget && chatToggle && closeChat && sendBtn && userInput) {
    
    chatToggle.onclick = () => chatWidget.style.display = 'flex';
    closeChat.onclick = () => chatWidget.style.display = 'none';

    let chatSession = model.startChat({ history: [] });

    async function handleChat() {
        const text = userInput.value.trim();
        if (!text) return;

        appendMessage(text, 'user-msg');
        userInput.value = '';
        
        // Show loading bubble
        const loadingId = "loading-" + Date.now();
        appendMessage("Thinking...", 'bot-msg', loadingId);

        try {
            const result = await chatSession.sendMessage(text);
            const response = await result.response;
            
            // Remove loading bubble and show real message
            const loadingMsg = document.getElementById(loadingId);
            if(loadingMsg) loadingMsg.remove();
            
            appendMessage(response.text(), 'bot-msg');
        } catch (err) {
            console.error(err);
            const loadingMsg = document.getElementById(loadingId);
            if(loadingMsg) loadingMsg.innerText = "Error: Check API Key or Console (F12)";
        }
    }

    sendBtn.onclick = handleChat;
    userInput.addEventListener('keypress', (e) => { if(e.key === 'Enter') handleChat(); });
}

function appendMessage(text, className, id = null) {
  const div = document.createElement('div');
  div.className = `msg ${className}`;
  div.innerText = text;
  if(id) div.id = id;
  chatDisplay.appendChild(div);
  chatDisplay.scrollTop = chatDisplay.scrollHeight;
}