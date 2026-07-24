# AISTM - Artificial Intelligence Soccer Trivia Maker

A web application that generates soccer trivia questions using Google's Gemini AI.

## Features

- Generate custom soccer trivia questions on any topic (World Cup, Champions League, players, etc.)
- Choose difficulty levels: Easy, Medium, Hard, or Expert
- Select number of questions (3, 5, 10, or 15)
- Interactive quiz interface with instant feedback
- Detailed explanations for each answer

## Prerequisites

- Node.js 18+ and npm

## Setup

1. Install dependencies:
```bash
npm install
```

2. The Gemini API key is already configured in `.env.local`. If you need to update it:
```bash
GEMINI_API_KEY=your_api_key_here
```

## Usage

1. Start the development server:
```bash
npm run dev
```

2. Open [http://localhost:3000](http://localhost:3000) in your browser

3. Enter a trivia topic (e.g., "World Cup", "Messi", "Premier League")
4. Select difficulty level
5. Choose number of questions
6. Click "Generate Trivia"
7. Answer the questions and check your score!

## Tech Stack

- **Framework**: Next.js 15 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **AI**: Google Gemini API

## Project Structure

```
aistm/
├── app/
│   ├── api/
│   │   └── generate-trivia/
│   │       └── route.ts          # Gemini API integration
│   ├── layout.tsx
│   ├── page.tsx                  # Main page
│   └── globals.css
├── components/
│   ├── TriviaForm.tsx            # Input form
│   └── TriviaDisplay.tsx         # Quiz display
└── package.json
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
# AISTM-Soccer-Trivia-Maker-
