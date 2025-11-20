# CoachIQ API Backend

AI-powered backend API for the CoachIQ mobile app. Provides AI coaching features including gameplay analysis, personalized diet plans, and training schedules using Google Gemini via Vercel AI SDK.

## Features

- 📹 **Gameplay Analysis**: Analyze video uploads or YouTube URLs with AI-powered coaching feedback
- 🥗 **Diet Plan Generation**: Create personalized nutrition plans based on athlete profile
- 📅 **Training Schedule**: Generate custom weekly training schedules
- 🔒 **Rate Limiting**: Protect API from abuse
- 🌐 **CORS Enabled**: Secure cross-origin requests from React Native app

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **AI**: Vercel AI SDK with Google Gemini
- **File Upload**: Multer
- **Security**: CORS, Rate Limiting

## Prerequisites

- Node.js 18+ installed
- Google Gemini API key ([Get it here](https://ai.google.dev/))

## Installation

1. **Clone and navigate to the API folder**:
   ```bash
   cd /Users/vikhyath/Documents/Prajwal/CoachIQ-API
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Set up environment variables**:
   ```bash
   cp env.example .env
   ```

4. **Edit `.env` and add your Google Gemini API key**:
   ```env
   GOOGLE_GENERATIVE_AI_API_KEY=your_actual_api_key_here
   PORT=3001
   ALLOWED_ORIGINS=http://localhost:8081,exp://localhost:8081
   ```

## Running the Server

### Development Mode (with auto-reload):
```bash
npm run dev
```

### Production Mode:
```bash
npm start
```

The server will start on `http://localhost:3001`

## API Endpoints

### 1. Health Check
```
GET /health
```

Response:
```json
{
  "status": "ok",
  "message": "CoachIQ API is running"
}
```

### 2. Analyze Gameplay
```
POST /api/analyze-gameplay
Content-Type: multipart/form-data
```

**Body Parameters:**
- `sport` (string, required): Sport type (e.g., "kabaddi", "cricket")
- `role` (string, required): Player role (e.g., "Raider", "Defender")
- `identifier` (string, required): Visual identifier (e.g., "Red jersey #7")
- `inputType` (string, required): Either "file" or "youtube"
- `video` (file, required if inputType="file"): Video file (max 100MB)
- `youtubeUrl` (string, required if inputType="youtube"): YouTube video URL

**Response:** Server-Sent Events (SSE) stream

```
data: {"text":"Analyzing"}
data: {"text":" the"}
data: {"text":" gameplay..."}
...
data: [DONE]
```

**Example (using curl)**:
```bash
# File upload
curl -X POST http://localhost:3001/api/analyze-gameplay \
  -F "sport=kabaddi" \
  -F "role=Raider" \
  -F "identifier=Red jersey #7" \
  -F "inputType=file" \
  -F "video=@/path/to/video.mp4"

# YouTube URL
curl -X POST http://localhost:3001/api/analyze-gameplay \
  -F "sport=kabaddi" \
  -F "role=Raider" \
  -F "identifier=Player in blue" \
  -F "inputType=youtube" \
  -F "youtubeUrl=https://youtube.com/watch?v=..."
```

### 3. Generate Diet Plan
```
POST /api/generate-diet-plan
Content-Type: application/json
```

**Body:**
```json
{
  "age": 25,
  "weight": 70,
  "height": 175,
  "sport": "kabaddi",
  "goals": "Increase stamina and muscle",
  "dietary_restrictions": "vegetarian",
  "allergies": "nuts"
}
```

**Response:**
```json
{
  "dietPlan": {
    "daily_calories": 2800,
    "macros": {
      "protein_grams": 140,
      "carbs_grams": 350,
      "fats_grams": 93
    },
    "meals": { ... },
    "hydration": { ... },
    "timing": [...],
    "supplements": [...],
    "tips": [...]
  },
  "raw": "Full AI response text"
}
```

### 4. Generate Training Schedule
```
POST /api/generate-training-schedule
Content-Type: application/json
```

**Body:**
```json
{
  "sport": "kabaddi",
  "skill_level": "intermediate",
  "available_hours": 12,
  "available_days": "Monday to Friday",
  "preferred_time": "evening",
  "goals": "Improve agility and raiding techniques"
}
```

**Response:**
```json
{
  "schedule": {
    "monday": {
      "activity_type": "Skills Training",
      "duration_minutes": 90,
      "exercises": [...],
      "focus_areas": [...],
      "intensity": "High",
      "notes": "..."
    },
    ...
  },
  "weekly_summary": { ... },
  "tips": [...],
  "progression_notes": "..."
}
```

## Deployment

### Deploy to Vercel

1. Install Vercel CLI:
   ```bash
   npm install -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

3. Set environment variables in Vercel dashboard:
   - `GOOGLE_GENERATIVE_AI_API_KEY`
   - `ALLOWED_ORIGINS` (add your production app URL)

### Deploy to Railway

1. Install Railway CLI:
   ```bash
   npm install -g railway
   ```

2. Deploy:
   ```bash
   railway up
   ```

3. Set environment variables in Railway dashboard

### Deploy to Render

1. Create a new Web Service on Render
2. Connect your GitHub repository
3. Set environment variables in Render dashboard
4. Deploy

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GOOGLE_GENERATIVE_AI_API_KEY` | Google Gemini API key | Required |
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | development |
| `ALLOWED_ORIGINS` | CORS allowed origins (comma-separated) | http://localhost:8081 |
| `MAX_VIDEO_SIZE` | Max video upload size in bytes | 104857600 (100MB) |

### Rate Limiting

- **Window**: 15 minutes
- **Max Requests**: 100 per IP
- **Scope**: All `/api/*` endpoints

To modify, edit `index.js`:
```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
```

## Error Handling

All endpoints return consistent error responses:

```json
{
  "error": "Error message",
  "details": "Additional details (development only)"
}
```

Common HTTP status codes:
- `400`: Bad Request (missing/invalid parameters)
- `413`: Payload Too Large (video file too big)
- `429`: Too Many Requests (rate limit exceeded)
- `500`: Internal Server Error

## Testing

### Test with curl

**Health check:**
```bash
curl http://localhost:3001/health
```

**Generate diet plan:**
```bash
curl -X POST http://localhost:3001/api/generate-diet-plan \
  -H "Content-Type: application/json" \
  -d '{
    "age": 25,
    "weight": 70,
    "height": 175,
    "sport": "kabaddi",
    "goals": "Increase stamina"
  }'
```

### Test with Postman

1. Import the endpoints into Postman
2. Set `Content-Type` header appropriately
3. For file uploads, use form-data
4. For JSON, use raw JSON body

## Security Considerations

1. **API Keys**: Never commit `.env` file with real API keys
2. **CORS**: Restrict `ALLOWED_ORIGINS` in production
3. **Rate Limiting**: Adjust limits based on your needs
4. **File Upload**: Validates file type and size
5. **Input Validation**: All endpoints validate required fields

## Troubleshooting

### "GOOGLE_GENERATIVE_AI_API_KEY not set"
- Make sure you've created a `.env` file
- Copy `env.example` to `.env`
- Add your actual API key

### "Not allowed by CORS"
- Add your app's origin to `ALLOWED_ORIGINS` in `.env`
- For React Native, use `http://localhost:8081` or `exp://localhost:8081`

### "Payload too large"
- Video file exceeds `MAX_VIDEO_SIZE`
- Compress the video or increase the limit in `.env`

### Rate limit errors
- Wait for the rate limit window to reset (15 minutes)
- Or increase the limit in `index.js`

## Project Structure

```
CoachIQ-API/
├── index.js              # Main Express server
├── package.json          # Dependencies
├── env.example           # Environment variables template
├── routes/
│   ├── analyze-gameplay.js    # Gameplay analysis endpoint
│   ├── generate-diet.js       # Diet plan endpoint
│   └── generate-schedule.js   # Training schedule endpoint
└── utils/
    └── ai-client.js      # Vercel AI SDK wrapper
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License

## Support

For issues or questions:
1. Check the troubleshooting section
2. Review Google Gemini documentation
3. Check Vercel AI SDK documentation

---

**Built with ❤️ for CoachIQ**

