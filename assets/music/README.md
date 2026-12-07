# Musik für das Fangprotokoll

The game works without any files in this folder: if a track is missing, a
quiet generative piece plays in its place (made in the browser, in
`js/audio.js`). To use your own music, put an MP3 file here under exactly
one of these names:

| File               | Plays when                                              |
|--------------------|---------------------------------------------------------|
| `menue.mp3`        | Title screen / main menu                                |
| `teich.mp3`        | Normal fishing at the basin (the main loop)             |
| `riesenwels.mp3`   | After the Anomalie is announced, through the finale     |
| `abschluss.mp3`    | The ending scene and the Fangbescheid                   |

How the files are used:

- Every track **loops**, so cut it at a clean loop point.
- Volume is set by the game, and the music gets quieter (ducks) while
  characters talk. You don't need to normalise for dialogue.
- A file is tried once per page load. If it is missing or can't be
  played, that slot quietly falls back to the generative music. The page
  never waits more than about four seconds for a file.
- The player's settings (Musik AN/AUS) are respected and saved.
- Keep each file reasonably small (about 2–4 MB) so phones load it quickly.

Note for testing: while a slot has no file, the browser console shows
one "404 (Not Found)" line for it. This is expected and harmless.
The end-to-end tests ignore exactly these lines.
