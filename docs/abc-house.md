# ABC House

Tap the yellow ABC tablet. Luna also has one in the farm header. The preschool welcomes visitors year-round, including after class. The normal school calendar still controls attendance.

## Four ways to play

Tap the picture buttons at the top of a phone or along the side of a landscape tablet. A game stays where you left it while you visit the other games. Every finished round earns three tickets. Tap **Next** when you're ready for a new round. There's no timer or penalty for exploring or skipping a round.

- **Trace** opens with 木, tree, mù. Tap either word to hear it or use **Hear both**. Trace the pale shape with a finger. The meter fills as the drawing covers the guide. Finishing a card marks it with a star. Tap **Again** to practice. Tap **First words** to see the cards or change decks.
- **Count** starts with one carrot and works up to five. Tap a carrot to feed the bunny and grow a numbered flower. Tap the bunny or its speech bubble to hear the animal's name or the number in English and Mandarin.
- **Listen** asks the child to find a picture out of three. The bird button or the speaker repeats the word. Tap another picture to hear its name and then the original word again. There are twelve words. Pick **English**, **Both** or **中文** for the prompts.
- **Twins** hides pairs of animals behind doors. Tap two doors and listen to each animal's name. Different animals stay visible until the next choice. Matching animals keep their stars. The first board has two pairs and the next two have three pairs each.

The active character's save keeps the tickets, tracing stars, place in each game and choice of listening language. Leaving ABC House clears unfinished drawings and the positions of the pictures. When you return, the buttons lead back to each game's current lesson.

## Cards and voices

The 36 starter words come from the two larger decks. The Kangxi set uses the regular ideographs corresponding to Unicode U+2F00 through U+2FD5. The Heisig-style set contains 253 beginner elements, variant forms and characters built from them. It is an independent teaching selection. The decks share 101 cards, for 366 distinct shapes. Keywords are short learning cues. For a component like 氵 the audio gives the reading of the underlying 水. The cards use one reading per cue, including for characters with several pronunciations.

The local practice font is an outline subset of Noto Sans CJK SC. See [the font license](../app/src/main/assets/fonts/OFL-Ancestral-Scripts.txt).

English audio was synthesized using [Piper's LJSpeech voice](https://huggingface.co/rhasspy/piper-voices/tree/main/en/en_US/ljspeech/medium), trained on [the public-domain LJ Speech dataset](https://keithito.com/LJ-Speech-Dataset/). Mandarin audio was synthesized using [Piper's Mandarin AISHELL-3 voice](https://huggingface.co/writeAPoemForYou/piper-voices-zh-AISHELL-3), trained on [AISHELL-3](https://www.openslr.org/93/) by Yao Shi, Hui Bu, Xin Xu, Shaoji Zhang and Ming Li. The Mandarin clips use explicit pinyin with pitch contours adjusted for isolated tones. The app ships MP3s, with no voice model or microphone needed.

## Implementation

Each line of `abc-cards.js` holds a glyph, English cue, tone-marked pinyin and deck membership. K means Kangxi, H means Heisig-style and B means both. The English and Mandarin scripts are loaded only when ABC House plays audio. Their keys must match the English and pinyin fields exactly.

The scorer uses the same 112-pixel shape the player sees. It compares coverage of the guide and the proportion of ink near it, with a margin for small hands. No stroke direction, sequence or time limit is imposed. The picture activities in `abc-play.js` draw the artwork locally and use the same bundled recordings as the cards.

## Checks

Run from the repository root with Playwright and Chromium. Set `CHROMIUM` for a custom browser path. Set `ANCESTRAL_PORCH` to the absolute path of the hub's `ancestral/porch.mjs` for the two-device test. All test invitations stay local.

```sh
python3 tests/abc-house.py
python3 tests/abc-play.py
python3 tests/farm-abc-tablets.py
python3 tests/farm-luna-tablet.py
python3 tests/farm-players.py
python3 tests/farm-child.py
```
