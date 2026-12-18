/* MuBTI · Edition II
   20 freshly written music-behavior questions · 16 curated artists
   6D standardized unit-cosine matching · Canvas PNG (4:5 + 9:16 IG Story) · A4 PDF · Native Share */
(() => {
  'use strict';

  const appEl = document.getElementById('mubti-app');
  if (!appEl) return;

  const BASEURL = (appEl.dataset.baseurl || '').replace(/\/$/, '');
  const assetUrl = p => `${BASEURL}${p.startsWith('/') ? p : '/' + p}`;

  const DIMS = ['scale', 'texture', 'temper', 'orbit', 'wit', 'groove'];

  const DISPLAY_AXES = [
    { key: 'scale', left: 'Intimate', right: 'Spectacle' },
    { key: 'texture', left: 'Organic', right: 'Synthetic' },
    { key: 'temper', left: 'Wistful', right: 'Fierce' },
    { key: 'orbit', left: 'Pop Pulse', right: 'Off-Center' },
  ];

  // =========================================================================
  // 20 Questions — Concrete listening habits, craft instincts, & temperament
  // =========================================================================
  const QUESTIONS = [
    // Part I · Listening Habits (1–7)
    {
      part: 'Part I · Listening Habits',
      text: "It's 1:30 a.m. and you're putting on headphones. What are you queuing?",
      options: [
        { text: 'One quiet album I know by heart, front to back, no shuffle', weights: { scale: -2, texture: -2, temper: -2, groove: -2, orbit: 1, wit: -1 } },
        { text: 'Something with warm sub-bass and a voice right against the mic', weights: { scale: -2, texture: 2, temper: -1, groove: 2, orbit: -1 } },
        { text: 'Loud, glossy club tracks I would never play in daylight', weights: { scale: 2, texture: 1, temper: 1, groove: 2, wit: 1, orbit: -1 } },
        { text: 'A left-field record full of strange synths and uneasy space', weights: { scale: -1, texture: 2, temper: -1, orbit: 2, groove: -1 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'A deep cut you loved for two years blows up as a 15-second clip everywhere. Honest reaction?',
      options: [
        { text: 'Quietly mourning the version of it that only belonged to me', weights: { orbit: 2, scale: -2, temper: 1, texture: -1 } },
        { text: 'Honestly, good for them — a huge chorus deserves a crowd', weights: { orbit: -2, scale: 2, groove: 1, wit: -1 } },
        { text: 'Amused at how wildly people are misreading the lyrics', weights: { wit: 2, orbit: -1, temper: 1, groove: -2, texture: -1 } },
        { text: 'Fine by me, I already moved on to their weirder b-sides', weights: { orbit: 2, texture: 2, temper: 1, wit: 1 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'What gets a song skipped inside the first thirty seconds?',
      options: [
        { text: 'Lazy lyrics that read like an inspirational fridge magnet', weights: { groove: -2, wit: 1, orbit: 2, texture: -2, temper: 1 } },
        { text: 'Dead percussion — no pocket, no bounce, no low end', weights: { groove: 2, texture: 2, scale: -1, orbit: -1 } },
        { text: 'Over-polished vocals with every breath and crack smoothed out', weights: { texture: -2, temper: 2, scale: -1, wit: -1, orbit: 1 } },
        { text: 'Trying too hard to sound edgy without an actual melody', weights: { orbit: -2, scale: 1, temper: -2, wit: -1, texture: -2 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'How is your music library actually organized?',
      options: [
        { text: 'Hyper-specific mood playlists titled like private jokes', weights: { wit: 2, orbit: -1, scale: -1, groove: -1, texture: -1 } },
        { text: 'Mostly saved albums played in proper tracklist order', weights: { orbit: 2, groove: -2, texture: -1, wit: -2, scale: -1 } },
        { text: 'Clean energy tiers — gym, pregame, late-night walk', weights: { groove: 2, scale: 2, orbit: -2, texture: 1 } },
        { text: 'One sprawling dump where jazz sits directly next to industrial pop', weights: { texture: 2, orbit: 2, temper: 2, wit: 1, groove: 1 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'You get handed the aux on a long highway drive at dusk.',
      options: [
        { text: 'Lush, slow ballads that turn the windshield into a film screen', weights: { texture: -2, scale: 1, temper: -2, wit: -2, groove: -2, orbit: -1 } },
        { text: 'Hazy late-night R&B and bass that keeps the car weightless', weights: { texture: 2, groove: 2, scale: -2, temper: -1, orbit: -1 } },
        { text: 'Heavy 808s, blown-out synths, volume well past polite', weights: { texture: 2, groove: 2, temper: 2, scale: 2, wit: 1 } },
        { text: 'Driving guitars and a chorus everyone ends up shouting together', weights: { texture: -2, temper: 2, orbit: -1, scale: 1, groove: 1 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'What keeps pulling you back to live shows?',
      options: [
        { text: 'A packed room screaming every word of the bridge in unison', weights: { scale: 2, orbit: -2, temper: 2, wit: 1, groove: -2, texture: -1 } },
        { text: 'Full-tilt staging, sweat, strobe lights, zero half-measures', weights: { scale: 2, texture: 1, groove: 2, temper: 1, wit: 1, orbit: -1 } },
        { text: 'That hush in a small room when one voice carries without a backing track', weights: { scale: -2, texture: -2, temper: -2, orbit: 1, groove: -2, wit: -1 } },
        { text: 'Unpredictable arrangements where familiar tracks mutate completely live', weights: { texture: 2, orbit: 2, scale: 2, wit: -2, temper: -1 } },
      ],
    },
    {
      part: 'Part I · Listening Habits',
      text: 'How do you usually stumble onto your next obsession?',
      options: [
        { text: 'Clicking through producer and mixer credits past midnight', weights: { orbit: 2, texture: 2, groove: 1, scale: -1 } },
        { text: 'A friend dropping a link with nothing but "listen to track 4"', weights: { scale: -2, orbit: 2, texture: -2, temper: 1, groove: -1 } },
        { text: 'Hearing a hook once in a club or store and tracking it down immediately', weights: { orbit: -2, scale: 1, groove: 2, wit: 1, texture: 1 } },
        { text: 'Reading a single lyric out of context and needing the whole record', weights: { groove: -2, wit: 1, texture: -2, orbit: -2, temper: -1 } },
      ],
    },

    // Part II · Inside the Record (8–14)
    {
      part: 'Part II · Inside the Record',
      text: 'Which moment in a track makes you drag the progress bar back fifteen seconds?',
      options: [
        { text: 'A bridge where quiet restraint suddenly cracks wide open', weights: { temper: 2, groove: -2, texture: -2, orbit: -1, scale: 1 } },
        { text: 'A sudden beat switch or bassline that drops out and slams back in', weights: { texture: 2, groove: 2, scale: -1, temper: -1, orbit: -1 } },
        { text: 'A dry, devastating one-liner delivered like it meant nothing', weights: { wit: 2, temper: 1, scale: -1, orbit: 2, texture: 1, groove: -1 } },
        { text: 'An unexpected chord resolution or string swell that catches in your chest', weights: { texture: -2, temper: -2, wit: -2, groove: -2, scale: -1, orbit: -1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'Pick the sonic texture you never get tired of hearing:',
      options: [
        { text: 'Close-mic’d acoustic guitar, raw amp hiss, fingers sliding on frets', weights: { texture: -2, scale: -2, groove: -2, temper: 1, orbit: 2 } },
        { text: 'Velvet strings, brushed drums, warm vintage reverb', weights: { texture: -2, scale: 1, temper: -2, wit: -2, orbit: -2, groove: -2 } },
        { text: 'Crisp dancefloor drums, shimmering synths, airtight pop hooks', weights: { texture: 1, groove: 2, orbit: -2, scale: 1, wit: 1 } },
        { text: 'Distorted snares, chopped vocals, glitchy industrial percussion', weights: { texture: 2, orbit: 2, temper: 1, scale: 1, groove: 1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'What kind of heartbreak song actually lands for you?',
      options: [
        { text: 'Scorched-earth, loud, petty, guitars cranked to eleven', weights: { temper: 2, texture: -2, orbit: -1, scale: 1, wit: 1, groove: -1 } },
        { text: 'Quiet, specific, almost tender — grief without raising its voice', weights: { temper: -2, texture: -2, scale: -2, wit: -2, groove: -2, orbit: -1 } },
        { text: 'Candid, slightly messy late-night rumination over a hypnotic groove', weights: { temper: -1, texture: 2, scale: -2, groove: 2, orbit: -1, wit: 1 } },
        { text: 'Full theatrical melodrama — soaring chorus, mascara running on the dancefloor', weights: { temper: 1, scale: 2, wit: -1, texture: 1, groove: 1, orbit: -1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'Which vocal style hooks you fastest?',
      options: [
        { text: 'Fearless, full-throated belts that fill the rafters', weights: { scale: 2, temper: 1, wit: -2, texture: -1, orbit: -1 } },
        { text: 'Conversational, knife-sharp phrasing where every syllable counts', weights: { wit: 2, groove: -2, orbit: 1, scale: -1, temper: 1, texture: -1 } },
        { text: 'Hushed, breathy, layered harmonies hovering right next to your ear', weights: { scale: -2, texture: 2, temper: -1, groove: 1, orbit: -1 } },
        { text: 'Elastic, unhinged cadence switching punchlines and characters mid-bar', weights: { groove: 2, wit: 2, texture: 2, temper: 2, orbit: 1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'How do you feel about chaos inside a song?',
      options: [
        { text: 'Keep it sleek — I respect precision, structure, and a clean wink', weights: { orbit: -2, scale: 1, wit: 2, groove: 1, texture: -1 } },
        { text: 'Turn it up — maximalist, unfiltered, borderline outrageous', weights: { temper: 2, wit: 2, groove: 2, texture: 2, orbit: 1 } },
        { text: 'Make it emotionally raw — cracked voice, feedback, barely held together', weights: { temper: 2, texture: -2, orbit: 2, scale: -2, groove: -1 } },
        { text: 'Make it structurally alien — odd meters, strange harmony, zero comfort zone', weights: { texture: 2, orbit: 2, wit: -2, scale: 2, groove: -1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'You get one afternoon in a studio. Who is sitting behind the board?',
      options: [
        { text: 'A pop architect obsessed with key changes and huge synth choruses', weights: { orbit: -2, scale: 2, groove: 2, texture: 1, wit: -1 } },
        { text: 'A chamber arranger with analog tape, upright piano, and a cello section', weights: { texture: -2, scale: -2, temper: -2, wit: -2, orbit: -1, groove: -2 } },
        { text: 'A nocturnal bedroom producer building woozy basslines at 3 a.m.', weights: { texture: 2, groove: 2, scale: -2, temper: 1, wit: 1 } },
        { text: 'A sound designer sampling field recordings, static, and modular rigs', weights: { texture: 2, orbit: 2, wit: -2, scale: 2, temper: -1 } },
      ],
    },
    {
      part: 'Part II · Inside the Record',
      text: 'A music video drops for your favorite track. What do you hope it looks like?',
      options: [
        { text: 'High-camp costumes, bold staging, theatrical commitment to the bit', weights: { scale: 2, orbit: -2, temper: 1, wit: -1, texture: 1 } },
        { text: 'Grainy 35mm film, twilight highways, faded summer nostalgia', weights: { texture: -2, temper: -2, wit: -2, scale: 1, groove: -2, orbit: -1 } },
        { text: 'Razor-sharp comedy that’s completely in on its own joke', weights: { wit: 2, orbit: -2, temper: 1, groove: 2, scale: 1 } },
        { text: 'Uncanny, surreal imagery that lingers even if you can’t explain it', weights: { orbit: 2, texture: 2, scale: -1, temper: -1, groove: -1 } },
      ],
    },

    // Part III · After Hours (15–20)
    {
      part: 'Part III · After Hours',
      text: 'Someone wrongs you in a way you definitely won’t forget. What actually happens?',
      options: [
        { text: 'I archive every receipt in my head and turn it into an airtight monologue', weights: { groove: -2, wit: 2, temper: 1, orbit: -2, texture: -2 } },
        { text: 'I call it out loudly, laugh about it, and make the better exit', weights: { scale: 2, temper: 2, wit: 1, groove: 2, texture: 1 } },
        { text: 'I go completely silent, burn slow, and let the resentment sharpen me', weights: { scale: -2, temper: 2, orbit: 2, texture: -2, groove: -1 } },
        { text: 'I spiral privately at 2 a.m., then send a painfully honest text a week later', weights: { scale: -2, temper: -2, texture: 1, groove: 1, orbit: -1, wit: 1 } },
      ],
    },
    {
      part: 'Part III · After Hours',
      text: 'Your real sense of humor around people who know you well:',
      options: [
        { text: 'Dry, detached, quietly observant until a line catches everyone off guard', weights: { wit: 2, scale: -2, orbit: 2, groove: -1, texture: 1 } },
        { text: 'Completely unfiltered, unhinged, zero shame, commits 100% to the bit', weights: { wit: 2, temper: 2, groove: 2, texture: 2, scale: 1 } },
        { text: 'Flirty, quick on the draw, wrapped in a polite smile', weights: { wit: 2, orbit: -2, scale: 1, groove: 1, temper: -1, texture: -1 } },
        { text: 'Honestly? I’m usually the earnest, slightly romantic one at the table', weights: { wit: -2, temper: -2, texture: -2, scale: -1, groove: -2, orbit: 1 } },
      ],
    },
    {
      part: 'Part III · After Hours',
      text: 'Where do people usually find you at a crowded house party?',
      options: [
        { text: 'Out on the balcony having one unexpectedly intense conversation', weights: { scale: -2, temper: -1, orbit: 2, groove: -2, texture: -1, wit: -1 } },
        { text: 'Near the speaker making sure the tempo never drops for a second', weights: { scale: 2, groove: 2, orbit: -2, temper: 1, texture: 1 } },
        { text: 'Leaning by the wall taking mental notes and trading dry commentary', weights: { wit: 2, scale: -1, orbit: 2, texture: 1, temper: -1, groove: -1 } },
        { text: 'Arriving slightly late in an over-dressed outfit, lingering by the wine', weights: { scale: 1, temper: -2, wit: -1, texture: -2, orbit: -2, groove: -1 } },
      ],
    },
    {
      part: 'Part III · After Hours',
      text: 'How does nostalgia sit with you?',
      options: [
        { text: 'I practically live there — old cinema, eras I never actually experienced', weights: { temper: -2, texture: -2, wit: -2, groove: -2, scale: 1, orbit: -1 } },
        { text: 'Useful fuel — I remember dates and details, then turn them into stories', weights: { temper: -1, groove: -2, wit: 2, orbit: -2, texture: -2 } },
        { text: 'Boring — give me friction, distortion, and whatever comes next', weights: { texture: 2, orbit: 2, temper: 2, groove: 2, scale: 1 } },
        { text: 'Quietly bittersweet — old places, childhood rooms, things that don’t return', weights: { texture: -2, scale: -2, temper: -2, orbit: 2, wit: -1, groove: -1 } },
      ],
    },
    {
      part: 'Part III · After Hours',
      text: 'When you care deeply about something you’re making, you tend to be:',
      options: [
        { text: 'All-in and theatrical — if it isn’t bold enough to embarrass someone, go bigger', weights: { scale: 2, wit: -2, temper: 2, orbit: -1, texture: 1 } },
        { text: 'Protective and private — nobody sees a draft until it feels finished', weights: { scale: -2, orbit: 2, temper: -2, texture: -2, groove: -1, wit: -1 } },
        { text: 'Impulsive and chaotic — chase the loudest, strangest instinct immediately', weights: { texture: 2, orbit: 1, temper: 2, wit: 2, groove: 2 } },
        { text: 'Brutally honest with yourself — strip away anything that feels fake', weights: { texture: -2, groove: -2, temper: 2, orbit: 2, scale: -2, wit: 1 } },
      ],
    },
    {
      part: 'Part III · After Hours',
      text: 'Pick the sentence closest to how you actually move through things:',
      options: [
        { text: 'Feel it all at full volume, even when it looks messy.', weights: { temper: 2, texture: -2, orbit: -2, scale: 1, wit: 1 } },
        { text: 'Build a language strange enough that nobody can imitate it.', weights: { orbit: 2, texture: 2, scale: 2, wit: -2, temper: -1 } },
        { text: 'Stay quiet until you have something true to say, then say it softly.', weights: { scale: -2, texture: 2, temper: -1, groove: 2, orbit: -1 } },
        { text: 'Keep it sharp, keep it moving, and leave a line they quote later.', weights: { scale: 2, wit: 2, groove: 2, temper: 1, orbit: -2 } },
      ],
    },
  ];

  // =========================================================================
  // 16 Curated Artists — Real portraits, distinct 6D vectors, editorial voice
  // =========================================================================
  const ARTISTS = [
    {
      id: 'taylor-swift',
      no: '01',
      name: 'Taylor Swift',
      archetype: 'Diaristic Pop Architect',
      accent: '#8a4f3d',
      accentSoft: 'rgba(138, 79, 61, 0.11)',
      photo: '/assets/images/mubti/taylor-swift.jpg',
      desc: 'You notice the exact detail everyone else forgets — a scarf, a timestamp, a slight shift in tone — and you know how to turn private history into an airtight chorus. Sharp, self-aware, and deeply invested in craft.',
      quote: 'I had the time of my life fighting dragons with you.',
      quoteSong: 'Long Live',
      tracks: ['All Too Well (10 Minute Version)', 'Cruel Summer', 'august'],
      vec: { scale: 0.15, texture: -0.65, temper: 0.15, orbit: -0.95, wit: 0.80, groove: -0.85 },
    },
    {
      id: 'bjork',
      no: '02',
      name: 'Björk',
      archetype: 'Elemental Avant-Gardist',
      accent: '#3d5a6c',
      accentSoft: 'rgba(61, 90, 108, 0.11)',
      photo: '/assets/images/mubti/bjork.jpg',
      desc: 'You lose interest the second something feels predictable. Emotion for you isn’t small or tidy — it’s geological, strange, and huge, best expressed through unfamiliar textures that refuse to play nice with pop formulas.',
      quote: 'I’m a fountain of blood in the shape of a girl.',
      quoteSong: 'Bachelorette',
      tracks: ['Pagan Poetry', 'Jóga', 'Hyperballad'],
      vec: { scale: 0.85, texture: 0.95, temper: -0.15, orbit: 0.95, wit: -0.85, groove: -0.35 },
    },
    {
      id: 'chappell-roan',
      no: '03',
      name: 'Chappell Roan',
      archetype: 'Midwest Camp Maximalist',
      accent: '#a9373a',
      accentSoft: 'rgba(169, 55, 58, 0.11)',
      photo: '/assets/images/mubti/chappell-roan.jpg',
      desc: 'You treat pop music like high theater: towering choruses, zero irony when it comes to heartbreak, and full commitment to the costume. Loud, dramatic, and disarmingly tender underneath the glitter.',
      quote: 'You’d have to stop the world just to stop the feeling.',
      quoteSong: 'Good Luck, Babe!',
      tracks: ['Good Luck, Babe!', 'Pink Pony Club', 'Casual'],
      vec: { scale: 0.95, texture: 0.15, temper: 0.85, orbit: -0.50, wit: -0.55, groove: 0.30 },
    },
    {
      id: 'lana-del-rey',
      no: '04',
      name: 'Lana Del Rey',
      archetype: 'Twilight Melodrama Archivist',
      accent: '#596370',
      accentSoft: 'rgba(89, 99, 112, 0.12)',
      photo: '/assets/images/mubti/lana-del-rey.jpg',
      desc: 'You gravitate toward mood before tempo — faded 35mm grain, slow orchestral swells, and longing for places that probably only existed in movies. Romantic, unhurried, and allergic to anything rushed.',
      quote: 'You write, I tour, we make it work. You’re beautiful and I’m insane. We’re American-made.',
      quoteSong: 'Venice Bitch',
      tracks: ['Venice Bitch', 'Norman fucking Rockwell', 'Video Games'],
      vec: { scale: 0.65, texture: -0.70, temper: -0.95, orbit: -0.25, wit: -0.85, groove: -0.85 },
    },
    {
      id: 'billie-eilish',
      no: '05',
      name: 'Billie Eilish',
      archetype: 'Sub-Bass Whisper Minimalist',
      accent: '#305478',
      accentSoft: 'rgba(48, 84, 120, 0.11)',
      photo: '/assets/images/mubti/billie-eilish.jpg',
      desc: 'You don’t need to shout to dominate a room. You’re drawn to cavernous low end, close-mic’d restraint, and dark deadpan humor — the kind of listener who notices negative space as much as the hook.',
      quote: 'If I knew it all then, would I do it again?',
      quoteSong: 'everything i wanted',
      tracks: ['CHIHIRO', 'Happier Than Ever', 'when the party’s over'],
      vec: { scale: -0.85, texture: 0.85, temper: 0.25, orbit: -0.25, wit: 0.35, groove: 0.65 },
    },
    {
      id: 'sufjan-stevens',
      no: '06',
      name: 'Sufjan Stevens',
      archetype: 'Chamber-Folk Confessionalist',
      accent: '#4d6658',
      accentSoft: 'rgba(77, 102, 88, 0.11)',
      photo: '/assets/images/mubti/sufjan-stevens.jpg',
      desc: 'You listen closely and feel things quietly. Fragile acoustics, intricate arrangements, and the ache of memory pull you in deeper than any stadium drop ever could — earnest, watchful, and fiercely private.',
      quote: 'Amethyst and flowers on the table, is it real or a fable?',
      quoteSong: 'Death with Dignity',
      tracks: ['Death with Dignity', 'Mystery of Love', 'Casimir Pulaski Day'],
      vec: { scale: -0.85, texture: -0.80, temper: -0.85, orbit: 0.95, wit: -0.85, groove: -0.80 },
    },
    {
      id: 'thom-yorke',
      no: '07',
      name: 'Thom Yorke',
      archetype: 'Restless Electronic Auteur',
      accent: '#2f5885',
      accentSoft: 'rgba(47, 88, 133, 0.11)',
      photo: '/assets/images/mubti/thom-yorke.jpg',
      desc: 'Cerebral, slightly wired, and drawn to the beauty inside static and tension. You prefer music that feels awake at 3 a.m. — fractured beats, haunted falsetto, and zero interest in easy reassurance.',
      quote: 'I’m not here, this isn’t happening.',
      quoteSong: 'How to Disappear Completely',
      tracks: ['Weird Fishes / Arpeggi', 'Dawn Chorus', 'Everything In Its Right Place'],
      vec: { scale: -0.75, texture: 0.90, temper: -0.70, orbit: 0.95, wit: -0.10, groove: 0.15 },
    },
    {
      id: 'kim-petras',
      no: '08',
      name: 'Kim Petras',
      archetype: 'Glossy Club-Pop Romantic',
      accent: '#9c4e6b',
      accentSoft: 'rgba(156, 78, 107, 0.11)',
      photo: '/assets/images/mubti/kim-petras.jpg',
      desc: 'You believe a pounding four-on-the-floor beat and complete emotional sincerity belong in the exact same song. Hook-devoted, polished, and tender beneath the chrome — crying on the dancefloor is still dancing.',
      quote: 'There was a building there, and it was brutalist — and it was beautiful, it was my favorite.',
      quoteSong: 'Brutalist',
      tracks: ['Brutalist', 'I Like Ur Look', 'Freak It'],
      vec: { scale: 0.75, texture: 0.65, temper: -0.50, orbit: -0.75, wit: 0.10, groove: 0.85 },
    },
    {
      id: 'lorde',
      no: '09',
      name: 'Lorde',
      archetype: 'Sharp-Eyed Party Observer',
      accent: '#4a5a68',
      accentSoft: 'rgba(74, 90, 104, 0.11)',
      photo: '/assets/images/mubti/lorde.jpg',
      desc: 'You’re standing half a step outside the room, catching every detail with dry precision. Minimal synths, clean phrasing, and lines that sound effortless until they hit you two hours later on the ride home.',
      quote: 'I’m waiting for it, that green light, I want it.',
      quoteSong: 'Green Light',
      tracks: ['Ribs', 'Supercut', 'Liability'],
      vec: { scale: -0.40, texture: 0.40, temper: -0.20, orbit: 0.75, wit: 0.90, groove: -0.55 },
    },
    {
      id: 'mitski',
      no: '10',
      name: 'Mitski',
      archetype: 'Razor-Edged Indie Realist',
      accent: '#7a4536',
      accentSoft: 'rgba(122, 69, 54, 0.11)',
      photo: '/assets/images/mubti/mitski.jpg',
      desc: 'Your longing has teeth. You want two-and-a-half minutes of jagged guitar, zero wasted syllables, and the exact feeling of wanting too much while refusing to beg for it.',
      quote: 'Nothing in the world belongs to me, but my love, mine, all mine.',
      quoteSong: 'My Love Mine All Mine',
      tracks: ['Your Best American Girl', 'First Love / Late Spring', 'Nobody'],
      vec: { scale: -0.75, texture: -0.75, temper: 0.85, orbit: 0.85, wit: 0.15, groove: -0.50 },
    },
    {
      id: 'laufey',
      no: '11',
      name: 'Laufey',
      archetype: 'Sepia Jazz-Pop Romantic',
      accent: '#8d6245',
      accentSoft: 'rgba(141, 98, 69, 0.11)',
      photo: '/assets/images/mubti/laufey.jpg',
      desc: 'Warm strings, bossa chords, and an unembarrassed soft spot for old-world romance. You like your heartbreak well-dressed, unhurried, and scored like an autumn evening in a wood-paneled room.',
      quote: 'Confess I loved you from the start.',
      quoteSong: 'From The Start',
      tracks: ['From The Start', 'Promise', 'Bewitched'],
      vec: { scale: -0.55, texture: -0.90, temper: -0.80, orbit: -0.75, wit: -0.45, groove: -0.65 },
    },
    {
      id: 'cupcakke',
      no: '12',
      name: 'CupcakKe',
      archetype: 'Unfiltered Chaos Virtuoso',
      accent: '#7d4491',
      accentSoft: 'rgba(125, 68, 145, 0.11)',
      photo: '/assets/images/mubti/cupcakke.jpg',
      desc: 'Zero filter, absurd comedic timing, and real breath-control technicality hidden inside the most unhinged punchlines on the internet. You hate pretension and you always commit to the bit.',
      quote: 'My cakes got fatter by using cum as the batter.',
      quoteSong: 'Duck Duck Goose',
      tracks: ['Duck Duck Goose', 'CPR', 'Squidward Nose'],
      vec: { scale: 0.45, texture: 0.40, temper: 0.95, orbit: -0.35, wit: 1.00, groove: 0.95 },
    },
    {
      id: 'sabrina-carpenter',
      no: '13',
      name: 'Sabrina Carpenter',
      archetype: 'Deadpan Pop Punchliner',
      accent: '#a86b3a',
      accentSoft: 'rgba(168, 107, 58, 0.11)',
      photo: '/assets/images/mubti/sabrina-carpenter.jpg',
      desc: 'Breezy, quick-witted, and impeccably timed. You wrap a ruthless joke inside a bright disco-pop hook and leave before anyone finishes realizing they were the punchline.',
      quote: 'I’m working late, ’cause I’m a singer.',
      quoteSong: 'Espresso',
      tracks: ['Espresso', 'Please Please Please', 'Taste'],
      vec: { scale: 0.45, texture: -0.25, temper: 0.20, orbit: -0.95, wit: 0.95, groove: 0.55 },
    },
    {
      id: 'olivia-rodrigo',
      no: '14',
      name: 'Olivia Rodrigo',
      archetype: 'High-Voltage Catharsis Writer',
      accent: '#6d4785',
      accentSoft: 'rgba(109, 71, 133, 0.11)',
      photo: '/assets/images/mubti/olivia-rodrigo.jpg',
      desc: 'You don’t bother pretending you’re above being mad, jealous, or heartbroken — you plug in a distorted guitar and turn the mess into the sharpest bridge on the record. Raw, loud, and brutally self-honest.',
      quote: 'God, it’s brutal out here.',
      quoteSong: 'brutal',
      tracks: ['all-american bitch', 'get him back!', 'vampire'],
      vec: { scale: 0.20, texture: -0.85, temper: 0.95, orbit: -0.70, wit: 0.30, groove: -0.15 },
    },
    {
      id: 'slayyyter',
      no: '15',
      name: 'Slayyyter',
      archetype: 'Industrial Trash-Glam Siren',
      accent: '#b03a52',
      accentSoft: 'rgba(176, 58, 82, 0.11)',
      photo: '/assets/images/mubti/slayyyter.jpg',
      desc: 'Pounding snares, blown-out bass, and neon Hollywood noir played at dangerous volume. You love pop when it’s slightly short-circuiting — campy, abrasive, hyper-stylized, and allergic to playing it safe.',
      quote: 'Turn up the speakers, do not piss me off. Paris to New York, what you standin’ for?',
      quoteSong: 'CRANK',
      tracks: ['CRANK', 'BEAT UP CHANEL$', 'CANNIBALISM!'],
      vec: { scale: 0.55, texture: 0.95, temper: 0.80, orbit: 0.90, wit: 0.25, groove: 0.85 },
    },
    {
      id: 'sza',
      no: '16',
      name: 'SZA',
      archetype: 'Nocturnal Alt-R&B Confessor',
      accent: '#486b54',
      accentSoft: 'rgba(72, 107, 84, 0.11)',
      photo: '/assets/images/mubti/sza.jpg',
      desc: 'Weightless grooves, spiral-honest lyrics, and effortless cool even when you’re second-guessing everything at 2 a.m. You make vulnerability sound lush, candid, and impossibly replayable.',
      quote: 'When no one’s around me, you lost and found me.',
      quoteSong: 'Open Arms',
      tracks: ['Kill Bill', 'Drew Barrymore', 'Snooze'],
      vec: { scale: -0.75, texture: 0.45, temper: -0.70, orbit: -0.60, wit: 0.35, groove: 0.70 },
    },
  ];

  // =========================================================================
  // Exact Statistical Standardization & 6D Unit-Cosine Matching Engine
  // =========================================================================
  const DIM_STATS = {};
  DIMS.forEach(d => {
    const mu = QUESTIONS.reduce((sum, q) => {
      const qm = q.options.reduce((s, o) => s + (o.weights[d] || 0), 0) / q.options.length;
      return sum + qm;
    }, 0);
    const variance = QUESTIONS.reduce((sum, q) => {
      const qm = q.options.reduce((s, o) => s + (o.weights[d] || 0), 0) / q.options.length;
      const qv = q.options.reduce((s, o) => s + Math.pow((o.weights[d] || 0) - qm, 2), 0) / q.options.length;
      return sum + qv;
    }, 0);
    DIM_STATS[d] = { mean: mu, std: Math.sqrt(variance) || 1 };
  });

  const ARTIST_UNITS = ARTISTS.map(a => {
    const raw = DIMS.map(d => a.vec[d]);
    const norm = Math.sqrt(raw.reduce((s, x) => s + x * x, 0)) || 1;
    return { artist: a, unit: raw.map(x => x / norm) };
  });

  function computeResult(answersArr) {
    const raw = {};
    DIMS.forEach(d => { raw[d] = 0; });
    QUESTIONS.forEach((q, i) => {
      const idx = answersArr[i];
      if (idx === null || idx === undefined) return;
      const w = q.options[idx].weights;
      DIMS.forEach(d => { raw[d] += (w[d] || 0); });
    });

    const z = {};
    DIMS.forEach(d => {
      z[d] = (raw[d] - DIM_STATS[d].mean) / DIM_STATS[d].std;
    });

    const zVec = DIMS.map(d => z[d]);
    const zNorm = Math.sqrt(zVec.reduce((s, x) => s + x * x, 0)) || 1e-9;
    const zUnit = zVec.map(x => x / zNorm);

    const ranked = ARTIST_UNITS.map(({ artist, unit }) => {
      const cos = zUnit.reduce((s, x, idx) => s + x * unit[idx], 0); // [-1, 1]
      // Map cosine cleanly to intuitive 52%–98% affinity score
      const pct = Math.round(Math.min(98, Math.max(52, 52 + ((cos + 0.15) / 1.15) * 46)));
      return { artist, cos, pct };
    }).sort((a, b) => b.cos - a.cos);

    // Axis coordinates smoothly compressed via tanh into [-1, 1] for visual spectrum bars
    const axisScores = {};
    DISPLAY_AXES.forEach(ax => {
      axisScores[ax.key] = Math.tanh(z[ax.key] / 1.55);
    });

    return {
      top: ranked[0],
      kin: ranked.slice(1, 3),
      all: ranked,
      axisScores,
    };
  }

  // =========================================================================
  // DOM References & App State
  // =========================================================================
  const welcomeView = document.getElementById('mubti-welcome');
  const quizView = document.getElementById('mubti-quiz');
  const resultView = document.getElementById('mubti-result');

  const contactGrid = document.getElementById('mubti-contact-grid');
  const partLabelEl = document.getElementById('mubti-part-label');
  const counterEl = document.getElementById('mubti-counter');
  const segFills = [
    document.getElementById('mubti-seg-1'),
    document.getElementById('mubti-seg-2'),
    document.getElementById('mubti-seg-3'),
  ];
  const qStepEl = document.getElementById('mubti-q-step');
  const qStemEl = document.getElementById('mubti-q-stem');
  const optionsEl = document.getElementById('mubti-options');
  const prevBtn = document.getElementById('mubti-prev');
  const nextBtn = document.getElementById('mubti-next');

  const shareDialog = document.getElementById('mubti-share-dialog');
  const rosterDialog = document.getElementById('mubti-roster-dialog');
  const methodDialog = document.getElementById('mubti-method-dialog');
  const rosterGridEl = document.getElementById('mubti-roster-grid');
  const sharePreviewImg = document.getElementById('mubti-share-preview-img');
  const shareTabBtns = document.querySelectorAll('[data-share-format]');
  const toastEl = document.getElementById('mubti-toast');

  let state = {
    view: 'welcome',
    index: 0,
    answers: new Array(QUESTIONS.length).fill(null),
    result: null,
    shareFormat: 'card', // 'card' (1080x1350) | 'story' (1080x1920)
    autoAdvanceTimer: null,
  };

  let toastTimer = null;
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => { toastEl.hidden = true; }, 2400);
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // =========================================================================
  // Render Contact Sheet & Roster Modal
  // =========================================================================
  function populateArtistGalleries() {
    contactGrid.innerHTML = ARTISTS.map(a => `
      <button type="button" class="mubti-tile" data-open-roster title="${escapeHtml(a.name)}">
        <img src="${escapeHtml(assetUrl(a.photo))}" alt="${escapeHtml(a.name)}" loading="lazy">
        <span class="mubti-tile__label">${escapeHtml(a.name)}</span>
      </button>
    `).join('');

    rosterGridEl.innerHTML = ARTISTS.map(a => `
      <article class="mubti-roster-card">
        <img src="${escapeHtml(assetUrl(a.photo))}" alt="${escapeHtml(a.name)}" loading="lazy">
        <div class="mubti-roster-card__body">
          <div class="mubti-roster-card__name">${escapeHtml(a.name)}</div>
          <div class="mubti-roster-card__arch">${escapeHtml(a.archetype)}</div>
        </div>
      </article>
    `).join('');
  }

  // =========================================================================
  // View Switching & Quiz Flow
  // =========================================================================
  function setView(viewName) {
    clearTimeout(state.autoAdvanceTimer);
    state.view = viewName;
    welcomeView.hidden = viewName !== 'welcome';
    quizView.hidden = viewName !== 'quiz';
    resultView.hidden = viewName !== 'result';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function startQuiz() {
    state.index = 0;
    state.answers = new Array(QUESTIONS.length).fill(null);
    state.result = null;
    setView('quiz');
    renderQuestion();
  }

  function renderQuestion() {
    const i = state.index;
    const q = QUESTIONS[i];
    const picked = state.answers[i];
    const keys = ['A', 'B', 'C', 'D'];

    partLabelEl.textContent = q.part;
    counterEl.innerHTML = `<strong>${String(i + 1).padStart(2, '0')}</strong> / ${QUESTIONS.length}`;

    // 3 segmented bars: Q1–7, Q8–14, Q15–20
    const p1 = Math.min(7, i + 1) / 7 * 100;
    const p2 = Math.max(0, Math.min(7, i + 1 - 7)) / 7 * 100;
    const p3 = Math.max(0, Math.min(6, i + 1 - 14)) / 6 * 100;
    segFills[0].style.width = `${p1}%`;
    segFills[1].style.width = `${p2}%`;
    segFills[2].style.width = `${p3}%`;

    qStepEl.textContent = `Question ${String(i + 1).padStart(2, '0')}`;
    qStemEl.textContent = q.text;

    optionsEl.innerHTML = q.options.map((opt, idx) => `
      <button type="button" class="mubti-opt ${picked === idx ? 'is-selected' : ''}" data-opt-idx="${idx}">
        <span class="mubti-opt__key">${keys[idx]}</span>
        <span class="mubti-opt__text">${escapeHtml(opt.text)}</span>
      </button>
    `).join('');

    optionsEl.querySelectorAll('.mubti-opt').forEach(btn => {
      btn.addEventListener('click', () => chooseOption(Number(btn.dataset.optIdx)));
    });

    prevBtn.disabled = i === 0;
    const isLast = i === QUESTIONS.length - 1;
    const allAnswered = state.answers.every(a => a !== null);
    nextBtn.textContent = isLast ? 'Reveal Result →' : 'Next →';
    nextBtn.disabled = isLast ? !allAnswered : picked === null;
  }

  function chooseOption(optIdx) {
    clearTimeout(state.autoAdvanceTimer);
    const wasUnanswered = state.answers[state.index] === null;
    state.answers[state.index] = optIdx;
    renderQuestion();

    // Smooth auto-advance on first selection for Q1–Q19 (never surprise-submit Q20)
    if (wasUnanswered && state.index < QUESTIONS.length - 1) {
      state.autoAdvanceTimer = setTimeout(() => {
        if (state.view === 'quiz' && state.index < QUESTIONS.length - 1) {
          state.index += 1;
          renderQuestion();
        }
      }, 240);
    }
  }

  function goPrev() {
    clearTimeout(state.autoAdvanceTimer);
    if (state.index > 0) {
      state.index -= 1;
      renderQuestion();
    }
  }

  function goNext() {
    clearTimeout(state.autoAdvanceTimer);
    if (state.index < QUESTIONS.length - 1) {
      if (state.answers[state.index] !== null) {
        state.index += 1;
        renderQuestion();
      }
    } else if (state.answers.every(a => a !== null)) {
      revealResult();
    }
  }

  // =========================================================================
  // Result View Rendering
  // =========================================================================
  function revealResult() {
    state.result = computeResult(state.answers);
    renderResultCard(state.result);
    setView('result');
  }

  function renderResultCard(res) {
    const { artist, pct } = res.top;
    const card = document.getElementById('mubti-result-card');
    card.style.setProperty('--artist-accent', artist.accent);
    card.style.setProperty('--artist-accent-soft', artist.accentSoft);

    document.getElementById('res-photo').src = assetUrl(artist.photo);
    document.getElementById('res-photo').alt = artist.name;
    document.getElementById('res-no').textContent = `ARCHIVE NO. ${artist.no} / 16`;
    document.getElementById('res-match').textContent = `${pct}% MATCH`;
    document.getElementById('res-archetype').textContent = artist.archetype;
    document.getElementById('res-name').textContent = artist.name;
    document.getElementById('res-desc').textContent = artist.desc;
    document.getElementById('res-quote').innerHTML = `“${escapeHtml(artist.quote)}”<span class="mubti-quote__song">— ${escapeHtml(artist.quoteSong)}</span>`;

    document.getElementById('res-tracks').innerHTML = artist.tracks
      .map(t => `<span class="mubti-track-chip">${escapeHtml(t)}</span>`)
      .join('');

    // 4-Axis Spectrum Bars
    document.getElementById('res-axes').innerHTML = DISPLAY_AXES.map(ax => {
      const val = res.axisScores[ax.key]; // [-1, 1]
      const dotPos = 50 + val * 44; // 6%..94%
      const pctLean = Math.round(50 + Math.abs(val) * 48);
      const isRight = val >= 0;
      const barLeft = isRight ? 50 : dotPos;
      const barWidth = Math.abs(dotPos - 50);
      return `
        <div class="mubti-axis">
          <div class="mubti-axis__labels">
            <span class="mubti-axis__pole ${!isRight ? 'is-dominant' : ''}">${ax.left}</span>
            <span class="mubti-axis__pct">${pctLean}% ${isRight ? ax.right : ax.left}</span>
            <span class="mubti-axis__pole ${isRight ? 'is-dominant' : ''}">${ax.right}</span>
          </div>
          <div class="mubti-axis__track">
            <div class="mubti-axis__center"></div>
            <div class="mubti-axis__bar" style="left:${barLeft.toFixed(1)}%;width:${barWidth.toFixed(1)}%"></div>
            <div class="mubti-axis__dot" style="left:${dotPos.toFixed(1)}%"></div>
          </div>
        </div>
      `;
    }).join('');

    // Runner-up Sonic Kin
    document.getElementById('res-kin').innerHTML = res.kin.map((item, idx) => `
      <button type="button" class="mubti-kin-item" data-open-roster>
        <img src="${escapeHtml(assetUrl(item.artist.photo))}" alt="${escapeHtml(item.artist.name)}">
        <div class="mubti-kin-item__info">
          <div class="mubti-kin-item__name">#${idx + 2} ${escapeHtml(item.artist.name)}</div>
          <div class="mubti-kin-item__arch">${escapeHtml(item.artist.archetype)}</div>
        </div>
        <span class="mubti-kin-item__pct">${item.pct}%</span>
      </button>
    `).join('');
  }

  // =========================================================================
  // Pure High-Res Canvas Poster Renderer (Zero CORS, 1080×1350 & 1080×1920)
  // =========================================================================
  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('Image load failed: ' + src));
      img.src = src;
    });
  }

  function wrapLines(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let cur = '';
    for (const w of words) {
      const test = cur ? `${cur} ${w}` : w;
      if (ctx.measureText(test).width > maxWidth && cur) {
        lines.push(cur);
        cur = w;
      } else {
        cur = test;
      }
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawMubtiLogoCanvas(ctx, x, y, size) {
    const s = size / 48;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    drawRoundedRect(ctx, 2, 2, 44, 44, 11);
    ctx.fillStyle = '#1b1e1c';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(24, 24, 15.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246, 243, 236, 0.22)';
    ctx.lineWidth = 1.2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(24, 24, 11.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(246, 243, 236, 0.34)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(14, 31);
    ctx.lineTo(14, 17);
    ctx.lineTo(24, 25.5);
    ctx.lineTo(34, 17);
    ctx.lineTo(34, 31);
    ctx.strokeStyle = '#faf8f3';
    ctx.lineWidth = 2.9;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(24, 14.2, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = '#b84239';
    ctx.fill();
    ctx.restore();
  }

  async function renderPosterCanvas(res, format = 'card', scale = 2) {
    if (document.fonts?.ready) await document.fonts.ready;
    const isStory = format === 'story';
    const W = 1080;
    const H = isStory ? 1920 : 1350;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * scale);
    canvas.height = Math.round(H * scale);
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    const { artist, pct } = res.top;
    const accent = artist.accent || '#b43e37';
    const pad = 76;

    // Archival warm paper background
    ctx.fillStyle = '#f6f4ee';
    ctx.fillRect(0, 0, W, H);

    // Inner museum sheet card
    const sheetM = 40;
    drawRoundedRect(ctx, sheetM, sheetM, W - sheetM * 2, H - sheetM * 2, 24);
    ctx.fillStyle = '#fffefa';
    ctx.fill();
    ctx.strokeStyle = '#dcd9cf';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Accent top stripe clipped cleanly
    ctx.save();
    drawRoundedRect(ctx, sheetM, sheetM, W - sheetM * 2, H - sheetM * 2, 24);
    ctx.clip();
    ctx.fillStyle = accent;
    ctx.fillRect(sheetM, sheetM, W - sheetM * 2, 10);
    ctx.restore();

    // Header: MuBTI Logo + Wordmark + Archive No.
    const headY = sheetM + 48;
    drawMubtiLogoCanvas(ctx, pad, headY, 44);
    ctx.fillStyle = '#1a1d1b';
    ctx.font = '600 28px Newsreader, Georgia, serif';
    ctx.fillText('MuBTI', pad + 58, headY + 30);
    ctx.fillStyle = '#768078';
    ctx.font = '600 16px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('MUSIC BEHAVIOR TYPE INDICATOR', pad + 158, headY + 28);

    ctx.textAlign = 'right';
    ctx.fillStyle = '#768078';
    ctx.fillText(`NO. ${artist.no} / 16`, W - pad, headY + 28);
    ctx.textAlign = 'left';

    // Hairline
    ctx.strokeStyle = '#e5e2d9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, headY + 64);
    ctx.lineTo(W - pad, headY + 64);
    ctx.stroke();

    // Load artist + kin images in parallel
    const [mainImg, ...kinImgs] = await Promise.all([
      loadImage(assetUrl(artist.photo)),
      ...res.kin.map(k => loadImage(assetUrl(k.artist.photo))),
    ]);

    let y = headY + 98;

    if (isStory) {
      // ===== 9:16 VERTICAL STORY LAYOUT (IG Story / WeChat vertical poster) =====
      const imgSize = 560;
      const imgX = (W - imgSize) / 2;
      ctx.save();
      drawRoundedRect(ctx, imgX, y, imgSize, imgSize, 18);
      ctx.clip();
      ctx.drawImage(mainImg, imgX, y, imgSize, imgSize);
      ctx.restore();
      drawRoundedRect(ctx, imgX, y, imgSize, imgSize, 18);
      ctx.strokeStyle = '#dcd9cf';
      ctx.lineWidth = 2;
      ctx.stroke();
      y += imgSize + 46;

      // Match Pill + Archetype centered
      const pillText = `${pct}% MATCH  ·  ${artist.archetype.toUpperCase()}`;
      ctx.font = '700 18px "JetBrains Mono", ui-monospace, monospace';
      const pillW = ctx.measureText(pillText).width + 40;
      drawRoundedRect(ctx, (W - pillW) / 2, y, pillW, 42, 21);
      ctx.fillStyle = artist.accentSoft;
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.textAlign = 'center';
      ctx.fillText(pillText, W / 2, y + 27);
      y += 96;

      // Artist Name
      ctx.fillStyle = '#1a1d1b';
      ctx.font = '500 72px Newsreader, Georgia, serif';
      ctx.fillText(artist.name, W / 2, y);
      y += 44;

      // Bio wrapped
      ctx.fillStyle = '#434c46';
      ctx.font = '400 25px "DM Sans", -apple-system, sans-serif';
      const bioLines = wrapLines(ctx, artist.desc, W - pad * 2 - 40);
      bioLines.forEach(line => {
        ctx.fillText(line, W / 2, y);
        y += 37;
      });
      y += 22;

      // Quote
      ctx.fillStyle = '#1a1d1b';
      ctx.font = 'italic 400 27px Newsreader, Georgia, serif';
      const qLines = wrapLines(ctx, `“${artist.quote}”`, W - pad * 2 - 60);
      qLines.forEach(line => {
        ctx.fillText(line, W / 2, y);
        y += 38;
      });
      ctx.fillStyle = '#768078';
      ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`— ${artist.quoteSong.toUpperCase()}`, W / 2, y + 4);
      ctx.textAlign = 'left';
      y += 54;

      // 4-Axis Profile Box
      const boxH = 266;
      drawRoundedRect(ctx, pad, y, W - pad * 2, boxH, 16);
      ctx.fillStyle = '#faf8f2';
      ctx.fill();
      ctx.strokeStyle = '#e5e2d9';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#768078';
      ctx.font = '700 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('LISTENING PROFILE', pad + 28, y + 36);

      let ay = y + 72;
      const trackX = pad + 28;
      const trackW = W - pad * 2 - 56;
      DISPLAY_AXES.forEach(ax => {
        const val = res.axisScores[ax.key];
        const dotX = trackX + (0.5 + val * 0.44) * trackW;
        const pctLean = Math.round(50 + Math.abs(val) * 48);
        const isR = val >= 0;

        ctx.font = (!isR ? '700' : '500') + ' 17px "DM Sans", sans-serif';
        ctx.fillStyle = !isR ? '#1a1d1b' : '#768078';
        ctx.fillText(ax.left, trackX, ay);

        ctx.textAlign = 'center';
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.fillStyle = '#768078';
        ctx.fillText(`${pctLean}% ${isR ? ax.right : ax.left}`, trackX + trackW / 2, ay);

        ctx.textAlign = 'right';
        ctx.font = (isR ? '700' : '500') + ' 17px "DM Sans", sans-serif';
        ctx.fillStyle = isR ? '#1a1d1b' : '#768078';
        ctx.fillText(ax.right, trackX + trackW, ay);
        ctx.textAlign = 'left';

        const barY = ay + 12;
        drawRoundedRect(ctx, trackX, barY, trackW, 8, 4);
        ctx.fillStyle = '#e4e1d7';
        ctx.fill();

        const leftX = isR ? trackX + trackW / 2 : dotX;
        const fillW = Math.abs(dotX - (trackX + trackW / 2));
        drawRoundedRect(ctx, leftX, barY, fillW, 8, 4);
        ctx.fillStyle = accent;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(dotX, barY + 4, 8, 0, Math.PI * 2);
        ctx.fillStyle = '#fffefa';
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3.5;
        ctx.stroke();

        ay += 48;
      });
      y += boxH + 34;

      // Runner-up Sonic Kin row
      ctx.fillStyle = '#768078';
      ctx.font = '700 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('ALSO ON YOUR WAVELENGTH', pad, y);
      y += 18;
      const kinW = (W - pad * 2 - 20) / 2;
      res.kin.forEach((k, idx) => {
        const kx = pad + idx * (kinW + 20);
        drawRoundedRect(ctx, kx, y, kinW, 88, 12);
        ctx.fillStyle = '#faf8f2';
        ctx.fill();
        ctx.strokeStyle = '#e5e2d9';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(kx + 46, y + 44, 28, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(kinImgs[idx], kx + 18, y + 16, 56, 56);
        ctx.restore();

        ctx.fillStyle = '#1a1d1b';
        ctx.font = '600 22px Newsreader, Georgia, serif';
        ctx.fillText(k.artist.name, kx + 90, y + 40);
        ctx.fillStyle = '#768078';
        ctx.font = '600 15px "JetBrains Mono", monospace';
        ctx.fillText(`${k.pct}% match`, kx + 90, y + 66);
      });
    } else {
      // ===== 4:5 EDITORIAL CARD LAYOUT (2160×2700 Retina — IG Feed / WeChat / PDF) =====
      const imgSize = 370;
      ctx.save();
      drawRoundedRect(ctx, pad, y, imgSize, imgSize, 14);
      ctx.clip();
      ctx.drawImage(mainImg, pad, y, imgSize, imgSize);
      ctx.restore();
      drawRoundedRect(ctx, pad, y, imgSize, imgSize, 14);
      ctx.strokeStyle = '#dcd9cf';
      ctx.lineWidth = 2;
      ctx.stroke();

      const colX = pad + imgSize + 44;
      const colW = W - pad - colX;
      let cy = y + 6;

      // Match pill
      const pillText = `${pct}% MATCH`;
      ctx.font = '700 17px "JetBrains Mono", ui-monospace, monospace';
      const pillW = ctx.measureText(pillText).width + 32;
      drawRoundedRect(ctx, colX, cy, pillW, 36, 18);
      ctx.fillStyle = artist.accentSoft;
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.fillText(pillText, colX + 16, cy + 24);
      cy += 58;

      // Archetype
      ctx.fillStyle = '#768078';
      ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(artist.archetype.toUpperCase(), colX, cy);
      cy += 64;

      // Artist Name (auto-size for long names)
      ctx.fillStyle = '#1a1d1b';
      const nameFontSize = artist.name.length > 14 ? 50 : 60;
      ctx.font = `500 ${nameFontSize}px Newsreader, Georgia, serif`;
      ctx.fillText(artist.name, colX, cy);
      cy += 38;

      // Bio
      ctx.fillStyle = '#434c46';
      ctx.font = '400 21px "DM Sans", -apple-system, sans-serif';
      const bioLines = wrapLines(ctx, artist.desc, colW);
      bioLines.forEach(line => {
        ctx.fillText(line, colX, cy);
        cy += 31;
      });

      y = Math.max(y + imgSize, cy) + 34;

      // Quote block
      ctx.fillStyle = accent;
      ctx.fillRect(pad, y, 4, 72);
      ctx.fillStyle = '#1a1d1b';
      ctx.font = 'italic 400 26px Newsreader, Georgia, serif';
      const qLines = wrapLines(ctx, `“${artist.quote}”`, W - pad * 2 - 28);
      let qy = y + 26;
      qLines.slice(0, 2).forEach(line => {
        ctx.fillText(line, pad + 24, qy);
        qy += 34;
      });
      ctx.fillStyle = '#768078';
      ctx.font = '600 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText(`— ${artist.quoteSong.toUpperCase()}`, pad + 24, qy + 6);
      y = qy + 38;

      // Essential tracks row
      ctx.fillStyle = '#768078';
      ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('START HERE', pad, y);
      y += 14;
      let tx = pad;
      ctx.font = '500 18px "DM Sans", sans-serif';
      artist.tracks.forEach(tr => {
        const label = `♪  ${tr}`;
        const tw = ctx.measureText(label).width + 30;
        if (tx + tw > W - pad) return;
        drawRoundedRect(ctx, tx, y, tw, 38, 19);
        ctx.fillStyle = '#f6f4ee';
        ctx.fill();
        ctx.strokeStyle = '#dcd9cf';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#1a1d1b';
        ctx.fillText(label, tx + 15, y + 25);
        tx += tw + 12;
      });
      y += 66;

      // Lower Split: Listening Profile + Sonic Kin
      const lowerH = 290;
      const leftBoxW = 540;
      const rightBoxW = W - pad * 2 - leftBoxW - 22;

      drawRoundedRect(ctx, pad, y, leftBoxW, lowerH, 16);
      ctx.fillStyle = '#faf8f2';
      ctx.fill();
      ctx.strokeStyle = '#e5e2d9';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#768078';
      ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('LISTENING PROFILE', pad + 26, y + 34);

      let ay = y + 72;
      const trackX = pad + 26;
      const trackW = leftBoxW - 52;
      DISPLAY_AXES.forEach(ax => {
        const val = res.axisScores[ax.key];
        const dotX = trackX + (0.5 + val * 0.44) * trackW;
        const pctLean = Math.round(50 + Math.abs(val) * 48);
        const isR = val >= 0;

        ctx.font = (!isR ? '700' : '500') + ' 16px "DM Sans", sans-serif';
        ctx.fillStyle = !isR ? '#1a1d1b' : '#768078';
        ctx.fillText(ax.left, trackX, ay);

        ctx.textAlign = 'center';
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.fillStyle = '#768078';
        ctx.fillText(`${pctLean}%`, trackX + trackW / 2, ay);

        ctx.textAlign = 'right';
        ctx.font = (isR ? '700' : '500') + ' 16px "DM Sans", sans-serif';
        ctx.fillStyle = isR ? '#1a1d1b' : '#768078';
        ctx.fillText(ax.right, trackX + trackW, ay);
        ctx.textAlign = 'left';

        const barY = ay + 11;
        drawRoundedRect(ctx, trackX, barY, trackW, 7, 3.5);
        ctx.fillStyle = '#e4e1d7';
        ctx.fill();

        const leftX = isR ? trackX + trackW / 2 : dotX;
        const fillW = Math.abs(dotX - (trackX + trackW / 2));
        drawRoundedRect(ctx, leftX, barY, fillW, 7, 3.5);
        ctx.fillStyle = accent;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(dotX, barY + 3.5, 7, 0, Math.PI * 2);
        ctx.fillStyle = '#fffefa';
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 3;
        ctx.stroke();

        ay += 54;
      });

      // Right Box: Sonic Kin
      const rx = pad + leftBoxW + 22;
      drawRoundedRect(ctx, rx, y, rightBoxW, lowerH, 16);
      ctx.fillStyle = '#faf8f2';
      ctx.fill();
      ctx.strokeStyle = '#e5e2d9';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#768078';
      ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('ALSO ON YOUR WAVELENGTH', rx + 24, y + 34);

      res.kin.forEach((k, idx) => {
        const ky = y + 60 + idx * 106;
        drawRoundedRect(ctx, rx + 20, ky, rightBoxW - 40, 90, 12);
        ctx.fillStyle = '#fffefa';
        ctx.fill();
        ctx.strokeStyle = '#e5e2d9';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(rx + 62, ky + 45, 28, 0, Math.PI * 2);
        ctx.clip();
        ctx.drawImage(kinImgs[idx], rx + 34, ky + 17, 56, 56);
        ctx.restore();

        ctx.fillStyle = '#1a1d1b';
        ctx.font = '600 22px Newsreader, Georgia, serif';
        ctx.fillText(k.artist.name, rx + 104, ky + 41);
        ctx.fillStyle = '#768078';
        ctx.font = '600 14px "JetBrains Mono", monospace';
        ctx.fillText(`#${idx + 2}  ·  ${k.pct}% match`, rx + 104, ky + 67);
      });
    }

    // Footer bar inside sheet
    const footY = H - sheetM - 34;
    ctx.strokeStyle = '#e5e2d9';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(pad, footY - 30);
    ctx.lineTo(W - pad, footY - 30);
    ctx.stroke();

    ctx.fillStyle = '#768078';
    ctx.font = '600 15px "JetBrains Mono", ui-monospace, monospace';
    ctx.fillText('vegebirrd.github.io/MuBTI_test.html', pad, footY);
    ctx.textAlign = 'right';
    ctx.fillText('EDITION II · 20 QUESTIONS · 16 ARTISTS', W - pad, footY);
    ctx.textAlign = 'left';

    return canvas;
  }

  function downloadDataUrl(dataUrl, filename) {
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
  }

  async function savePosterImage(format) {
    if (!state.result) return;
    try {
      const canvas = await renderPosterCanvas(state.result, format, 2);
      const slug = state.result.top.artist.id;
      const suffix = format === 'story' ? 'story-9x16' : 'card-4x5';
      downloadDataUrl(canvas.toDataURL('image/png'), `MuBTI-${slug}-${suffix}.png`);
      showToast(format === 'story' ? 'Saved 9:16 high-res poster (IG Story / WeChat)' : 'Saved 4:5 high-res card (PNG)');
    } catch (err) {
      showToast('Export failed: ' + err.message);
    }
  }

  // Lazy-load jsPDF for crisp single-page A4 PDF report export
  let jsPdfPromise = null;
  function loadJsPdf() {
    if (window.jspdf?.jsPDF) return Promise.resolve(window.jspdf.jsPDF);
    if (jsPdfPromise) return jsPdfPromise;
    jsPdfPromise = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js';
      s.onload = () => window.jspdf?.jsPDF ? resolve(window.jspdf.jsPDF) : reject(new Error('jsPDF unavailable'));
      s.onerror = () => reject(new Error('Failed to load PDF library'));
      document.head.appendChild(s);
    });
    return jsPdfPromise;
  }

  async function exportPdfReport() {
    if (!state.result) return;
    showToast('Generating high-res PDF report…');
    try {
      const [jsPDF, canvas] = await Promise.all([
        loadJsPdf(),
        renderPosterCanvas(state.result, 'card', 2.4),
      ]);
      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      // Subtle paper tint background across full A4 sheet
      pdf.setFillColor(246, 244, 238);
      pdf.rect(0, 0, pageW, pageH, 'F');
      // Fit 4:5 poster crisply centered on A4 (~320 DPI)
      const margin = 12;
      const maxW = pageW - margin * 2;
      const imgH = maxW * (canvas.height / canvas.width);
      const yOff = (pageH - imgH) / 2;
      pdf.addImage(canvas.toDataURL('image/png'), 'PNG', margin, yOff, maxW, imgH, undefined, 'FAST');
      pdf.save(`MuBTI-Report-${state.result.top.artist.id}.pdf`);
      showToast('PDF report downloaded');
    } catch (err) {
      // Offline fallback: save PNG + hint
      showToast('PDF library unavailable — saved high-res PNG instead');
      await savePosterImage('card');
    }
  }

  // =========================================================================
  // Share Modal (IG / WeChat Long-Press Poster + Native Web Share + Copy Text)
  // =========================================================================
  async function updateSharePreview() {
    if (!state.result) return;
    shareTabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.shareFormat === state.shareFormat));
    const canvas = await renderPosterCanvas(state.result, state.shareFormat, 2);
    sharePreviewImg.src = canvas.toDataURL('image/png');
    sharePreviewImg.dataset.ready = '1';
  }

  async function openShareModal(format = 'card') {
    if (!state.result) return;
    state.shareFormat = format;
    shareDialog.showModal();
    await updateSharePreview();
  }

  async function triggerNativeShare() {
    if (!state.result) return;
    const { artist, pct } = state.result.top;
    const shareText = `My MuBTI match is ${artist.name} (${pct}% · ${artist.archetype}).\n“${artist.quote}”\nTake the test: ${window.location.href}`;
    try {
      const canvas = await renderPosterCanvas(state.result, state.shareFormat, 2);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
      const file = new File([blob], `MuBTI-${artist.id}.png`, { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: `MuBTI · ${artist.name}`,
          text: shareText,
          files: [file],
        });
        return;
      }
      if (navigator.share) {
        await navigator.share({ title: `MuBTI · ${artist.name}`, text: shareText, url: window.location.href });
        return;
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
    }
    // Graceful desktop / WeChat fallback: copy text + hint to save poster
    try {
      await navigator.clipboard.writeText(shareText);
      showToast('Summary copied — save the poster to share on IG / WeChat');
    } catch {
      showToast('Save or long-press the poster above to share on IG / WeChat');
    }
  }

  async function copyShareText() {
    if (!state.result) return;
    const { artist, pct } = state.result.top;
    const kinStr = state.result.kin.map(k => `${k.artist.name} (${k.pct}%)`).join(', ');
    const text = `MuBTI · ${artist.name} (${pct}% match · ${artist.archetype})\nAlso on my wavelength: ${kinStr}\n“${artist.quote}”\n${window.location.href}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Summary and link copied');
    } catch {
      showToast('Copy unavailable — download the poster instead');
    }
  }

  // =========================================================================
  // Event Wiring
  // =========================================================================
  document.getElementById('mubti-brand-home')?.addEventListener('click', () => setView('welcome'));
  document.getElementById('mubti-start-btn')?.addEventListener('click', startQuiz);
  prevBtn?.addEventListener('click', goPrev);
  nextBtn?.addEventListener('click', goNext);
  document.getElementById('mubti-retake-btn')?.addEventListener('click', startQuiz);

  document.getElementById('mubti-btn-card')?.addEventListener('click', () => savePosterImage('card'));
  document.getElementById('mubti-btn-story')?.addEventListener('click', () => savePosterImage('story'));
  document.getElementById('mubti-btn-pdf')?.addEventListener('click', exportPdfReport);
  document.getElementById('mubti-btn-share')?.addEventListener('click', () => openShareModal('story'));

  document.getElementById('mubti-share-download')?.addEventListener('click', () => savePosterImage(state.shareFormat));
  document.getElementById('mubti-share-native')?.addEventListener('click', triggerNativeShare);
  document.getElementById('mubti-share-copy')?.addEventListener('click', copyShareText);

  shareTabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      state.shareFormat = btn.dataset.shareFormat;
      updateSharePreview();
    });
  });

  document.addEventListener('click', e => {
    if (e.target.closest('[data-open-roster]')) {
      rosterDialog.showModal();
    } else if (e.target.closest('[data-open-method]')) {
      methodDialog.showModal();
    } else if (e.target.closest('[data-close-dialog]')) {
      const id = e.target.closest('[data-close-dialog]').dataset.closeDialog;
      document.getElementById(id)?.close();
    }
  });

  [shareDialog, rosterDialog, methodDialog].forEach(dlg => {
    dlg?.addEventListener('click', e => {
      if (e.target !== dlg) return;
      const r = dlg.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close();
    });
  });

  // Clean keyboard navigation inside quiz view
  document.addEventListener('keydown', e => {
    if (state.view !== 'quiz') return;
    if (shareDialog.open || rosterDialog.open || methodDialog.open) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;

    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
      if (!nextBtn.disabled) {
        e.preventDefault();
        goNext();
      }
    } else {
      const map = { a: 0, b: 1, c: 2, d: 3, '1': 0, '2': 1, '3': 2, '4': 3 };
      const idx = map[e.key.toLowerCase()];
      if (idx !== undefined) {
        e.preventDefault();
        chooseOption(idx);
      }
    }
  });

  // Boot
  populateArtistGalleries();
})();
