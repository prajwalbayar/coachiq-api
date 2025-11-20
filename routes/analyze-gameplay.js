const express = require('express');
const multer = require('multer');
const { streamAIText } = require('../utils/ai-client');

const router = express.Router();

// Configure multer for video uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_VIDEO_SIZE || 104857600), // 100MB default
  },
  fileFilter: (req, file, cb) => {
    // Accept video files only
    if (file.mimetype.startsWith('video/')) {
      cb(null, true);
    } else {
      cb(new Error('Only video files are allowed'), false);
    }
  },
});

router.post('/', upload.single('video'), async (req, res) => {
  try {
    const { sport, role, identifier, inputType, youtubeUrl } = req.body;

    // Validate required fields
    if (!sport || !role || !identifier) {
      return res.status(400).json({
        error: 'Missing required fields: sport, role, identifier'
      });
    }

    if (!inputType || (inputType !== 'file' && inputType !== 'youtube')) {
      return res.status(400).json({
        error: 'Invalid inputType. Must be "file" or "youtube"'
      });
    }

    // Validate video file or YouTube URL
    if (inputType === 'file' && !req.file) {
      return res.status(400).json({
        error: 'No video file provided'
      });
    }

    if (inputType === 'youtube' && !youtubeUrl) {
      return res.status(400).json({
        error: 'No YouTube URL provided'
      });
    }

    // Create the analysis prompt
    const prompt = `Analyze the ${sport} gameplay in the ${inputType === 'youtube' ? 'YouTube video at: ' + youtubeUrl : 'provided video'}.
    
The player to analyze is the ${role} and can be visually identified as: ${identifier}.

Give a coaching-style review of the player's performance. The user is a beginner or intermediate ${sport} player.

Please include:
1. A detailed paragraph summary of how the player performed (like verbal feedback from a coach).
2. A bullet-point list of specific mistakes and areas for improvement.
3. Actionable suggestions to fix those mistakes or improve their technique and decision-making.
4. A performance rating out of 10, covering key categories like agility, decision-making, strategy, and timing. Format as JSON: {"agility": 7, "decision_making": 6, "strategy": 8, "timing": 7, "overall": 7}
5. If possible, mention timestamps of key mistakes or highlights to support your feedback.

Keep explanations clear and beginner-friendly, and avoid complex terminology unless you define it.

${inputType === 'file' ? 'Note: The video file is attached for analysis.' : ''}`;

    // Stream the AI response
    const { stream, error } = await streamAIText(prompt, {
      temperature: 0.7,
      maxTokens: 3000,
    });

    if (error) {
      return res.status(500).json({
        error: 'Failed to analyze video',
        details: error
      });
    }

    // Set headers for streaming
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');

    // Stream the response
    try {
      for await (const chunk of stream) {
        res.write(`data: ${JSON.stringify({ text: chunk })}\n\n`);
      }
      res.write('data: [DONE]\n\n');
      res.end();
    } catch (streamError) {
      console.error('Streaming error:', streamError);
      res.write(`data: ${JSON.stringify({ error: 'Streaming failed' })}\n\n`);
      res.end();
    }

  } catch (error) {
    console.error('Gameplay analysis error:', error);
    res.status(500).json({
      error: 'Failed to analyze gameplay',
      details: error.message
    });
  }
});

module.exports = router;

