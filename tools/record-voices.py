#!/usr/bin/env python3
"""Record every spoken line that has no recording yet, through the treg CLI (Google Gemini TTS).

  python3 tools/record-voices.py            list what would be recorded and the likely cost
  python3 tools/record-voices.py --record   record it
"""
import base64, json, os, subprocess, sys, tempfile
from concurrent.futures import ThreadPoolExecutor

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
CALM = ("Very calm, slow and close to the microphone, like reading to someone who is almost asleep. Low energy, soft consonants, warm, "
        "unhurried, with long natural pauses between sentences. Understated, never dramatic, never salesy. Neutral British English.")
NARRATORS = {
    "1": ("Algieba", CALM + " A man in his fifties with a low, smooth voice."),
    "2": ("Vindemiatrix", CALM + " A woman in her forties with a gentle, steady voice."),
    "3": ("Enceladus", CALM + " A man, breathy and very quiet, almost a whisper."),
}
NARRATOR = os.environ.get("NARRATOR", "1")  # the chosen voice is 1
VOICES = {
    "tove": ("Gacrux", "Deeply relaxed and unhurried, like someone reading a letter quietly to herself late in the evening. Low energy, soft and natural, relaxed jaw, "
             "gentle falling endings, long easy pauses between sentences. No performance, no brightness, no sing-song, no smile in the voice, never cute or theatrical. "
             "Neutral, light British English. A woman in her late fifties with a low, slightly husky, settled voice."),
    "father": ("Algenib", "An old man reading from his own logbook, quietly content. Gravelly, slow, plain and kind, with long pauses. Slight Scandinavian accent in English."),
}
JS = """
global.window = global; global.LH = {};
for (const f of ['story', 'roll', 'voice']) require(process.cwd() + '/js/' + f + '.js');
const out = [], seen = new Set(), add = (who, text) => { const id = LH.lineId(text); if (text && !seen.has(id)) { seen.add(id); out.push({ id, who, text }); } };
LH.INTRO.forEach(p => add('narrator', p.say)); LH.NIGHTS.forEach((x, i) => { const c = Object.assign({ n: i + 1 }, x); add('narrator', c.open); LH.letterParts(c).forEach(p => add(p.who, p.text)); add('narrator', c.note); add('narrator', c.ask); });
LH.AFTER.forEach(x => { add('narrator', x.open); add('narrator', x.find); }); LH.AFTER_ASK.forEach(x => add('narrator', x));
Object.values(LH.SMALL).flat().forEach(x => add('narrator', x)); [...LH.THOUGHTS.any, ...LH.THOUGHTS.quiet].forEach(x => add('narrator', x));
console.log(JSON.stringify(out));
"""
lines = json.loads(subprocess.run(["node", "-e", JS], capture_output=True, text=True, check=True).stdout)
todo = [l for l in lines if not os.path.exists(f"voice/{l['id']}.mp3")]
chars = sum(len(l["text"]) for l in todo)
print(f"{len(lines)} spoken lines, {len(todo)} not recorded, {chars} characters, roughly ${chars * 0.0000215:.2f}")

def manifest():
    ids = [l["id"] for l in lines if os.path.exists(f"voice/{l['id']}.mp3")]
    open("voice/manifest.js", "w").write("LH.VOICES = " + json.dumps(ids) + ";\n")

if "--record" not in sys.argv:
    sys.exit()
if NARRATOR not in NARRATORS:
    sys.exit("Choose a narrator first: NARRATOR=1, 2 or 3")
VOICES["narrator"] = NARRATORS[NARRATOR]

def record(l):
    voice, style = VOICES[l["who"]]
    text = l["text"].lower().capitalize() if l["text"].isupper() else l["text"]
    body = {"contents": [{"parts": [{"text": text, "speechMetadata": {"style": style}}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    with tempfile.TemporaryDirectory() as d:
        json.dump(body, open(d + "/b.json", "w"))
        r = subprocess.run(["treg", "--json", "call", "google-ai.voice-gen.gemini-3-8-flash-tts", "--query", "model=gemini-3.8-flash-tts", "--data", f"@{d}/b.json",
                            "-H", "X-Treg-Route-Max-Cost: 0.06", "-H", f"Idempotency-Key: lh-{voice}-{l['id']}"], capture_output=True, text=True)
        try:
            answer = json.loads(r.stdout)
            parts = answer["result"]["candidates"][0]["content"]["parts"]
            open(d + "/a.wav", "wb").write(base64.b64decode(next(p["inlineData"]["data"] for p in parts if "inlineData" in p)))
        except Exception as e:
            print("FAILED", l["id"], l["text"][:50], repr(e), r.stderr[:200]); return 0
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", d + "/a.wav", "-af", "loudnorm=I=-20:TP=-2:LRA=8", "-ar", "44100", "-b:a", "80k", f"voice/{l['id']}.mp3"], check=True)
        return answer["_treg"]["charged_micro"] / 1e6

with ThreadPoolExecutor(5) as pool:
    print(f"Spent ${sum(pool.map(record, todo)):.2f}")
manifest()
