const express = require('express');
const { generateAIText } = require('../utils/ai-client');

const router = express.Router();

router.post('/', async (req, res) => {
  try {
    const { age, weight, height, sport, goals, dietary_restrictions, allergies } = req.body;

    // Validate required fields
    if (!age || !weight || !height || !sport || !goals) {
      return res.status(400).json({
        error: 'Missing required fields: age, weight, height, sport, goals'
      });
    }

    // Create the diet plan prompt
    const prompt = `Create a comprehensive personalized diet and nutrition plan for an athlete with the following profile:

**Athlete Profile:**
- Age: ${age} years
- Weight: ${weight} kg
- Height: ${height} cm
- Sport: ${sport}
- Goals: ${goals}
${dietary_restrictions ? `- Dietary Restrictions: ${dietary_restrictions}` : ''}
${allergies ? `- Allergies: ${allergies}` : ''}

**Please provide:**
1. Daily calorie target
2. Macro breakdown (protein, carbohydrates, fats) with grams
3. Detailed meal plan:
   - Breakfast (with specific foods and portion sizes)
   - Mid-morning snack
   - Lunch (with specific foods and portion sizes)
   - Afternoon snack
   - Dinner (with specific foods and portion sizes)
   - Pre/Post workout meals if applicable
4. Hydration goals (water intake in liters)
5. Timing recommendations (when to eat relative to training)
6. Supplement suggestions (if any)
7. General nutrition tips for ${sport} athletes

Please format the response as a structured JSON object with these keys:
{
  "daily_calories": number,
  "macros": {
    "protein_grams": number,
    "carbs_grams": number,
    "fats_grams": number
  },
  "meals": {
    "breakfast": { "foods": ["item 1", "item 2"], "calories": number },
    "mid_morning_snack": { "foods": ["item 1"], "calories": number },
    "lunch": { "foods": ["item 1", "item 2", "item 3"], "calories": number },
    "afternoon_snack": { "foods": ["item 1"], "calories": number },
    "dinner": { "foods": ["item 1", "item 2", "item 3"], "calories": number },
    "pre_workout": { "foods": ["item 1"], "calories": number },
    "post_workout": { "foods": ["item 1"], "calories": number }
  },
  "hydration": {
    "daily_water_liters": number,
    "notes": "string"
  },
  "timing": ["tip 1", "tip 2"],
  "supplements": ["supplement 1", "supplement 2"],
  "tips": ["tip 1", "tip 2", "tip 3"]
}

Make it practical, achievable, and tailored to a ${sport} athlete.`;

    // Generate the diet plan
    const { text, error } = await generateAIText(prompt, {
      temperature: 0.7,
      maxTokens: 2500,
    });

    if (error) {
      return res.status(500).json({
        error: 'Failed to generate diet plan',
        details: error
      });
    }

    // Try to parse as JSON, or return as text
    try {
      // Remove markdown code blocks if present
      const cleanedText = text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      const dietPlan = JSON.parse(cleanedText);
      res.json({ dietPlan, raw: text });
    } catch (parseError) {
      // If JSON parsing fails, return as text
      res.json({ dietPlan: null, raw: text });
    }

  } catch (error) {
    console.error('Diet generation error:', error);
    res.status(500).json({
      error: 'Failed to generate diet plan',
      details: error.message
    });
  }
});

module.exports = router;

