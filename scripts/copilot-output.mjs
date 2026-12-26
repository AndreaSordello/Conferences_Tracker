// Copilot emits JSON Lines; the last assistant message is its final answer.
export function parseCopilotOutput(output) {
  const messages = [];
  for (const line of output.split(/\r?\n/)) {
    if (!line.trim()) continue;
    let event;
    try { event = JSON.parse(line); } catch { continue; }
    if (event.type === 'assistant.message' && typeof event.data?.content === 'string') messages.push(event.data.content);
  }
  if (!messages.length) throw new Error('No assistant message in Copilot JSON event stream');
  const answer = messages.at(-1).trim();
  const fenced = /^```(?:json)?\s*([\s\S]*?)\s*```$/i.exec(answer);
  let parsed;
  try { parsed = JSON.parse(fenced ? fenced[1] : answer); }
  catch { throw new Error(`Final assistant response is not JSON: ${answer.slice(0, 500).replace(/\s+/g, ' ')}`); }
  if (!Array.isArray(parsed.candidates)) throw new Error('Final JSON has no candidates array');
  return parsed.candidates;
}
