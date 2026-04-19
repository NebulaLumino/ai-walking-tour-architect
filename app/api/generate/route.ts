import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { city, availableTime, interests, fitness } = await req.json();
    const prompt = `You are a expert tour guide and urban explorer. Design a detailed self-guided walking tour.

Tour Details:
- City: ${city}
- Available Time: ${availableTime}
- Interests: ${interests}
- Fitness Level: ${fitness}

Please provide:
1. Tour overview with total estimated walking distance and time
2. Route sequence with numbered stops (name, address/area, why it's worth visiting)
3. Estimated time at each stop
4. Walking time between stops
5. Rest stop recommendations (cafes, parks, viewpoints)
6. Food/drink recommendations along the route (specific to ${city})
7. Insider tips for each stop (best photo angles, hidden details, what to avoid)
8. Practical logistics: Best starting point, nearest metro/transit, accessibility notes for ${fitness} fitness level
9. What to wear/bring for this ${fitness} fitness level tour in ${city}

Format as a numbered itinerary with clear time blocks. Be specific about locations.`;

    const { default: OpenAI } = await import('openai');
    const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY, baseURL: 'https://api.deepseek.com/v1' });
    const completion = await client.chat.completions.create({
      model: 'deepseek-chat',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.7,
      max_tokens: 1500,
    });

    return NextResponse.json({ result: completion.choices[0].message.content });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
