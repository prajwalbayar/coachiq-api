const express = require('express');
const { generateAIText } = require('../utils/ai-client');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { sport, skill_level, available_hours, available_days, preferred_time, goals } = req.body;

    // Validate required fields
    if (!sport || !skill_level || !available_hours) {
      return res.status(400).json({
        error: 'Missing required fields: sport, skill_level, available_hours'
      });
    }

    // Create the training schedule prompt
    const prompt = `Create a comprehensive weekly training schedule for a ${sport} athlete with the following details:

**Athlete Profile:**
- Sport: ${sport}
- Skill Level: ${skill_level}
- Available Training Hours per Week: ${available_hours} hours
- Available Days: ${available_days || 'All days'}
- Preferred Training Time: ${preferred_time || 'Flexible'}
- Specific Goals: ${goals || 'General improvement'}

**Please provide a detailed weekly schedule that includes:**
1. A day-by-day breakdown (Monday through Sunday)
2. For each training day, specify:
   - Type of activity (e.g., Skills Training, Strength & Conditioning, Cardio, Rest/Recovery, Match Practice)
   - Duration in minutes
   - Specific exercises or drills (at least 3-5 per session)
   - Focus areas (what skills/aspects to work on)
   - Intensity level (Low, Medium, High)
   - Notes or tips for that day
3. Include at least 1-2 rest/recovery days
4. Balance between different training types
5. Progressive difficulty throughout the week

Format the response as a JSON object with this structure:
{
  "schedule": {
    "monday": {
      "activity_type": "Skills Training",
      "duration_minutes": 90,
      "exercises": ["drill 1", "drill 2", "drill 3"],
      "focus_areas": ["footwork", "coordination"],
      "intensity": "High",
      "notes": "Focus on technique"
    },
    "tuesday": { ... },
    "wednesday": { ... },
    "thursday": { ... },
    "friday": { ... },
    "saturday": { ... },
    "sunday": { ... }
  },
  "weekly_summary": {
    "total_training_hours": number,
    "skills_sessions": number,
    "strength_sessions": number,
    "cardio_sessions": number,
    "rest_days": number
  },
  "tips": ["tip 1", "tip 2", "tip 3"],
  "progression_notes": "How to progress this schedule over time"
}

Make it specific to ${sport} and appropriate for ${skill_level} level athletes.`;

    // Generate the training schedule
    const { text, error } = await generateAIText(prompt, {
      temperature: 0.7,
      maxTokens: 3000,
    });

    if (error) {
      return res.status(500).json({
        error: 'Failed to generate training schedule',
        details: error
      });
    }

    // Try to parse as JSON, or return as text
    try {
      // Remove markdown code blocks if present
      const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const schedule = JSON.parse(cleanedText);
      res.json({ schedule, raw: text });
    } catch (parseError) {
      // If JSON parsing fails, return as text
      res.json({ schedule: null, raw: text });
    }

  } catch (error) {
    console.error('Schedule generation error:', error);
    res.status(500).json({
      error: 'Failed to generate training schedule',
      details: error.message
    });
  }
});

module.exports = router;

