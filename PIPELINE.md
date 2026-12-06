# TheSpinGage reels: how to make and publish one ("ريلز القافية والقضية")

Reply to Aymen in Moroccan Darija written in Arabic script.

## Fixed rules (from Aymen)
- Style of Episode 2 "الحاج ربّاح": 3D animated characters, AI video clips and voices generated with ElevenLabs, edited in Remotion.
- Publishing: Metricool connector, brand SPINGAGE, blogId 8601547 (Instagram spingage_morocco), timezone Africa/Casablanca.
- Schedule: Tuesday and Thursday. The run starts at 17:47 and publishes at 20:00.
- 1080x1920, 30 fps, 35-60 s. Important text and graphics between x=120 and x=960; nothing important in the top 15% or bottom 20%; never over eyes or mouth.
- Script from calendar.md WORD FOR WORD (hook, punchline, choice, reveal, problem, demo, CTA, callback). Never change it; you may suggest a change in the report.
- Every character is clearly an adult. The humour stays in the words: no sexual gesture, pose, framing or visual, and nothing suggestive in the prompts.
- New characters for each reel, matching its sector; the same face and the same voice inside one reel.
- No Google review anywhere. No invented figures, results, clients or features. Demo QR codes are fake and not scannable.
- No picture or character stays static for more than 2 s. Story scenes keep scanlines, vignette and grain.
- Never use Higgsfield, Base44 or the Chrome extension. Never commit secrets: ElevenLabs flow and subscription URLs carry a token, never write them in a file or a report.

## Budget (paid ElevenLabs generation approved by Aymen on 6 Dec 2026)
- About 10,500 credits per reel (Episode 2: 10,488). Hard cap per run: 11,000.
- Before generating anything: account_get_usage. If remaining credits are under 10,000, generate nothing, publish nothing, and tell Aymen (he needs a bigger plan or the monthly reset).
- Plan all images, clips and voices first, with their cost; the total must fit under both the cap and the remaining credits.
- Images: gemini-nano-banana-2.1, 9:16. About 305 credits with one reference, 407 with two. Episode 2: 2 character references + 7 scene images.
- Video: veo-3.1-lite-generate-001, 9:16, 720p, generate_audio false, 4/6/8 s, about 182 credits per second. Episode 2: 7 clips, 36 s in total. Wire the scene image to the start_frame port.
- One generation each. Never call a generation again to retry. If a clip is broken, animate its still image in Remotion instead (camera moves, cuts).

## Voices
- eleven_v4. Narrator H6pm0ljbvfqt4fzJd9Py ("Yassine - Clear and Modern"), one take per line.
- The reel's main character: pick with creative_list_voices (Moroccan Darija). Put all of their lines in one take, then split on the silences.

## Steps
1. Read calendar.md and state.json. The reel number is queue[0].
2. Metricool getScheduledPosts for 8601547: if a post is already scheduled for today, stop before spending anything and report.
3. Check credits (see Budget). Write the storyboard.
4. Create one ElevenLabs flow for the reel; make the character references, then scene images, then clips (look at each result with creative_get_flow_run_status).
5. Download images, clips and voices through GitHub Actions (the cloud shell cannot reach ElevenLabs): write requests/audio.json as
   [{"name":"r04-v1.mp4","url":"https://elevenlabsusercontent.com/..."}] (use media[].url), commit, push to main, wait, git pull.
   mp3 files arrive in audio/, everything else in media/. Check frames of every clip with ffmpeg and LOOK at them.
6. In studio/ (npm ci): copy the Episode 2 template from src/ep/ (SpinGageRebbahEp2.tsx, rebbah/script.json, scripts/ep_audio.py, zaafan/kit.tsx, zaafan/demo.tsx)
   into new files for this reel. The folder name "zaafan" is only the shared kit. Adapt texts, speaker name, buttons, scenes and the demo decor to the sector.
   Assets go in public/<reel>/video and public/<reel>/voice. Register the composition in src/index.tsx (keep the earlier ones).
   The demo may be cut into several beats, but its words stay exactly as written.
   ep_audio.py builds voice files, word timings, synthesised music/SFX and timeline.json (set its paths to this reel).
7. Render stills of every scene and LOOK at them: wrapping, overlaps, safe area, consistent faces.
8. Render as an image sequence in chunks of about 400 frames (--sequence --image-format=jpeg --muted --concurrency=2 --gl=swangle
   --offthreadvideo-cache-size-in-bytes=600000000), render the audio separately, stitch with ffmpeg (libx264 crf 23, maxrate 6M, bt709, aac 192k,
   loudnorm I=-15:TP=-1.5). Browser: --browser-executable with the headless shell under /opt/pw-browsers.
   Check duration, frame count, audio present, file under 50 MB.
9. Copy to videos/<Id>.mp4, commit, push. Link:
   https://raw.githubusercontent.com/vymenn/spingage-reels/<commit sha>/videos/<Id>.mp4 (check it returns 200).
10. Metricool createScheduledPost: that link in media, instagramData {"type":"REEL","showReelOnFeed":true,"isAiGenerated":true},
    publicationDate today 20:00 Africa/Casablanca (if already past 19:55, 15 minutes from now), autoPublish true, draft false.
    Caption in clean Darija (no innuendo in the caption): the product situation, the CTA of the script, a question, 12-15 hashtags.
11. Update state.json (remove the number from queue, add to history), commit the source, push.
12. Report: reel, publish time, Metricool plannerUrl, 3-4 still frames (SendUserFile), caption, credits used and left,
    and that the Darija pronunciation could not be checked by ear and lips are not synced.

If any step fails, do not publish anything half-finished: report what failed.

## Test mode
If the run starts outside 17:30-20:00 Africa/Casablanca, or the prompt says TEST: do not generate anything paid; check the setup,
and report what would be made.
