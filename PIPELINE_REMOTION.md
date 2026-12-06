# TheSpinGage reels, REMOTION track (Monday, Wednesday, Friday, Sunday): how to make and publish one

This is the second, separate track. It has its own files: PIPELINE_REMOTION.md (this file), state_remotion.json, calendar_old.md. Never read or change PIPELINE.md, state_remotion.json or calendar_old.md (they belong to the Tuesday/Thursday AI-video track).
Schedule: Monday, Wednesday, Friday, Sunday. The run starts about 19:41 and publishes at 21:00 Africa/Casablanca.

Reply to Aymen in Moroccan Darija written in Arabic script.

## Fixed rules (from Aymen)
- Voice: ElevenLabs only (voice only). Visuals: Remotion only. Never use Higgsfield, Base44 or the Chrome extension.
- Publishing: Metricool connector, brand SPINGAGE, blogId 8601547 (Instagram spingage_morocco), timezone Africa/Casablanca.
- 1080x1920, 30 fps, important text and graphics between x=120 and x=960. No background music (soft synthesized SFX only). 35-60 s.
- Motion design, faceless avatars, cafe/shop decor, no generated images. Hook written big in the first 2 seconds.
- Same style as studio/src/Reel01Zaafan.tsx (reuse studio/src/cafe/art.tsx, word-by-word RTL captions, CairoSG font).
- Never offer a gift for a Google review. Never invent figures, clients or results. Collecting client data is "with consent".
- Ideas listed in state_remotion.json "skip" need real data, screenshots or written consent: do not make them.

## Steps
1. Read state_remotion.json and calendar_old.md. Take idea number next_idea (skip those in "skip").
2. Metricool getScheduledPosts for 8601547: if a post is already scheduled for today, or state history already has this idea, stop and report.
3. Voice: ElevenLabs creative_generate_speech, model eleven_v4, one take, Darija script with audio tags like [warmly], [angry].
   Flow id lnH1H9fGV4BMwRs3Uumk. Narrator H6pm0ljbvfqt4fzJd9Py ("Yassine - Clear and Modern"); angry client HDOMjJHzRAmQp1WILXWb ("Yassin - Powerful & Raspy").
   Other characters: choose with creative_list_voices.
4. Get word timestamps and the content URL with creative_get_flow_run_status (use the media[].url, not master_url).
5. Download the audio through GitHub Actions: write requests/audio.json as [{"name":"ideaNN-narrator.mp3","url":"https://elevenlabsusercontent.com/..."}],
   commit, push to main, wait about 60 s, git pull. Files appear in audio/. (The cloud shell cannot reach ElevenLabs directly.)
6. In studio/: npm ci. Create src/ReelNN<Name>.tsx, src/reelNN/timing.json, public/reelNN/, scripts/make_sfx_reelNN.py. Register in src/index.tsx
   (keep the earlier compositions). Loudness-normalise narration to -17 LUFS.
7. Render stills of every scene first (adapt stills.mjs), LOOK at them, fix overlaps, wrapping and safe-area problems.
   Browser: pass --browser-executable pointing at the headless shell under /opt/pw-browsers (check with ls).
8. npx remotion render src/index.tsx <Id> out/<Id>.mp4 --crf=19 --browser-executable=...
   Then ffmpeg -c:v copy -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac. Check duration, audio present, file under 50 MB.
9. Copy to videos/<Id>.mp4, commit, push. Link:
   https://raw.githubusercontent.com/vymenn/spingage-reels/<commit sha>/videos/<Id>.mp4  (check it returns 200).
10. Metricool createScheduledPost: that link in media, instagramData {"type":"REEL","showReelOnFeed":true,"isAiGenerated":true},
    publicationDate today 21:00 Africa/Casablanca (if already past 20:55, 15 minutes from now), autoPublish true, draft false.
    Caption in Darija: hook with emojis, short problem/solution, CTA from the calendar (الرابط فالبيو, or كتب «عجلة» فالكومنتير),
    a question, 12-15 hashtags. Only claims the calendar supports.
11. Update state_remotion.json (next_idea, history), commit the source, push.
12. Report: idea, publish time, Metricool plannerUrl, 3-4 still frames (SendUserFile), the caption, anything to check.
    If the CTA is «عجلة», remind Aymen to send the demo to commenters.

If any step fails, do not publish anything half-finished: report what failed.

## Test mode
If the run starts outside 19:00-21:30 Africa/Casablanca, or the prompt says TEST: do everything, but create the Metricool post as
draft true, autoPublish false, dated 14 days ahead, caption starting with "TEST", and do not change state_remotion.json.
