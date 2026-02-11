import Anthropic from "@anthropic-ai/sdk";

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY!,
});

export async function analyzeProfile(
  profileImageBase64: string,
  answers: {
    whatYouDo: string;
    knownFor: string;
    audience: string;
    uniquePerspective: string;
  }
) {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-5-20250929",
    max_tokens: 2048,
    messages: [
      {
        role: "user",
        content: [
          {
            type: "image",
            source: {
              type: "base64",
              media_type: "image/png",
              data: profileImageBase64,
            },
          },
          {
            type: "text",
            text: `Analyze this LinkedIn profile screenshot and the user's responses below. Identify the top 5 profile improvements (headline, banner, about section, featured content, background). Be specific and tactical. Then create a one-sentence positioning statement that captures their unique value.

User Responses:
- What they do: ${answers.whatYouDo}
- What they want to be known for: ${answers.knownFor}
- Their target audience: ${answers.audience}
- What makes their perspective unique: ${answers.uniquePerspective}

Respond in this exact JSON format:
{
  "improvements": [
    {
      "area": "Headline",
      "issue": "Current issue description",
      "recommendation": "Specific tactical recommendation"
    }
  ],
  "positioning_statement": "One sentence positioning statement"
}

Return ONLY the JSON, no other text.`,
          },
        ],
      },
    ],
  });

  const responseText =
    message.content[0].type === "text" ? message.content[0].text : "";

  // Parse the JSON from the response, handling potential markdown code blocks
  const jsonMatch = responseText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error("Failed to parse AI response as JSON");
  }

  return JSON.parse(jsonMatch[0]);
}
