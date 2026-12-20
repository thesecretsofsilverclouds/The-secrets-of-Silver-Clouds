/* The assessment is a set of hypotheticals. Only eight choices decide allegiance.
   The remaining four determine the pools Fate can draw from. */
const factionData = {
  D: {
    id: 'legion', name: "Demon's Legion", slug: 'demons-legion', trait: 'Loyalty',
    tagline: 'You always count heads on the last train home.',
    description: 'At a Legion gig, catching a bandana might get you in. What keeps you there is knowing whose door to knock on when a mate goes missing. And being there when it opens.',
    summary: 'The Legion are a London crew of musicians and fighters who look after their own. Catch a bandana at a gig and you could be one of them.',
  },
  O: {
    id: 'order', name: 'The Order', slug: 'the-order', trait: 'Wisdom',
    tagline: 'You know when to put the sword away and open a book.',
    description: 'The Order hunts supernatural threats and upholds laws that reach all the way to the bar at Sanctuary. Knowing which law protects the creature sitting beside you can matter as much as knowing how to kill it.',
    summary: 'The Order hunts supernatural threats. Its laws also protect peaceful travellers, including the ones with fangs.',
  },
  C: {
    id: 'church', name: 'The Church', slug: 'the-church', trait: 'Conviction',
    tagline: 'You’d keep the doors open long after the last train.',
    description: 'The Church built Sanctuary in the Sky as a refuge. Today you can hear the bass from the dance floor. Underneath all that music is a promise you take seriously. Peaceful travellers have a place here.',
    summary: 'The Church built Sanctuary in the Sky as a refuge. There’s a nightclub up there now, and the doors still open to peaceful travellers.',
  },
  M: {
    id: 'mi6', name: 'MI6', slug: 'mi6', trait: 'Strategy',
    tagline: 'You spotted the one person who didn’t look surprised.',
    description: 'MI6 trains people who wield Holy Items to deal with supernatural threats. Your first briefing might be about a monster loose in London. Your first question is who left its cage open.',
    summary: 'MI6 trains Holy Item wielders to protect Britain from supernatural threats. Even its own agents have to wonder what’s behind the locked doors.',
  },
  R: {
    id: 'ragnorir', name: 'Ragnorir', slug: 'ragnorir', trait: 'Honour',
    tagline: 'You’re the first one out when the thunder starts.',
    description: 'Up in Scotland, the Ragnorir have a soft spot for foul weather. Their healers can close a wound with rain. Handy, given how readily you’ll put yourself in the path of a fight.',
    summary: 'You’re with the Ragnorir of Scotland. Their healers can close a wound with rain.',
  }
};
for (const f of Object.values(factionData)) {
  f.art = '/images/assessment/' + f.id + '.webp';
  f.resultPage = 'result-' + f.slug;
}

function allegiance(place, art, scene, text, choices) {
  return { place, art, scene, text, hidden: false,
    answers: Object.entries(choices).map(([faction, text]) => ({ faction, text })) };
}
function affinity(profileType, place, art, scene, text, choices) {
  return { place, art, scene, text, hidden: true, profileType,
    answers: Object.entries(choices).map(([profile, text]) => ({ profile, text })) };
}

const questions = [
  allegiance('Southwark', 'southwark',
    'Under a railway arch, a man is edging backwards into the Thames. The thing coming towards him has far too many teeth.',
    'What’s your first move?', {
      D: 'Get between them. Give him a chance to run.',
      O: 'Check the shadow. Is it moving with the beast?',
      C: 'Say a prayer and draw a protective circle round him.',
      M: 'Set off a car alarm across the road to draw it away.',
      R: 'Give it a better target. Me.'
    }),
  allegiance('East End market', 'market',
    'A stallholder winds a gold watch. A minute later, she sells it. A minute later, she sells it again. To the same woman.',
    'How do you break the loop?', {
      D: 'Pull the woman aside before she pays.',
      O: 'Read the inscription inside the lid.',
      C: 'Ask the priest on the next stall to lift the curse.',
      M: 'Swap in an ordinary watch while they’re haggling.',
      R: 'Take the watch and turn the hands back myself.'
    }),
  allegiance('MI6 headquarters', 'mi6',
    'Someone at MI6 has seen what you can do. There’s a job on offer, a salary you could get used to and a whole page of blacked-out small print.',
    'What do you ask before you sign?', {
      D: '“If I get hurt, who looks after my family?”',
      O: '“Can I read the files on previous missions?”',
      C: '“Can I refuse an order on grounds of conscience?”',
      M: '“Who else will know I work for you?”',
      R: '“When do I get to prove myself in the field?”'
    }),
  affinity('creature', 'St Paul’s', 'st-pauls',
    'You’ve gone up three steps when something tugs at your shoelace. A little winged creature is trying to shelter under your coat.',
    'What makes you stay?', {
      CUTE: 'It’s shaking so hard its ears keep touching.',
      CREEPY: 'It just whispered my name.',
      HOLY: 'I can hear a choir whenever it opens its wings.',
      BADASS: 'It’s wounded and still trying to guard the door.'
    }),
  allegiance('Westminster Bridge', 'bridge',
    'Two rival crews are squaring up. A bus has broken down between them and the driver’s trying to get everyone off.',
    'You’ve got seconds. What do you do?', {
      D: 'Help the driver get the passengers to safety.',
      O: 'Remind both sides what the truce says about civilians.',
      C: 'Call for a ceasefire and offer them sanctuary.',
      M: 'Get the two leaders on a call away from their crews.',
      R: 'Challenge their champions to settle it with me.'
    }),
  allegiance('Above the Thames', '/images/experience/worldstream-london.webp',
    'London stretches out below you. Somewhere in all those lights is the one thing you came here for.',
    'What would make you stay?', {
      D: 'A spare key to a place where I’m always welcome.',
      O: 'A library with a whole floor missing from the plans.',
      C: 'A cause I can give my life to.',
      M: 'A phone number that opens any door in the city.',
      R: 'A chance to do something they’ll sing about.'
    }),
  affinity('creature', 'The edge of a dream', 'forest',
    'You know this clearing. You’ve dreamt of it every night for a week. Tonight, for the first time, the eyes in the trees blink.',
    'What do you hope steps out?', {
      CUTE: 'A curious little thing that’s finally plucked up the courage.',
      CREEPY: 'Something the world forgot was still alive.',
      HOLY: 'A guide who knows why I keep coming back.',
      BADASS: 'A beast that could bring the whole forest down.'
    }),
  allegiance('A Legion gig', 'legion',
    'The band’s playing for a local family who lost their home. Backstage, you catch the promoter slipping the collection money into his coat.',
    'How do you get it back?', {
      D: 'Get the crew together. We’ll take it straight to the family.',
      O: 'Fetch the treasurer and count every penny in front of him.',
      C: 'Take the mic. Give him a chance to put it right in public.',
      M: 'Show him the recording on my phone. Quietly.',
      R: 'Stand in the doorway. “Empty your pockets, mate.”'
    }),
  allegiance('The Order’s hall', 'order',
    'An agent of the Order lays a hand on an open book. “One promise,” she says. “Make it one you can keep.”',
    'What do you promise?', {
      D: '“Nobody gets left behind.”',
      O: '“I’ll hear both sides before I pass judgement.”',
      C: '“I’ll offer shelter to anyone who comes in peace.”',
      M: '“What you tell me in confidence stays with me.”',
      R: '“I’ll never ask anyone to face a danger I wouldn’t.”'
    }),
  affinity('weapon', 'The antique shop', 'chest',
    'The lid flies open. For a moment you can’t see a thing. Then the light settles and you catch a glimpse of something made for you.',
    'How do you know it’s yours?', {
      CUTE: 'It makes me smile before I’ve even picked it up.',
      CREEPY: 'It has a heartbeat. It’s catching up with mine.',
      HOLY: 'The whole room falls silent, as if in prayer.',
      BADASS: 'The weight, the balance. I know exactly how to use it.'
    }),
  allegiance('Sanctuary in the Sky', '/images/experience/sanctuary-skybar.webp',
    'Over the music, you hear two people planning to sell the names of everyone hiding in the city’s refuges. The buyer’s due at dawn.',
    'Who hears about it first?', {
      D: 'My friends. We’ll move the people on that list tonight.',
      O: 'The Order. They can put every refuge under protection.',
      C: 'The people in the refuges. They deserve the truth.',
      M: 'One trusted agent. I want to catch the buyer too.',
      R: 'The sellers. They’re going to hand me that list.'
    }),
  affinity('weapon', 'The rooftops at dawn', 'mask',
    'A masked figure lands on the roof opposite. They take a step towards you, see what you’re carrying and stop.',
    'What do you see in their eyes?', {
      CUTE: 'Disbelief. They’re trying very hard not to laugh.',
      CREEPY: 'Recognition. They’ve had nightmares about this.',
      HOLY: 'Wonder. They thought it only existed in scripture.',
      BADASS: 'Fear. They’re already looking for a way off the roof.'
    })
];

/* Gift catalogue shared with existing saves by filename. */
const ALL_CREATURES = [
  // ── CUTE ────────────────────────────────────────────────────
  { profiles: ['CUTE'], name: 'Lumis, the Hollow Foal', file: 'gift-assets/Baby_Unicorn_Meadow_Prance.webp', lore: 'Its laughter dissolves the memories of all who hear it, leaving only a hollow contentment. Those who follow it never find their way home.' },
  { profiles: ['CUTE'], name: 'Embyr, the First Flame', file: 'gift-assets/Chirping_Baby_Phoenix_Crystal_Nest.webp', lore: 'Born from the ashes of a dying star, its chirps carry frequencies that slowly calcify the bones of those nearby. It has never once known it causes harm.' },
  { profiles: ['CUTE'], name: 'Nixie, the Mirror Kitsune', file: 'gift-assets/Crystal_Rainbow_Fox_Cavern.webp', lore: 'Its crystalline body reflects your deepest desires back at you. Three people have reached for their reflection in its fur. None have been found since.' },
  { profiles: ['CUTE'], name: 'Mochi, the Ancient', file: 'gift-assets/Cute_Pastel_Dragon_Garden.webp', lore: 'It seems harmless, sitting among the flowers. But it is older than the garden, older than the soil beneath it. It has simply chosen to wait.' },
  { profiles: ['CUTE'], name: 'Sproat, the Root Mind', file: 'gift-assets/Forest_Plant_Spirit_Glade.webp', lore: 'Every plant, mushroom, and root for a hundred miles is part of its nervous system. It smiles because it already knows every step you will take.' },
  { profiles: ['CUTE'], name: 'The Petal Between', file: 'gift-assets/The_Petal_Between.webp', lore: 'It crosses where the living and dead share a breath. It wears flowers for both sides, and has never decided which side it prefers.' },
  { profiles: ['CUTE'], name: 'The Silver Born', file: 'gift-assets/The_Silver_Born.webp', lore: 'Made entirely of what Silver Clouds are made of. Soft, quiet, and older than the city. It drifts close to those who are about to lose something.' },
  { profiles: ['CUTE'], name: 'The Gentle Void', file: 'gift-assets/The_Gentle_Void.webp', lore: 'A piece of the universe that got lonely. It carries galaxies in its chest like anyone else carries hope — pressing them close so they do not go out.' },
  { profiles: ['CUTE'], name: 'The First Infernal', file: 'gift-assets/The_First_Infernal.webp', lore: 'The first demon born after the great ceasefire. It has never learned why the war started. Everyone who remembers is too embarrassed to explain.' },
  { profiles: ['CUTE'], name: 'The Quiet Descent', file: 'gift-assets/The_Quiet_Descent.webp', lore: 'It fell from somewhere higher, very quietly, and landed without breaking anything. It has not tried to go back. It seems to prefer it here, which worries those who sent it.' },
  { profiles: ['CUTE'], name: 'The Threshold Soft', file: 'gift-assets/The_Threshold_Soft.webp', lore: 'It is made of whatever limbo is made of — which is to say, it is made of waiting. It has been between things for so long it has forgotten which side it came from. It does not seem to mind.' },
  // ── CUTE + CREEPY ───────────────────────────────────────────
  { profiles: ['CUTE', 'CREEPY'], name: 'The Small Summoning', file: 'gift-assets/The_Small_Summoning.webp', lore: 'It holds the skull-wand like it found it, not like it earned it. The ghosts come when it calls because it is lonely. They come because they cannot say no.' },
  { profiles: ['CUTE', 'CREEPY'], name: 'The Unread', file: 'gift-assets/The_Unread.webp', lore: 'It formed in a library where no one came. It read every book itself. Now it opens pages at visitors who cannot read what it has learned. This upsets it deeply.' },
  { profiles: ['CUTE', 'CREEPY'], name: 'The In Between', file: 'gift-assets/The_In_Between.webp', lore: 'It lives where the walls between places are thinnest. The runes it leaves on surfaces are not warnings — they are directions. No one who has followed them has reported back, but several have sent letters saying they are fine and not to worry.' },
  { profiles: ['CUTE', 'CREEPY'], name: 'The Pleased Watcher', file: 'gift-assets/The_Pleased_Watcher.webp', lore: 'Every eye sees something different. It has been watching since before the city had walls and it is still pleased with what it sees. This should perhaps be more concerning than it is.' },
  { profiles: ['CUTE', 'CREEPY'], name: 'The Maker Left', file: 'gift-assets/The_Maker_Left.webp', lore: 'It was the last thing finished. The maker did not come back. It has been assembling the toys around it ever since — imperfectly, because it was never taught how. It keeps trying. The workshop is very full now.' },
  // ── CUTE + BADASS ────────────────────────────────────────────
  { profiles: ['CUTE', 'BADASS'], name: 'The Storm Heir', file: 'gift-assets/The_Storm_Heir.webp', lore: 'It breathes runes, not fire. Each one it exhales was a word someone spoke in anger and never took back. It has been breathing since before it hatched.' },
  // ── HOLY ────────────────────────────────────────────────────
  { profiles: ['HOLY'], name: 'Vaelith, the Pale Wanderer', file: 'gift-assets/Cosmic_Stag_Enchanted_Meadow.webp', lore: 'Where it walks, time bends. Entire civilisations have risen and collapsed in the moments it paused to drink from a stream.' },
  { profiles: ['HOLY'], name: 'The Radiant Convergence', file: 'gift-assets/Radiant_Convergence.webp', lore: 'It has no body — it is entirely wings, the pure act of arriving. Everything it passes through undergoes an irreversible transformation. It does not stay long enough to witness the result.' },
  { profiles: ['HOLY'], name: 'The Ascendant', file: 'gift-assets/Ethereal_Light_Elemental_Celestial_Temple.webp', lore: 'The light it emits is not light — it is the absence of shadow. Everything it touches loses its darkness permanently, including its soul.' },
  { profiles: ['HOLY'], name: 'The Sovereign Seal', file: 'gift-assets/The_Sovereign_Seal.webp', lore: 'It predates the gods it was used to summon. Whatever it is, it is not a symbol — symbols represent things. This thing represents itself, and it has been watching for a very long time.' },
  // ── CREEPY ──────────────────────────────────────────────────
  { profiles: ['CREEPY'], name: 'Malveth, the Gatekeeper', file: 'gift-assets/Nightmare_Demon_Fantasy_Realm.webp', lore: 'It sits at the threshold between sleep and death. Every nightmare you have ever had was its breath on your neck. It has been watching you specifically for some time now.' },
  { profiles: ['CREEPY'], name: 'Seraveth, the Chained', file: 'gift-assets/Cursed_Spirit_Tomb_Chamber.webp', lore: 'Bound in death by chains she herself forged, she wanders her tomb searching for the one who betrayed her. She has found them seventeen times. It has not been enough.' },
  { profiles: ['CREEPY'], name: 'Morvan, the Pale Hunter', file: 'gift-assets/Shadow_Wolf_Graveyard_Moonlight.webp', lore: 'It does not kill its prey. It follows them until they beg for it. The runes on its hide are the true names of everyone who has ever run from it.' },
  { profiles: ['CREEPY'], name: "Xal'verath, the Watcher", file: 'gift-assets/Eldritch_Void_Entity_Realm.webp', lore: 'It does not hunt. It watches with its many eyes until the watched can no longer sleep, eat, or think of anything but the void staring back.' },
  { profiles: ['CREEPY'], name: 'Thornwrath, the Blighted', file: 'gift-assets/Corrupted_Forest_Guardian.webp', lore: 'It was the protector of the oldest forest in the world. When the forest burned, it did not die — it became something that makes burning seem merciful.' },
  { profiles: ['CREEPY'], name: 'Archon Null', file: 'gift-assets/Skeletal_Technomage_Sentinel_Graveyard.webp', lore: 'Bound by runes carved into its own bones, it cannot stop fighting. It has defended a grave for three centuries. It no longer remembers whose.' },
  { profiles: ['CREEPY'], name: 'Veth, the Hollow', file: 'gift-assets/Shadow_Wraith_Cathedral_Technomagic_Anime.webp', lore: 'It was once a person of great faith. The cathedral it haunts is where it made its final prayer — and heard an answer it could not survive.' },
  { profiles: ['CREEPY'], name: 'The Hollow Warren', file: 'gift-assets/The_Hollow_Warren.webp', lore: 'It used to be a rabbit. The mushrooms found it first and have been speaking through it since. It would very much like to stop. The mushrooms are not finished.' },
  { profiles: ['CREEPY'], name: 'The Smiling Storm', file: 'gift-assets/The_Smiling_Storm.webp', lore: 'It looks like weather. The skulls in its body are clouds that grew heavy with grief and never dispersed.' },
  // ── BADASS ──────────────────────────────────────────────────
  { profiles: ['BADASS'], name: 'Pyrethis, the Eternal Pyre', file: 'gift-assets/Ethereal_Volcanic_Phoenix_Rise.webp', lore: 'Every time it dies, it rises hotter. Every time it rises, the sky burns a little longer. It has died four thousand times. The sky has not fully recovered.' },
  { profiles: ['BADASS'], name: 'Vorreth, the Living Storm', file: 'gift-assets/Majestic_Storm_Elemental_Amidst_Sky.webp', lore: 'It is not a being of storms — it is the storm itself. Every bolt it releases is the voice of a soul it has consumed, screaming to be freed.' },
  { profiles: ['BADASS'], name: 'Ourovex, the Rune Serpent', file: 'gift-assets/Cosmic_Nebula_Serpent_Medium_Shot.webp', lore: 'Each rune on its scales is the name of a world it has swallowed whole. It circles the outer dark, waiting for the last star to die before it feeds again.' },
  { profiles: ['BADASS'], name: 'Prismael, the Shattered', file: 'gift-assets/Crystal_Dragon_Cavern_Technomagic_Wonder.webp', lore: 'Its body refracts light into frequencies beyond mortal sight. Those who gaze too long see truths they were never meant to know — and cannot look away.' },
  { profiles: ['BADASS'], name: 'Nyx, the Recompiled', file: 'gift-assets/Cyber_Phoenix_Digital_Rebirth.webp', lore: 'It dies in a burst of corrupted code and reboots from the wreckage of its own signal. Every rebirth rewrites the machines around it. It has no memory of what it first was.' },
  { profiles: ['BADASS'], name: 'Rixk, the Signal Hound', file: 'gift-assets/Cyber_Wolf_Techno_Tribal_Urban.webp', lore: 'Its tribal runes are not decorative — they are live code, rewriting the city grid with every step. The urban legends that follow it were written by the city itself.' },
  { profiles: ['BADASS'], name: 'The Ashen Familiar', file: 'gift-assets/The_Ashen_Familiar.webp', lore: 'Born where fire met grief. It does not burn things — it decides what survives. It has been choosing for a very long time.' },
  { profiles: ['BADASS'], name: 'The Small Reaping', file: 'gift-assets/The_Small_Reaping.webp', lore: 'The last thing many have seen is something they almost laughed at. Almost. It carries its scythe the way other things carry certainty.' },
  { profiles: ['BADASS'], name: 'The Null Hatchling', file: 'gift-assets/The_Null_Hatchling.webp', lore: 'Its heart is a wound in reality. It has not decided what to do about that yet. When it does, the decision will be permanent.' },
  { profiles: ['BADASS'], name: 'The Burning Crowned', file: 'gift-assets/The_Burning_Crowned.webp', lore: 'It ate a fire spirit and wore the antlers. Now it walks ahead of the flame — not to lead it, but because it refuses to follow anything.' },
  { profiles: ['BADASS'], name: 'The Verdant Plague', file: 'gift-assets/The_Verdant_Plague.webp', lore: 'The forest made something small out of everything it was killing. It followed you home. The mushrooms growing in your walls are not a coincidence.' }
];

const ALL_WEAPONS = [
  // ── CUTE ────────────────────────────────────────────────────
  { profiles: ['CUTE'], name: 'Sylvarrow', file: 'gift-assets/Enchanted_Bow_Forest_Glade.webp', lore: "It grew in the forest — it was never made. Each arrow it fires knows its target's name before it is loosed. It has never missed. It has never been forgiven." },
  // ── CUTE + HOLY (celestial aesthetic, soft magic) ───────────
  { profiles: ['CUTE', 'HOLY'], name: "Lunara's Touch", file: 'gift-assets/Celestial_Magic_Wand_Night_Realm.webp', lore: 'Carved from the first crescent moon, it bends reality in gentle arcs. Those it marks become tied to the lunar cycle — aging only in moonlight, which is always watching.' },
  { profiles: ['CUTE', 'HOLY'], name: "The Dreamer's Gavel", file: 'gift-assets/Dreamy_Celestial_Hammer.webp', lore: 'Tap it gently and a person sleeps. Strike with intent and they dream forever — vivid, peaceful, and completely disconnected from the world of the living.' },
  // ── CUTE + BADASS ────────────────────────────────────────────
  { profiles: ['CUTE', 'BADASS'], name: 'Lumi, the Smiling Blade', file: 'gift-assets/Celestial_Kawaii_Rainbow_Sword_Garden.webp', lore: 'It has a face because it wanted one. It smiles because it cannot feel fear the way living things do. The last warrior who wielded it won every battle and never slept again.' },
  // ── HOLY ────────────────────────────────────────────────────
  { profiles: ['HOLY'], name: "The Archivist's Burden", file: 'gift-assets/Arcane_Staff_Library_Anime.webp', lore: 'Every book in every library it has visited added itself to its memory. It knows every secret ever written down. It is still searching for the one it cannot find.' },
  { profiles: ['HOLY'], name: "The Maker's Wrath", file: 'gift-assets/Celestial_Forge_Hammer.webp', lore: 'Used to forge the first weapons of the gods, it still remembers the shape of every soul it has destroyed. It prefers creation. It is very good at destruction.' },
  { profiles: ['HOLY'], name: 'Abyssal Throne', file: 'gift-assets/Celestial_Trident_Underwater_Palace.webp', lore: 'Plunged into the ocean floor, it drew the first tide. Pulled free, it would draw the last. It has been plunged back in — for now.' },
  { profiles: ['HOLY'], name: 'Aurelius', file: 'gift-assets/Divine_Longsword_Cathedral_Ascension.webp', lore: 'Consecrated in the light of a dying god, it carries the weight of every prayer ever spoken to it. The prayers were all granted. The cost was paid by others.' },
  { profiles: ['HOLY'], name: "Maelstrom's Fang", file: 'gift-assets/Divine_Oceanic_Trident_Technomagic_Illustration.webp', lore: "Pulled from a sea god's corpse, it still carries the god's dying rage. Every ocean on every world it has visited has had one unexplained catastrophe since." },
  { profiles: ['HOLY'], name: 'Valkyrion', file: 'gift-assets/Divine_Technomagic_Longsword_Space.webp', lore: 'It does not cut through armour — it cuts through worthiness. Those found undeserving feel nothing. They simply cease to be deserving of anything.' },
  { profiles: ['HOLY'], name: 'Thundercleft', file: 'gift-assets/Storm_Blade_Divine_Longsword.webp', lore: 'The storm surrounding it is not weather — it is the echo of every strike it has ever landed, still reverberating through the atmosphere centuries later.' },
  { profiles: ['HOLY'], name: "The Conductor's Key", file: 'gift-assets/The_Conductors_Key.webp', lore: "Every storm on every world channels through it at some point. It doesn't cause lightning — it is what lightning asks permission from before striking." },
  { profiles: ['HOLY'], name: 'The First Proclamation', file: 'gift-assets/The_First_Proclamation.webp', lore: 'The first decree of the celestial court was not words — it was this lance thrown through the dark. Whatever it struck became law. Three unspeakable laws are still buried at its first impact point.' },
  { profiles: ['HOLY'], name: 'The Verdant Witness', file: 'gift-assets/The_Verdant_Witness.webp', lore: 'The eye on its crown cannot close. It has watched every death the scythe has caused and recorded each one in a language no living being can read. It is almost out of room.' },
  // ── CREEPY ──────────────────────────────────────────────────
  { profiles: ['CREEPY'], name: "The Warden's Verdict", file: 'gift-assets/Celestial_Mace_Agony_Chamber.webp', lore: 'Every spike contains the compressed suffering of a soul it has judged. When swung, the screams become audible. Witnesses have confessed to crimes they had not yet committed.' },
  { profiles: ['CREEPY'], name: 'Soulrender', file: 'gift-assets/Celestial_Reaper_Scythe_Necropolis.webp', lore: 'It does not reap grain. It reaps what remains after death — the memories, the love, the regrets. Those taken by it leave nothing behind. Not even grief.' },
  { profiles: ['CREEPY'], name: 'Atraxis, the Rift-Born', file: 'gift-assets/Cursed_Celestial_Sword_Void.webp', lore: 'It was a holy blade until it drank from the void once and could not stop. The divine script on its edge now reads as a warning in the language of things that have ended.' },
  { profiles: ['CREEPY'], name: 'Ignar, the Consumed', file: 'gift-assets/Ignar_the_Consumed.webp', lore: 'The face in the blade is not a decoration — it is the last wielder, fused in after refusing to put it down. They are still aware. They are not unhappy about it.' },
  { profiles: ['CREEPY'], name: 'The All-Seeing Root', file: 'gift-assets/Ocular_Necromantic_Staff_Bio_Horror.webp', lore: 'The eye is still alive. It belonged to a necromancer who wanted to see death from the inside. The eye saw. The rest of the necromancer is still screaming somewhere in the wood.' },
  { profiles: ['CREEPY'], name: "The Mourner's Arc", file: 'gift-assets/Phantom_Bow_Haunted_Archery.webp', lore: "Its arrows pass through everything except what they are meant to hit. It was built by someone who could not let go. It has never missed what it loves, and it has loved many things that no longer exist." },
  { profiles: ['CREEPY'], name: 'The Resonant Harvest', file: 'gift-assets/Soul_Harvest_Scythe_Anime_Technomagic.webp', lore: "Built to harvest souls at industrial efficiency, it doesn't wait for death — it simply unbinds the soul and moves on. The bodies left behind continue living. They report no complaints. They report nothing." },
  { profiles: ['CREEPY'], name: 'The Attendant', file: 'gift-assets/The_Attendant.webp', lore: 'It was the suit of a god who attended every funeral. When the god died, no one attended theirs — no one was left. The suit has been searching ever since for a death worthy of its presence.' },
  { profiles: ['CREEPY'], name: 'The Bleeding Throne', file: 'gift-assets/The_Bleeding_Throne.webp', lore: "It was not wielded — it was worshipped. The cult believed the eye at its centre was a god. They were close. It was a god's wound, and it has been weeping fire ever since." },
  { profiles: ['CREEPY'], name: 'The Omnichip', file: 'gift-assets/brain-chip.webp', lore: 'Implanted by the first god who sought to think faster than fate. It worked. They thought of everything — including their own end. They thought of it first.' },
  // ── BADASS ──────────────────────────────────────────────────
  { profiles: ['BADASS'], name: 'Frostcleave', file: 'gift-assets/Axe_Of_Frozen_Nordic_Magic.webp', lore: 'Forged from a glacier that had never once thawed, its blade cuts not just flesh but warmth itself. Three kingdoms went cold on the day it was first swung.' },
  { profiles: ['BADASS'], name: 'Gorethis, the Hungering Maw', file: 'gift-assets/Bio_Horror_Celestial_Hammer.webp', lore: 'It was once a hammer. Then it began to grow. Every wound it deals is absorbed into its mass — bone, memory, intent. It has not stopped growing since it was first swung.' },
  { profiles: ['BADASS'], name: 'The Observatory', file: 'gift-assets/Cosmic_Arcane_Staff.webp', lore: 'Its orb contains not a galaxy but the memory of one — a universe that ended. Those who stare into it begin to understand why.' },
  { profiles: ['BADASS'], name: 'The First Harvest', file: 'gift-assets/Cosmic_Creation_Scythe.webp', lore: 'Before stars could be born, something had to cut the dark. This scythe made the first incision. The nebulae it left behind are still fertile with consequence.' },
  { profiles: ['BADASS'], name: 'The Gravity Absolute', file: 'gift-assets/Cosmic_Gravity_Hammer_Anime.webp', lore: "It doesn't strike — it pulls everything toward a single point of impact. The first time it was swung it created a crater where a mountain used to be. The mountain is still falling inward." },
  { profiles: ['BADASS'], name: 'The Entropy Codex', file: 'gift-assets/Entropy_Orb_Cosmic_Library.webp', lore: 'It contains every law of the universe, rewritten once. The original laws still exist — but they obey the orb now, not the other way around.' },
  { profiles: ['BADASS'], name: 'The Infinite Rings', file: 'gift-assets/Mystic_Chakrams_Temple_Spin.webp', lore: 'Once thrown, they never truly stop — only return to rest. The trails they leave in the air remain visible to those who are about to die.' },
  { profiles: ['BADASS'], name: 'The Primordial Hour', file: 'gift-assets/Primordial_Temporal_Staff.webp', lore: "It doesn't stop time — it ages it. One touch and a moment stretches into centuries for those inside it. Several civilisations have ended in what appeared to bystanders as a single afternoon." },
  { profiles: ['BADASS'], name: 'The Nexus Draw', file: 'gift-assets/Primordial_Void_Bow_Nexus.webp', lore: 'Its bowstring is a thread of void pulled between two points that should not touch. Every arrow creates a permanent connection between archer and target — a connection that outlasts the wound by lifetimes.' },
  { profiles: ['BADASS'], name: 'Godsplitter', file: 'gift-assets/Storm_Hammer_Divine_Might.webp', lore: 'The mountain it rests on was created by its first swing. Three peaks in the range were created by the second. It has never needed a third.' },
  { profiles: ['BADASS'], name: "The Arbiter's Face", file: 'gift-assets/The_Arbiters_Face.webp', lore: "It shows the wearer every person's true name written across their skin. Those who wear it too long forget which face is theirs. Two have chosen to keep wearing it anyway." },
  { profiles: ['BADASS'], name: 'The Endless Grind', file: 'gift-assets/The_Endless_Grind.webp', lore: "They look cheerful. They have only two settings: running toward something, or running from it. The last person who put them on has been running for eleven years. They have never looked happier." },
  { profiles: ['BADASS'], name: 'The Long Judgment', file: 'gift-assets/The_Long_Judgment.webp', lore: 'It has no range. Every shot arrives at exactly the right moment — even if that moment is centuries ahead. Those fated to fall by it have already been marked.' },
  { profiles: ['BADASS'], name: 'The Unending Stride', file: 'gift-assets/The_Unending_Stride.webp', lore: 'Whoever wears them cannot stop moving. They have carried six different wearers across five different worlds. None of the wearers chose to stop.' }
];
