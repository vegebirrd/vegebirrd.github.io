/* MuBTI · Music Behavior Type Indicator
   20 music-behavior questions · 16 curated artists
   6D standardized unit-cosine matching · Crisp PNG Posters (4:5 + 9:16) · Vector A4 PDF · Smart Share */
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
  // 20 Questions — Everyday listening habits, sonic cravings, & off-the-clock
  // =========================================================================
  const QUESTIONS = [
    // Part I · How You Listen (1–7)
    {
      part: 'Part I · How You Listen',
      text: "It's past midnight and you still can't sleep. What goes on?",
      options: [
        { text: 'Something slow with heavy bass that stays low in my headphones', weights: { scale: -2, texture: 2, groove: 2, temper: -1 } },
        { text: "An album I've heard fifty times, starting from track one", weights: { scale: -2, texture: -2, groove: -2, temper: -1 } },
        { text: 'Weird ambient or electronic stuff that makes the room feel a little off', weights: { scale: -1, texture: 2, orbit: 2, groove: -2, wit: -1 } },
        { text: "Stupidly loud club music I'd probably be embarrassed to play at noon", weights: { scale: 2, texture: 2, groove: 2, wit: 1, orbit: -1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: "A song you've loved for years suddenly blows up on TikTok. Honestly, how do you feel?",
      options: [
        { text: "Happy for them! I've been telling everyone to listen to it anyway", weights: { orbit: -2, scale: 2, temper: -1, wit: -1 } },
        { text: 'A little annoyed, like someone read my diary out loud', weights: { orbit: 2, scale: -2, temper: 1, wit: -1 } },
        { text: "Don't really care, I'm already onto their weirder older stuff", weights: { orbit: 2, texture: 1, wit: 1, temper: 1 } },
        { text: 'Mostly entertained by how completely everyone is missing the point of the lyrics', weights: { wit: 2, groove: -2, orbit: -1, texture: -1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: "You're thirty seconds into a new track and you already want to skip. Why?",
      options: [
        { text: "The vocals are so polished it doesn't sound like a real person anymore", weights: { texture: -2, temper: 2, orbit: 1, wit: -1 } },
        { text: 'The lyrics sound like someone trying to write a quote for Instagram', weights: { groove: -2, wit: 2, orbit: 1, texture: -1 } },
        { text: "It's trying way too hard to be weird without an actual tune", weights: { orbit: -2, scale: 1, temper: -2, texture: -1 } },
        { text: "The beat goes nowhere and there's no bounce to it", weights: { groove: 2, texture: 1, orbit: -1, temper: 1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: 'Be honest: what does your playlist library look like?',
      options: [
        { text: "Sorted by what I'm doing: gym, getting ready, walking home", weights: { groove: 2, scale: 2, orbit: -2 } },
        { text: 'Twenty oddly specific mood playlists named after inside jokes', weights: { wit: 2, orbit: -1, scale: -1, groove: -1 } },
        { text: 'One giant liked-songs mess where bossa nova plays right after noise pop', weights: { orbit: 2, texture: 2, temper: 1, groove: 1 } },
        { text: 'Barely any playlists, I just save full albums and listen in order', weights: { orbit: 2, groove: -2, wit: -2, texture: -1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: "Long drive at sunset and you're in charge of the aux. What's the move?",
      options: [
        { text: 'Guitars and a chorus the whole car ends up yelling', weights: { texture: -2, temper: 2, scale: 1, orbit: -2 } },
        { text: 'Hazy R&B or chill electronic stuff that keeps the car floating', weights: { texture: 2, groove: 2, scale: -2, temper: -1, orbit: -1 } },
        { text: 'Slow, dramatic ballads so everyone stares out the window', weights: { texture: -2, scale: 1, temper: -2, wit: -2, groove: -2 } },
        { text: 'Bass way too loud, windows down, no shame', weights: { texture: 2, groove: 2, temper: 2, scale: 2, wit: 1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: "If you're actually shelling out for concert tickets, what makes it worth it?",
      options: [
        { text: 'A tiny venue where you can hear the singer breathe between lines', weights: { scale: -2, texture: -2, temper: -2, groove: -2 } },
        { text: 'A giant crowd screaming the bridge at the top of their lungs', weights: { scale: 2, orbit: -2, temper: 1, groove: -1 } },
        { text: 'When they completely rework their songs live so nothing sounds like the studio version', weights: { orbit: 2, texture: 2, scale: 1, wit: -2 } },
        { text: 'Full outfits, choreography, lights, the whole production', weights: { scale: 2, groove: 2, orbit: -2, wit: -1 } },
      ],
    },
    {
      part: 'Part I · How You Listen',
      text: 'How do you usually find your next favorite artist?',
      options: [
        { text: 'Shazaming a song in a bar or coffee shop because the hook stuck immediately', weights: { orbit: -2, groove: 2, wit: 1, scale: 1 } },
        { text: 'Going down a 2 a.m. rabbit hole reading producer credits', weights: { orbit: 2, texture: 2, scale: -1, groove: 1 } },
        { text: 'Seeing one great lyric online and looking up the whole album', weights: { groove: -2, wit: 1, texture: -2, orbit: -1, temper: -1 } },
        { text: 'A friend sends a link with just "trust me, track 4"', weights: { scale: -2, orbit: 1, texture: -2, temper: 1 } },
      ],
    },

    // Part II · What Hooks You (8–14)
    {
      part: 'Part II · What Hooks You',
      text: 'What part of a song makes you immediately drag the bar back to hear it again?',
      options: [
        { text: 'A beat switch or bass drop that catches me completely off guard', weights: { texture: 2, groove: 2, temper: 1 } },
        { text: 'When a quiet song suddenly explodes on the bridge', weights: { temper: 2, texture: -2, scale: 1, groove: -1, orbit: -1 } },
        { text: 'A chord change or string swell that hits out of nowhere', weights: { texture: -2, temper: -2, wit: -2, groove: -2 } },
        { text: "A throwaway line that's somehow hilarious and devastating at the same time", weights: { wit: 2, groove: -2, scale: -1, orbit: 1 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: 'Which sound can you listen to all day and never get sick of?',
      options: [
        { text: 'Bright synths and a pop chorus that hits every single time', weights: { texture: 1, groove: 2, orbit: -2, scale: 2 } },
        { text: 'Acoustic guitar recorded close enough to hear fingers on the strings', weights: { texture: -2, scale: -2, orbit: 1, groove: -2 } },
        { text: 'Blown-out drums, chopped vocals, a little bit of static and grit', weights: { texture: 2, orbit: 2, temper: 2, groove: 1 } },
        { text: 'Warm strings, brushed drums, something that sounds like an old record', weights: { texture: -2, temper: -2, wit: -2, orbit: -2, groove: -1 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: 'You just went through a breakup. What kind of song actually helps?',
      options: [
        { text: 'Honest, slightly messy late-night R&B I can zone out to', weights: { temper: -1, texture: 1, scale: -2, groove: 2, wit: 1, orbit: -1 } },
        { text: 'Something loud and petty where I can yell along in my room', weights: { temper: 2, texture: -2, orbit: -2, wit: 1 } },
        { text: 'Full melodrama with a huge chorus so I can dance and cry at the same time', weights: { scale: 2, temper: 1, wit: -2, groove: 2, orbit: -1 } },
        { text: "Something really quiet and specific that doesn't try to cheer me up", weights: { temper: -2, texture: -2, scale: -2, orbit: 1, groove: -2 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: 'What kind of voice pulls you in fastest?',
      options: [
        { text: 'Half-spoken, super clear delivery where every word lands', weights: { wit: 2, groove: -2, orbit: 1, scale: -1 } },
        { text: 'Someone who can actually belt and fill the whole room', weights: { scale: 2, temper: 1, wit: -2, texture: -1 } },
        { text: 'Soft, breathy harmonies layered right next to the mic', weights: { scale: -2, texture: 2, temper: -2, groove: 1, orbit: -1 } },
        { text: 'Fast, wild cadence that keeps switching characters mid-verse', weights: { groove: 2, wit: 2, temper: 2, texture: 1 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: 'How much chaos do you actually want in a song?',
      options: [
        { text: "Only if it's emotional chaos, like a cracking voice or messy guitar feedback", weights: { temper: 2, texture: -2, orbit: 2, scale: -2 } },
        { text: 'Not much. I love a clean structure and a sharp hook', weights: { orbit: -2, wit: 2, groove: 1, scale: 1 } },
        { text: 'Give me weird song structures that refuse to resolve cleanly', weights: { orbit: 2, texture: 2, wit: -2, scale: 1, groove: -2 } },
        { text: 'Bring it on. The louder and more ridiculous, the better', weights: { temper: 2, wit: 2, groove: 2, texture: 2 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: "If you got one free afternoon in a recording studio, who's producing your track?",
      options: [
        { text: 'An arranger who brought an upright piano, tape reels, and a cellist', weights: { texture: -2, scale: -2, temper: -2, wit: -2, groove: -2 } },
        { text: 'A friend with a laptop making woozy 3 a.m. beats in a dark room', weights: { texture: 2, groove: 2, scale: -2, wit: 1, orbit: -1 } },
        { text: 'Someone obsessed with giant synth choruses and key changes', weights: { orbit: -2, scale: 2, groove: 2, texture: 1, wit: -1 } },
        { text: 'A sound nerd sampling rain, machinery, and broken synths', weights: { texture: 2, orbit: 2, wit: -2, scale: 1, temper: -1 } },
      ],
    },
    {
      part: 'Part II · What Hooks You',
      text: 'Your favorite track finally gets a music video. What are you hoping for?',
      options: [
        { text: 'Actually funny, self-aware, looks like they had a blast filming it', weights: { wit: 2, orbit: -2, groove: 2, scale: 1 } },
        { text: 'Over-the-top costumes and sets, played completely straight', weights: { scale: 2, wit: -2, temper: 1, orbit: -1 } },
        { text: "Something slightly eerie that stays in your head even if you can't explain why", weights: { orbit: 2, texture: 2, scale: -1, temper: -1, groove: -1 } },
        { text: '35mm film grain, empty highways, late-summer light', weights: { texture: -2, temper: -2, wit: -2, scale: 1, groove: -2 } },
      ],
    },

    // Part III · Off the Clock (15–20)
    {
      part: 'Part III · Off the Clock',
      text: 'Someone really crosses a line with you. What do you actually do?',
      options: [
        { text: 'Overthink it at 2 a.m. for a week, then send an overly honest text', weights: { scale: -2, temper: -2, groove: 1, orbit: -1, texture: 1 } },
        { text: "Remember every single detail and mentally draft a speech I'll never give", weights: { groove: -2, wit: 2, orbit: -2, texture: -2 } },
        { text: 'Say something blunt to their face, laugh it off, and leave early', weights: { scale: 2, temper: 2, wit: 2, groove: 1 } },
        { text: 'Go completely cold and hold onto the grudge for the next six months', weights: { scale: -2, temper: 2, orbit: 2, texture: -1 } },
      ],
    },
    {
      part: 'Part III · Off the Clock',
      text: 'How do your closest friends describe your sense of humor?',
      options: [
        { text: 'Flirty and quick, usually teasing someone while smiling', weights: { wit: 2, orbit: -2, scale: 1, groove: 1, temper: -1 } },
        { text: "Pretty dry. I'll stay completely straight-faced and drop one line out of nowhere", weights: { wit: 2, scale: -2, orbit: 2, groove: -1 } },
        { text: "Honestly, I'm usually the earnest romantic one everyone teases", weights: { wit: -2, temper: -2, texture: -2, scale: -1, groove: -2 } },
        { text: "No filter at all, I'll say the thing everyone else is thinking", weights: { wit: 2, temper: 2, groove: 2, texture: 2 } },
      ],
    },
    {
      part: 'Part III · Off the Clock',
      text: "It's a packed house party. Where are you an hour in?",
      options: [
        { text: "Right next to the speaker guarding the queue so the vibe doesn't die", weights: { scale: 2, groove: 2, orbit: -2, texture: 1 } },
        { text: 'Out on the balcony deep in conversation with one person', weights: { scale: -2, orbit: 2, groove: -2, temper: -1 } },
        { text: 'Showed up a little late, slightly overdressed, holding a glass of wine', weights: { scale: 1, temper: -2, wit: -1, texture: -2, orbit: -1 } },
        { text: 'Leaning by the snacks people-watching and whispering commentary to a friend', weights: { wit: 2, scale: -1, orbit: 1, temper: -1, texture: 1 } },
      ],
    },
    {
      part: 'Part III · Off the Clock',
      text: 'How much of a sucker are you for nostalgia?',
      options: [
        { text: "I hold onto old dates, screenshots, and tiny moments like they're gold", weights: { groove: -2, wit: 1, orbit: -2, texture: -2, temper: -1 } },
        { text: 'Not really my thing. Give me whatever sounds new and a little abrasive', weights: { texture: 2, orbit: 2, temper: 2, groove: 2 } },
        { text: "Way too much. I get homesick for decades I wasn't even alive for", weights: { temper: -2, texture: -2, wit: -2, scale: 1, groove: -1 } },
        { text: 'It sneaks up on me with old bedrooms, specific seasons, or places that changed', weights: { texture: -2, scale: -2, temper: -2, orbit: 2, groove: -1 } },
      ],
    },
    {
      part: 'Part III · Off the Clock',
      text: "When you're really proud of something you made or put together, what's your instinct?",
      options: [
        { text: "Keep it to myself until I'm 100% sure it's right", weights: { scale: -2, orbit: 2, temper: -2, texture: -2, wit: -1 } },
        { text: 'Go all out and make a moment out of it. Why play it small?', weights: { scale: 2, wit: -2, temper: 2, orbit: -1 } },
        { text: 'Strip out anything that feels even slightly fake or overdone', weights: { texture: -2, orbit: 2, temper: 2, scale: -2, groove: -1, wit: 1 } },
        { text: "Post it immediately while I'm still hyped, chaos and all", weights: { temper: 2, wit: 2, groove: 2, texture: 2 } },
      ],
    },
    {
      part: 'Part III · Off the Clock',
      text: "Last one: it's karaoke night and someone forces the mic into your hand. What are you picking?",
      options: [
        { text: 'Something angsty where I can basically shout the chorus', weights: { temper: 2, texture: -2, orbit: -2, scale: 1, wit: 1 } },
        { text: "Passing the mic right back unless we're doing a quiet duet", weights: { scale: -2, temper: -2, texture: -1, groove: -2, orbit: 1 } },
        { text: 'A massive, shameless pop anthem I know every single word to', weights: { scale: 2, orbit: -2, groove: 2, wit: -1 } },
        { text: 'A weirdly niche or dramatic track nobody else in the room expected', weights: { orbit: 2, texture: 2, scale: 2, wit: -2 } },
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
      desc: 'You remember the exact detail everyone else misses, whether it’s a timestamp, an offhand comment, or a change in tone, and somehow turn it into a great story. Sharp, self-aware, and a little obsessed with getting the narrative right.',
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
      desc: 'The second something feels predictable, you check out. Big feelings shouldn’t sound neat or polite — you’d rather hear strange textures, wild vocal leaps, and music that plays by its own rules.',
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
      desc: 'You want pop music to feel like an event: towering choruses, loud outfits, and heartbreak sung at full volume. Dramatic on the surface, surprisingly earnest underneath.',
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
      desc: 'Mood comes before tempo for you. Slow strings, grainy summer nostalgia, and songs that feel like driving down a highway at dusk with nowhere urgent to be.',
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
      desc: 'You don’t need a wall of sound to hold a room. Close-mic vocals, heavy low end, and dry humor pull you in way faster than anyone trying too hard to impress.',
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
      desc: 'You listen closely and keep most of it to yourself. Delicate guitars, layered arrangements, and songs about memory hit you harder than any stadium drop ever could.',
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
      desc: 'Restless, observant, and drawn to the beauty inside tension. You like music that feels awake at 3 a.m., with fractured rhythms, eerie harmonies, and no interest in neat resolutions.',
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
      desc: 'A pounding club beat and genuine heartbreak belong in the same song as far as you’re concerned. You love glossy production, huge hooks, and crying on the dancefloor without slowing down.',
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
      desc: 'You’re usually standing half a step outside the party, noticing everything. Minimal synths, sharp phrasing, and lines that sound casual until they hit you on the ride home.',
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
      desc: 'Your longing has an edge to it. Give you two and a half minutes of loud guitar, not a single wasted word, and the exact feeling of wanting too much without asking nicely.',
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
      desc: 'Warm strings, jazz chords, and an unapologetic soft spot for old-school romance. You like your heartbreak well-dressed, unhurried, and scored like a rainy evening indoors.',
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
      desc: 'No filter, ridiculous comedic timing, and genuine technical skill hidden inside the wildest punchlines on the internet. You can’t stand pretension and you always commit.',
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
      desc: 'Quick, breezy, and a little lethal. You’ll slip a ruthless joke inside a sunny pop hook and walk out before anyone realizes they were the target.',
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
      desc: 'You don’t pretend you’re above being angry, jealous, or messy. Plug in a loud guitar, scream the bridge, and say the quiet part out loud.',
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
      desc: 'Blown-out bass, sharp snares, and trash-glam pop played way past a reasonable volume. You like music that feels slightly off the rails, hyper-stylized, and unapologetically loud.',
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
      desc: 'Weightless grooves, painfully honest lyrics, and effortless cool even while overthinking everything at 2 a.m. You make vulnerability sound warm, candid, and endlessly replayable.',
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
  const shareLoadingEl = document.getElementById('mubti-share-loading');
  const shareHintEl = document.getElementById('mubti-share-hint');
  const shareNativeBtn = document.getElementById('mubti-share-native');
  const shareDownloadBtn = document.getElementById('mubti-share-download');
  const shareCopyImgBtn = document.getElementById('mubti-share-copy-img');
  const shareTabBtns = document.querySelectorAll('[data-share-format]');
  const toastEl = document.getElementById('mubti-toast');

  let state = {
    view: 'welcome',
    index: 0,
    answers: new Array(QUESTIONS.length).fill(null),
    result: null,
    shareFormat: 'story', // 'story' (9:16) | 'card' (4:5)
    posterCache: {},      // { [format]: { dataUrl, blob, file, filename } }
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
    state.posterCache = {};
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
    state.posterCache = {};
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
  // High-Res Canvas Poster Renderer (3240×4050 4:5 Card & 2160×3840 9:16 Story)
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

  async function ensureCanvasFonts() {
    if (!document.fonts) return;
    try {
      await Promise.all([
        document.fonts.load('500 48px Newsreader'),
        document.fonts.load('600 28px Newsreader'),
        document.fonts.load('italic 400 26px Newsreader'),
        document.fonts.load('400 24px "DM Sans"'),
        document.fonts.load('500 18px "DM Sans"'),
        document.fonts.load('700 18px "DM Sans"'),
        document.fonts.load('600 16px "JetBrains Mono"'),
        document.fonts.load('700 16px "JetBrains Mono"'),
      ]);
      await document.fonts.ready;
    } catch {
      // Fallback cleanly to system serif/sans/mono if offline
    }
  }

  function drawImageCover(ctx, img, x, y, w, h) {
    const iw = img.naturalWidth || img.width;
    const ih = img.naturalHeight || img.height;
    if (!iw || !ih) {
      ctx.drawImage(img, x, y, w, h);
      return;
    }
    const scale = Math.max(w / iw, h / ih);
    const sw = w / scale;
    const sh = h / scale;
    const sx = (iw - sw) / 2;
    const sy = (ih - sh) / 2;
    ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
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

  async function renderPosterCanvas(res, format = 'card', scale) {
    await ensureCanvasFonts();
    const isStory = format === 'story';
    const resolvedScale = scale || (isStory ? 2 : 3); // 2160×3840 (9:16) or 3240×4050 (4:5)
    const W = 1080;
    const H = isStory ? 1920 : 1350;

    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * resolvedScale);
    canvas.height = Math.round(H * resolvedScale);
    const ctx = canvas.getContext('2d');
    ctx.scale(resolvedScale, resolvedScale);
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
      // ===== 9:16 VERTICAL STORY LAYOUT (2160×3840 — IG Story / WeChat) =====
      const imgSize = 480;
      const imgX = (W - imgSize) / 2;
      const mat = 10;
      drawRoundedRect(ctx, imgX - mat, y - mat, imgSize + mat * 2, imgSize + mat * 2, 22);
      ctx.fillStyle = '#f6f4ee';
      ctx.fill();
      ctx.strokeStyle = '#dcd9cf';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.save();
      drawRoundedRect(ctx, imgX, y, imgSize, imgSize, 15);
      ctx.clip();
      drawImageCover(ctx, mainImg, imgX, y, imgSize, imgSize);
      ctx.restore();
      y += imgSize + 56;

      // Match Pill + Archetype centered
      const pillText = `${pct}% MATCH  ·  ${artist.archetype.toUpperCase()}`;
      ctx.font = '700 18px "JetBrains Mono", ui-monospace, monospace';
      const pillW = ctx.measureText(pillText).width + 44;
      drawRoundedRect(ctx, (W - pillW) / 2, y, pillW, 44, 22);
      ctx.fillStyle = artist.accentSoft;
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.textAlign = 'center';
      ctx.fillText(pillText, W / 2, y + 28);
      y += 102;

      // Artist Name
      ctx.fillStyle = '#1a1d1b';
      const storyNameSize = artist.name.length > 14 ? 62 : 72;
      ctx.font = `500 ${storyNameSize}px Newsreader, Georgia, serif`;
      ctx.fillText(artist.name, W / 2, y);
      y += 46;

      // Bio wrapped
      ctx.fillStyle = '#434c46';
      ctx.font = '400 25px "DM Sans", -apple-system, sans-serif';
      const bioLines = wrapLines(ctx, artist.desc, W - pad * 2 - 40);
      bioLines.forEach(line => {
        ctx.fillText(line, W / 2, y);
        y += 37;
      });
      y += 24;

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
      ctx.fillText(`— ${artist.quoteSong.toUpperCase()}`, W / 2, y + 6);
      ctx.textAlign = 'left';
      y += 58;

      // 4-Axis Profile Box
      const boxH = 272;
      drawRoundedRect(ctx, pad, y, W - pad * 2, boxH, 16);
      ctx.fillStyle = '#faf8f2';
      ctx.fill();
      ctx.strokeStyle = '#e5e2d9';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = '#768078';
      ctx.font = '700 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('LISTENING PROFILE', pad + 28, y + 36);

      let ay = y + 74;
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

        ay += 49;
      });
      y += boxH + 38;

      // Runner-up Sonic Kin row
      ctx.fillStyle = '#768078';
      ctx.font = '700 15px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('ALSO ON YOUR WAVELENGTH', pad, y);
      y += 20;
      const kinW = (W - pad * 2 - 20) / 2;
      res.kin.forEach((k, idx) => {
        const kx = pad + idx * (kinW + 20);
        drawRoundedRect(ctx, kx, y, kinW, 92, 12);
        ctx.fillStyle = '#faf8f2';
        ctx.fill();
        ctx.strokeStyle = '#e5e2d9';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.save();
        ctx.beginPath();
        ctx.arc(kx + 48, y + 46, 28, 0, Math.PI * 2);
        ctx.clip();
        drawImageCover(ctx, kinImgs[idx], kx + 20, y + 18, 56, 56);
        ctx.restore();

        ctx.fillStyle = '#1a1d1b';
        ctx.font = '600 22px Newsreader, Georgia, serif';
        ctx.fillText(k.artist.name, kx + 92, y + 42);
        ctx.fillStyle = '#768078';
        ctx.font = '600 15px "JetBrains Mono", monospace';
        ctx.fillText(`${k.pct}% match`, kx + 92, y + 68);
      });
    } else {
      // ===== 4:5 EDITORIAL CARD LAYOUT (3240×4050 Ultra-Sharp — Feed / Print) =====
      const imgSize = 370;
      ctx.save();
      drawRoundedRect(ctx, pad, y, imgSize, imgSize, 14);
      ctx.clip();
      drawImageCover(ctx, mainImg, pad, y, imgSize, imgSize);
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

      // Essential tracks row (auto-scale font slightly so all 3 tracks always fit cleanly)
      ctx.fillStyle = '#768078';
      ctx.font = '700 14px "JetBrains Mono", ui-monospace, monospace';
      ctx.fillText('START HERE', pad, y);
      y += 14;
      let trackFontPx = 18;
      ctx.font = `500 ${trackFontPx}px "DM Sans", sans-serif`;
      const calcTotalTracksW = () => artist.tracks.reduce((sum, tr, idx) => {
        return sum + ctx.measureText(`♪  ${tr}`).width + 30 + (idx > 0 ? 12 : 0);
      }, 0);
      if (calcTotalTracksW() > W - pad * 2) {
        trackFontPx = 16;
        ctx.font = `500 ${trackFontPx}px "DM Sans", sans-serif`;
      }
      let tx = pad;
      artist.tracks.forEach(tr => {
        const label = `♪  ${tr}`;
        const tw = ctx.measureText(label).width + 28;
        if (tx + tw > W - pad) return;
        drawRoundedRect(ctx, tx, y, tw, 38, 19);
        ctx.fillStyle = '#f6f4ee';
        ctx.fill();
        ctx.strokeStyle = '#dcd9cf';
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.fillStyle = '#1a1d1b';
        ctx.fillText(label, tx + 14, y + 25);
        tx += tw + 10;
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
        drawImageCover(ctx, kinImgs[idx], rx + 34, ky + 17, 56, 56);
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
    ctx.fillText('20 QUESTIONS · 16 ARTISTS', W - pad, footY);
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

  async function getCachedPoster(format) {
    if (!state.result) return null;
    if (state.posterCache[format]) return state.posterCache[format];

    const canvas = await renderPosterCanvas(state.result, format);
    const dataUrl = canvas.toDataURL('image/png');
    const blob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
    const slug = state.result.top.artist.id;
    const suffix = format === 'story' ? 'story-9x16' : 'card-4x5';
    const filename = `MuBTI-${slug}-${suffix}.png`;
    const file = blob ? new File([blob], filename, { type: 'image/png' }) : null;

    const entry = { dataUrl, blob, file, filename };
    state.posterCache[format] = entry;
    return entry;
  }

  async function savePosterImage(format) {
    if (!state.result) return;
    try {
      const entry = await getCachedPoster(format);
      if (!entry) return;
      downloadDataUrl(entry.dataUrl, entry.filename);
      showToast(format === 'story' ? 'Saved 9:16 Story PNG (2160×3840)' : 'Saved 4:5 Feed Card PNG (3240×4050)');
    } catch (err) {
      showToast('Export failed: ' + err.message);
    }
  }

  // =========================================================================
  // True Vector A4 PDF Report (Infinite-Sharp Text & Shapes + Native Portraits)
  // =========================================================================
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

  function hexToRgb(hex) {
    const clean = (hex || '#b43e37').replace('#', '');
    const n = parseInt(clean, 16);
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  function blendWithWhite(rgb, alpha) {
    return rgb.map(c => Math.round(255 * (1 - alpha) + c * alpha));
  }

  // Normalize punctuation outside Latin-1 while preserving ö, ó, · cleanly for PDF Type1 fonts
  function pdfSafeText(str) {
    return String(str ?? '')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201c\u201d]/g, '"')
      .replace(/\u2014/g, ' - ')
      .replace(/\u2013/g, '-')
      .replace(/\u2026/g, '...');
  }

  function imageToCroppedDataUrl(img, size, roundedRadiusRatio = 0) {
    const c = document.createElement('canvas');
    c.width = size;
    c.height = size;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    if (roundedRadiusRatio > 0) {
      if (roundedRadiusRatio >= 0.5) {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
      } else {
        drawRoundedRect(ctx, 0, 0, size, size, size * roundedRadiusRatio);
        ctx.clip();
      }
    }
    drawImageCover(ctx, img, 0, 0, size, size);
    return c.toDataURL('image/png');
  }

  function drawVectorLogoPdf(pdf, x, y, size) {
    const u = size / 48;
    pdf.setFillColor(27, 30, 28);
    pdf.roundedRect(x + 2 * u, y + 2 * u, 44 * u, 44 * u, 11 * u, 11 * u, 'F');

    pdf.setDrawColor(92, 95, 92);
    pdf.setLineWidth(1.1 * u);
    pdf.circle(x + 24 * u, y + 24 * u, 15.5 * u, 'S');
    pdf.setDrawColor(122, 124, 120);
    pdf.setLineWidth(0.95 * u);
    pdf.circle(x + 24 * u, y + 24 * u, 11.5 * u, 'S');

    pdf.setDrawColor(250, 248, 243);
    pdf.setLineWidth(2.9 * u);
    pdf.setLineCap('round');
    pdf.setLineJoin('round');
    pdf.lines(
      [[0, -14 * u], [10 * u, 8.5 * u], [10 * u, -8.5 * u], [0, 14 * u]],
      x + 14 * u,
      y + 31 * u,
      [1, 1],
      'S'
    );

    pdf.setFillColor(184, 66, 57);
    pdf.circle(x + 24 * u, y + 14.2 * u, 2.5 * u, 'F');
    pdf.setLineCap('butt');
    pdf.setLineJoin('miter');
  }

  async function exportPdfReport() {
    if (!state.result) return;
    showToast('Generating vector PDF report…');
    try {
      const { artist, pct } = state.result.top;
      const [jsPDF, mainImg, ...kinImgs] = await Promise.all([
        loadJsPdf(),
        loadImage(assetUrl(artist.photo)),
        ...state.result.kin.map(k => loadImage(assetUrl(k.artist.photo))),
      ]);

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4', compress: true });
      const pageW = 210;
      const pageH = 297;
      const accentRgb = hexToRgb(artist.accent);
      const accentSoftRgb = blendWithWhite(accentRgb, 0.13);

      // Warm archival background
      pdf.setFillColor(246, 244, 238);
      pdf.rect(0, 0, pageW, pageH, 'F');

      // Inner museum sheet card with cleanly clipped top accent stripe
      const sx = 12;
      const sy = 12;
      const sw = pageW - sx * 2;
      const sh = pageH - sy * 2;
      pdf.setFillColor(255, 254, 250);
      pdf.roundedRect(sx, sy, sw, sh, 3, 3, 'F');

      // Clipped top accent band matching rounded top corners
      pdf.setFillColor(...accentRgb);
      pdf.roundedRect(sx, sy, sw, 5.2, 3, 3, 'F');
      pdf.setFillColor(255, 254, 250);
      pdf.rect(sx, sy + 2.2, sw, 4, 'F');

      // Outer archival hairline border
      pdf.setDrawColor(220, 217, 207);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(sx, sy, sw, sh, 3, 3, 'S');

      const pad = 22;
      const rightX = pageW - pad;
      const contentW = rightX - pad;

      // Header: Vector Logo + Wordmark + Archive No.
      drawVectorLogoPdf(pdf, pad, 21, 9.5);
      pdf.setFont('times', 'bold');
      pdf.setFontSize(15);
      pdf.setTextColor(26, 29, 27);
      pdf.text('MuBTI', pad + 12, 27.6);

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(118, 128, 120);
      pdf.text('MUSIC BEHAVIOR TYPE INDICATOR', pad + 31.5, 27.2);

      pdf.setFont('courier', 'bold');
      pdf.setFontSize(8.5);
      pdf.text(`NO. ${artist.no} / 16`, rightX, 27.2, { align: 'right' });

      pdf.setDrawColor(229, 226, 217);
      pdf.setLineWidth(0.3);
      pdf.line(pad, 34.5, rightX, 34.5);

      // Hero: Native-Res Portrait (640px @ 58mm ≈ 280 DPI) + Editorial Copy
      const heroY = 41.5;
      const imgMm = 58;
      const mainPortraitUrl = imageToCroppedDataUrl(mainImg, 640, 0.04);
      pdf.addImage(mainPortraitUrl, 'PNG', pad, heroY, imgMm, imgMm);
      pdf.setDrawColor(220, 217, 207);
      pdf.setLineWidth(0.35);
      pdf.roundedRect(pad, heroY, imgMm, imgMm, 2.3, 2.3, 'S');

      const colX = pad + imgMm + 8;
      const colW = rightX - colX;
      let cy = heroY + 1;

      // Match pill
      const pillLabel = `${pct}% MATCH`;
      pdf.setFont('courier', 'bold');
      pdf.setFontSize(8.5);
      const pillW = pdf.getTextWidth(pillLabel) + 7.5;
      pdf.setFillColor(...accentSoftRgb);
      pdf.roundedRect(colX, cy, pillW, 6.6, 3.3, 3.3, 'F');
      pdf.setTextColor(...accentRgb);
      pdf.text(pillLabel, colX + 3.75, cy + 4.5);
      cy += 11.5;

      // Archetype
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.8);
      pdf.setTextColor(118, 128, 120);
      pdf.text(pdfSafeText(artist.archetype).toUpperCase(), colX, cy);
      cy += 10.5;

      // Artist Name
      pdf.setFont('times', 'normal');
      pdf.setFontSize(artist.name.length > 14 ? 23 : 27);
      pdf.setTextColor(26, 29, 27);
      pdf.text(pdfSafeText(artist.name), colX, cy);
      cy += 7.5;

      // Bio
      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9.8);
      pdf.setTextColor(67, 76, 70);
      const bioLines = pdf.splitTextToSize(pdfSafeText(artist.desc), colW);
      bioLines.forEach(line => {
        pdf.text(line, colX, cy);
        cy += 4.7;
      });

      let y = Math.max(heroY + imgMm, cy) + 10;

      // Quote Block
      pdf.setFont('times', 'italic');
      pdf.setFontSize(13);
      const quoteLines = pdf.splitTextToSize(`"${pdfSafeText(artist.quote)}"`, contentW - 8);
      const quoteBlockH = quoteLines.length * 5.6 + 6.5;
      pdf.setFillColor(...accentRgb);
      pdf.rect(pad, y, 1.05, quoteBlockH, 'F');

      pdf.setTextColor(26, 29, 27);
      let qy = y + 4.4;
      quoteLines.forEach(line => {
        pdf.text(line, pad + 5.2, qy);
        qy += 5.6;
      });
      pdf.setFont('courier', 'bold');
      pdf.setFontSize(7.8);
      pdf.setTextColor(118, 128, 120);
      pdf.text(`- ${pdfSafeText(artist.quoteSong).toUpperCase()}`, pad + 5.2, qy + 1.2);
      y += quoteBlockH + 9.5;

      // Start Here · Essential Tracks (flow-wrapped pills)
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(118, 128, 120);
      pdf.text('START HERE  ·  ESSENTIAL TRACKS', pad, y);
      y += 4.5;

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(9);
      let tx = pad;
      const chipH = 7.4;
      artist.tracks.forEach(tr => {
        const safeTr = pdfSafeText(tr);
        const tw = pdf.getTextWidth(safeTr) + 9.5;
        if (tx + tw > rightX && tx > pad) {
          tx = pad;
          y += chipH + 2.6;
        }
        pdf.setFillColor(246, 244, 238);
        pdf.setDrawColor(220, 217, 207);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(tx, y, tw, chipH, 3.7, 3.7, 'FD');

        pdf.setFillColor(...accentRgb);
        pdf.circle(tx + 3.6, y + chipH / 2, 0.9, 'F');

        pdf.setTextColor(26, 29, 27);
        pdf.text(safeTr, tx + 6.2, y + 4.9);
        tx += tw + 2.8;
      });
      y += chipH + 10;

      // Full-Width Listening Profile Box (True Vector Spectrum Bars)
      const boxH = 59;
      pdf.setFillColor(250, 248, 242);
      pdf.setDrawColor(229, 226, 217);
      pdf.setLineWidth(0.3);
      pdf.roundedRect(pad, y, contentW, boxH, 3.5, 3.5, 'FD');

      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(118, 128, 120);
      pdf.text('LISTENING PROFILE', pad + 6, y + 7.5);

      let ay = y + 16;
      const trackX = pad + 6;
      const trackW = contentW - 12;
      DISPLAY_AXES.forEach(ax => {
        const val = state.result.axisScores[ax.key];
        const dotX = trackX + (0.5 + val * 0.44) * trackW;
        const pctLean = Math.round(50 + Math.abs(val) * 48);
        const isR = val >= 0;

        pdf.setFont('helvetica', !isR ? 'bold' : 'normal');
        pdf.setFontSize(8.8);
        pdf.setTextColor(!isR ? 26 : 118, !isR ? 29 : 128, !isR ? 27 : 120);
        pdf.text(ax.left, trackX, ay);

        pdf.setFont('courier', 'bold');
        pdf.setFontSize(7.8);
        pdf.setTextColor(118, 128, 120);
        pdf.text(`${pctLean}% ${isR ? ax.right : ax.left}`, trackX + trackW / 2, ay, { align: 'center' });

        pdf.setFont('helvetica', isR ? 'bold' : 'normal');
        pdf.setFontSize(8.8);
        pdf.setTextColor(isR ? 26 : 118, isR ? 29 : 128, isR ? 27 : 120);
        pdf.text(ax.right, trackX + trackW, ay, { align: 'right' });

        const barY = ay + 2.4;
        pdf.setFillColor(228, 225, 215);
        pdf.roundedRect(trackX, barY, trackW, 2, 1, 1, 'F');

        // Center tick
        pdf.setDrawColor(197, 193, 180);
        pdf.setLineWidth(0.25);
        pdf.line(trackX + trackW / 2, barY - 0.8, trackX + trackW / 2, barY + 2.8);

        // Active fill bar
        const fillLeft = isR ? trackX + trackW / 2 : dotX;
        const fillW = Math.abs(dotX - (trackX + trackW / 2));
        if (fillW > 0.2) {
          pdf.setFillColor(...accentRgb);
          pdf.roundedRect(fillLeft, barY, fillW, 2, 1, 1, 'F');
        }

        // Indicator dot
        pdf.setFillColor(255, 254, 250);
        pdf.setDrawColor(...accentRgb);
        pdf.setLineWidth(0.75);
        pdf.circle(dotX, barY + 1, 1.7, 'FD');

        ay += 11.4;
      });
      y += boxH + 8.5;

      // Also on Your Wavelength (2 side-by-side vector cards)
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(7.5);
      pdf.setTextColor(118, 128, 120);
      pdf.text('ALSO ON YOUR WAVELENGTH', pad, y);
      y += 4;

      const kinGap = 5;
      const kinW = (contentW - kinGap) / 2;
      const kinH = 21;
      state.result.kin.forEach((k, idx) => {
        const kx = pad + idx * (kinW + kinGap);
        pdf.setFillColor(250, 248, 242);
        pdf.setDrawColor(229, 226, 217);
        pdf.setLineWidth(0.3);
        pdf.roundedRect(kx, y, kinW, kinH, 3, 3, 'FD');

        const kinUrl = imageToCroppedDataUrl(kinImgs[idx], 256, 0.5);
        pdf.addImage(kinUrl, 'PNG', kx + 4, y + 4, 13, 13);

        pdf.setFont('times', 'bold');
        pdf.setFontSize(11.5);
        pdf.setTextColor(26, 29, 27);
        pdf.text(pdfSafeText(k.artist.name), kx + 20.5, y + 9.6);

        pdf.setFont('courier', 'bold');
        pdf.setFontSize(7.8);
        pdf.setTextColor(118, 128, 120);
        pdf.text(`#${idx + 2} · ${k.pct}% MATCH`, kx + 20.5, y + 14.8);
      });

      // Footer bar inside archival sheet
      const footY = sy + sh - 8.5;
      pdf.setDrawColor(229, 226, 217);
      pdf.setLineWidth(0.3);
      pdf.line(pad, footY - 5.5, rightX, footY - 5.5);

      pdf.setFont('courier', 'bold');
      pdf.setFontSize(8);
      pdf.setTextColor(118, 128, 120);
      pdf.text('vegebirrd.github.io/MuBTI_test.html', pad, footY);
      pdf.text('20 QUESTIONS · 16 ARTISTS', rightX, footY, { align: 'right' });

      pdf.save(`MuBTI-Report-${artist.id}.pdf`);
      showToast('Vector PDF report downloaded');
    } catch (err) {
      showToast('PDF library unavailable — saved high-res PNG instead');
      await savePosterImage('card');
    }
  }

  // =========================================================================
  // Share & Export Modal (Pre-Cached PNG · Pure Image Share · Clipboard Copy)
  // =========================================================================
  function getCleanQuizUrl() {
    return `${window.location.origin}${window.location.pathname}`;
  }

  function isTouchDevice() {
    return window.matchMedia?.('(pointer: coarse)').matches || /iPhone|iPad|iPod|Android/i.test(navigator.userAgent);
  }

  function configureShareControls(entry) {
    const canShareFile = Boolean(
      entry?.file &&
      typeof navigator.canShare === 'function' &&
      navigator.canShare({ files: [entry.file] })
    );
    const canCopyImg = Boolean(
      entry?.blob &&
      navigator.clipboard?.write &&
      typeof ClipboardItem !== 'undefined' &&
      window.isSecureContext
    );

    if (shareNativeBtn) shareNativeBtn.hidden = !canShareFile;
    if (shareDownloadBtn) {
      shareDownloadBtn.classList.toggle('mubti-btn--primary', !canShareFile);
    }
    if (shareCopyImgBtn) shareCopyImgBtn.hidden = !canCopyImg;

    if (shareHintEl) {
      if (canShareFile) {
        shareHintEl.textContent = 'Tap Share Image to send straight to Instagram, WeChat, or Save to Photos — or long-press the poster above.';
      } else if (isTouchDevice()) {
        shareHintEl.textContent = 'Long-press the poster above to save to Photos, then post to IG Story or WeChat Moments.';
      } else {
        shareHintEl.textContent = 'Save the PNG or copy the image directly to share on Instagram, WeChat, or anywhere else.';
      }
    }
  }

  let previewRenderSeq = 0;
  async function updateSharePreview() {
    if (!state.result) return;
    const seq = ++previewRenderSeq;
    const format = state.shareFormat;
    shareTabBtns.forEach(b => b.classList.toggle('is-active', b.dataset.shareFormat === format));

    const cached = state.posterCache[format];
    if (!cached) {
      if (shareLoadingEl) shareLoadingEl.hidden = false;
      sharePreviewImg.hidden = true;
    }

    try {
      const entry = await getCachedPoster(format);
      if (seq !== previewRenderSeq || !entry) return;
      sharePreviewImg.src = entry.dataUrl;
      sharePreviewImg.hidden = false;
      if (shareLoadingEl) shareLoadingEl.hidden = true;
      configureShareControls(entry);
    } catch (err) {
      if (shareLoadingEl) {
        shareLoadingEl.textContent = 'Could not render poster.';
        shareLoadingEl.hidden = false;
      }
      showToast('Preview failed: ' + err.message);
    }
  }

  async function openShareModal(format = 'story') {
    if (!state.result) return;
    state.shareFormat = format;
    shareDialog.showModal();
    await updateSharePreview();
  }

  function triggerNativeShare() {
    const entry = state.posterCache[state.shareFormat];
    if (!entry?.file) {
      showToast('Poster is still rendering — try again in a second');
      return;
    }
    // Pass ONLY { files } synchronously within the tap gesture so iOS/Android
    // share sheets show Instagram, WeChat, and Save to Photos reliably.
    if (navigator.canShare && navigator.canShare({ files: [entry.file] })) {
      navigator.share({ files: [entry.file] }).catch(err => {
        if (err?.name !== 'AbortError') {
          showToast('Long-press the poster above or tap Save PNG');
        }
      });
    } else {
      downloadDataUrl(entry.dataUrl, entry.filename);
      showToast('PNG saved — share it directly from your gallery');
    }
  }

  async function copyPosterImage() {
    const entry = state.posterCache[state.shareFormat];
    if (!entry?.blob) {
      showToast('Poster is still rendering…');
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': entry.blob })]);
      showToast('Poster image copied — paste straight into WeChat or chat');
    } catch {
      showToast('Image copy blocked by browser — tap Save PNG instead');
    }
  }

  async function copyShareText() {
    if (!state.result) return;
    const { artist, pct } = state.result.top;
    const kinStr = state.result.kin.map(k => `${k.artist.name} (${k.pct}%)`).join(', ');
    const url = getCleanQuizUrl();
    const text = `MuBTI · ${artist.name} (${pct}% match · ${artist.archetype})\nAlso on my wavelength: ${kinStr}\n“${artist.quote}”\n${url}`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('Result & link copied');
    } catch {
      showToast('Copy unavailable — save the poster instead');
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

  document.getElementById('mubti-btn-share')?.addEventListener('click', () => openShareModal('story'));
  document.getElementById('mubti-btn-pdf')?.addEventListener('click', exportPdfReport);
  document.getElementById('mubti-btn-copy')?.addEventListener('click', copyShareText);

  shareDownloadBtn?.addEventListener('click', () => savePosterImage(state.shareFormat));
  shareNativeBtn?.addEventListener('click', triggerNativeShare);
  shareCopyImgBtn?.addEventListener('click', copyPosterImage);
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
