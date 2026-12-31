/* Exercise library: instructions, muscles, tempo, breathing, mistakes, alternatives. British English. */
(function (root) {
  'use strict';
  const X = {};
  const T = (e, p, c, txt) => ({ e, p, c, txt });
  const HOLD = (txt) => ({ hold: true, txt: txt || 'Hold steadily, breathing normally' });
  function E(id, o) { X[id] = Object.assign({ id, equip: ['None'], mode: 'reps', perSide: false, diff: 1, stress: [] }, o); }
  function V(id, base, o) { X[id] = Object.assign({}, X[base], { id, base }, o); }

  const MUSCLES = {
    chest: 'Chest (pectorals)', shoulders: 'Shoulders (deltoids)', triceps: 'Triceps', upperback: 'Upper back (traps & rhomboids)', lats: 'Lats',
    biceps: 'Biceps', forearms: 'Forearms', grip: 'Grip', quads: 'Quadriceps', hamstrings: 'Hamstrings', glutes: 'Glutes', gluteMed: 'Hip abductors (glute medius)',
    calves: 'Calves', achilles: 'Achilles tendon', tibialis: 'Shins (tibialis anterior)', abs: 'Abdominals', obliques: 'Obliques', core: 'Core stability',
    lowerback: 'Lower back', hipflexors: 'Hip flexors', serratus: 'Serratus anterior', reardelts: 'Rear shoulders', traps: 'Trapezius', adductors: 'Inner thigh (adductors)', neck: 'Neck'
  };
  const GROUPS = {
    'Chest': ['chest'], 'Shoulders': ['shoulders', 'reardelts', 'serratus'], 'Triceps': ['triceps'], 'Upper back': ['upperback', 'traps', 'reardelts'], 'Lats': ['lats'],
    'Biceps': ['biceps'], 'Forearms & grip': ['forearms', 'grip'], 'Quadriceps': ['quads'], 'Hamstrings': ['hamstrings'], 'Glutes': ['glutes', 'gluteMed'],
    'Calves & shins': ['calves', 'achilles', 'tibialis'], 'Abdominals': ['abs'], 'Obliques': ['obliques'], 'Core stability': ['core', 'lowerback'], 'Hips': ['hipflexors', 'gluteMed', 'adductors']
  };

  // ================= PUSH =================
  E('pushup', {
    name: 'Push-up', type: 'Strength', pattern: 'Push', diff: 3, muscles: { p: ['chest', 'triceps'], s: ['shoulders', 'core', 'serratus'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['wrist', 'shoulder'],
    breathe: 'Breathe in as you lower; breathe out as you press the floor away.',
    steps: ['Hands on the floor slightly wider than your shoulders, fingers spread, wrists under shoulders.', 'Walk your feet back so your body forms a straight line from head to heels. Squeeze your bottom and brace your stomach.', 'Bend your elbows to lower your chest towards the floor, elbows angled about 45° from your body.', 'Stop when your chest is roughly a fist-height from the floor.', 'Press the floor away to straighten your arms, keeping the straight body line.'],
    cues: ['Body moves as one plank', 'Elbows back at 45°, not flared out', 'Neck long, eyes on the floor just ahead of your hands'],
    mistakes: ['Hips sagging or piking up', 'Elbows flaring out to the sides (shoulder strain)', 'Only lowering halfway', 'Head dropping towards the floor first'],
    rec: '2–3 sets of 5–10 controlled reps, stopping with 1–3 reps in reserve'
  });
  E('wall_pushup', {
    name: 'Wall push-up', type: 'Strength', pattern: 'Push', diff: 1, equip: ['Wall'], muscles: { p: ['chest', 'triceps'], s: ['shoulders', 'core'] },
    tempo: T(2, 0, 1, '2 s in · no pause · 1 s out'), stress: ['wrist', 'shoulder'],
    breathe: 'Breathe in as you lean towards the wall; breathe out as you push away.',
    steps: ['Stand about an arm’s length from a wall, feet hip-width apart.', 'Place your hands on the wall at shoulder height, slightly wider than your shoulders.', 'Keep your body straight from head to heels and bend your elbows to bring your chest towards the wall.', 'Push the wall away until your arms are straight.'],
    cues: ['Straight line head to heels', 'Elbows angled back', 'Move further from the wall to make it harder'],
    mistakes: ['Bending at the hips instead of the elbows', 'Standing too close (too little range)', 'Shrugging shoulders up to the ears'],
    rec: '2–3 sets of 10–15 reps'
  });
  E('incline_pushup', {
    name: 'Incline push-up (stairs or worktop)', type: 'Strength', pattern: 'Push', diff: 2, equip: ['Stairs or kitchen worktop'], muscles: { p: ['chest', 'triceps'], s: ['shoulders', 'core', 'serratus'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['wrist', 'shoulder'],
    breathe: 'Breathe in on the way down; breathe out as you push up.',
    steps: ['Place your hands on a fixed, stable surface – a stair (higher step = easier) or a kitchen worktop. Never use a chair or table that could slide or tip.', 'Hands slightly wider than your shoulders; walk your feet back until your body is straight.', 'Lower your chest to the edge of the step under control.', 'Push back up to straight arms.'],
    cues: ['The lower the step, the harder it gets', 'Squeeze bottom and stomach', 'Elbows at about 45°'],
    mistakes: ['Using a surface that moves', 'Hips sagging', 'Partial range'],
    safety: 'Only use stairs or a fixed worktop. Check your hands cannot slip.',
    rec: '2–3 sets of 8–15 reps'
  });
  E('knee_pushup', {
    name: 'Knee push-up', type: 'Strength', pattern: 'Push', diff: 2, muscles: { p: ['chest', 'triceps'], s: ['shoulders', 'core'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['wrist', 'shoulder', 'knee'],
    breathe: 'Breathe in as you lower; breathe out as you press up.',
    steps: ['Kneel on a soft surface, hands on the floor slightly wider than your shoulders.', 'Walk your hands forward until your body is a straight line from knees to head.', 'Lower your chest towards the floor with elbows angled back.', 'Press back up, keeping hips in line.'],
    cues: ['Knees to head in one line', 'Fold a towel under your knees for comfort'],
    mistakes: ['Hips bent (bottom in the air)', 'Hands too far forward', 'Head poking forward'],
    rec: '2–3 sets of 6–12 reps'
  });
  V('tempo_pushup', 'pushup', { name: 'Tempo push-up (3-second lowering)', diff: 3, tempo: T(3, 1, 1, '3 s down · 1 s pause · 1 s up'),
    steps: ['Set up exactly as for a push-up.', 'Lower for a slow count of three, keeping your body straight.', 'Pause for one second just above the floor without resting.', 'Press back up in one second.'],
    mistakes: ['Rushing the lowering phase', 'Resting on the floor at the bottom', 'Holding your breath'], rec: '2–3 sets of 4–8 reps' });
  V('decline_pushup', 'pushup', { name: 'Decline push-up (feet on bottom stair)', diff: 4, equip: ['Stairs'], muscles: { p: ['chest', 'shoulders', 'triceps'], s: ['core', 'serratus'] },
    steps: ['Place your toes on the bottom stair and hands on the floor slightly wider than your shoulders.', 'Brace so your body is straight from head to heels.', 'Lower your chest towards the floor under control.', 'Push back to straight arms.'],
    mistakes: ['Hips sagging (harder to control with feet raised)', 'Elbows flaring', 'Feet too high too soon'], rec: '2–3 sets of 4–8 reps' });
  // close grip
  E('cg_pushup', {
    name: 'Close-grip push-up', type: 'Strength', pattern: 'Push', diff: 4, muscles: { p: ['triceps', 'chest'], s: ['shoulders', 'core'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['wrist', 'elbow', 'shoulder'],
    breathe: 'Breathe in as you lower; breathe out as you push.',
    steps: ['Hands under your lower chest, about a hand-width apart (thumbs roughly 10 cm apart).', 'Body straight from head to heels.', 'Lower while keeping your elbows tucked close to your ribs, pointing backwards.', 'Push back to straight arms.'],
    cues: ['Elbows brush your sides', 'Hands under chest, not face'],
    mistakes: ['Elbows flaring out', 'Hands touching in a diamond (too narrow for beginners, wrist strain)', 'Short range'],
    rec: '2–3 sets of 3–8 reps'
  });
  V('cg_incline', 'cg_pushup', { name: 'Close-grip incline push-up', diff: 2, equip: ['Stairs or kitchen worktop'],
    steps: ['Hands on a stair or fixed worktop, about a hand-width apart, under your chest.', 'Walk your feet back until your body is straight.', 'Lower with elbows tucked close to your sides.', 'Push back up.'], rec: '2–3 sets of 8–12 reps',
    safety: 'Only use stairs or a fixed worktop.' });
  V('cg_knee', 'cg_pushup', { name: 'Close-grip knee push-up', diff: 3, stress: ['wrist', 'elbow', 'knee'],
    steps: ['Kneel with hands under your chest about a hand-width apart.', 'Walk your hands forward so knees, hips and head are in line.', 'Lower with elbows tucked back.', 'Push back up.'], rec: '2–3 sets of 5–10 reps' });
  // pike
  E('pike_pushup', {
    name: 'Pike push-up', type: 'Strength', pattern: 'Push', diff: 3, muscles: { p: ['shoulders', 'triceps'], s: ['chest', 'traps', 'core'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['wrist', 'shoulder'],
    breathe: 'Breathe in as you lower your head; breathe out as you press up.',
    steps: ['Start in a push-up position, then walk your feet in and lift your hips high to make an upside-down V.', 'Hands shoulder-width apart, arms straight, head between your arms.', 'Bend your elbows to lower the top of your head towards a spot just in front of your hands.', 'Press back up to straight arms, keeping your hips high.'],
    cues: ['Hips stay high', 'Head travels forward of the hands, making a triangle', 'Bend knees slightly if your hamstrings are tight'],
    mistakes: ['Turning it into a normal push-up by dropping the hips', 'Head hitting the floor – control the depth', 'Elbows flaring wide'],
    rec: '2–3 sets of 4–8 reps'
  });
  V('pike_incline', 'pike_pushup', { name: 'Incline pike push-up (hands on bottom stair)', diff: 2, equip: ['Stairs'],
    steps: ['Hands on the bottom stair, shoulder-width apart.', 'Walk your feet in and lift your hips high.', 'Bend your elbows to lower your head towards the step.', 'Press back up.'], rec: '2–3 sets of 5–10 reps' });
  V('pike_elevated', 'pike_pushup', { name: 'Elevated pike push-up (feet on bottom stair)', diff: 4, equip: ['Stairs'],
    steps: ['Feet on the bottom stair, hands on the floor, hips high so your back is close to vertical.', 'Lower your head in front of your hands under control.', 'Press back up.'], rec: '2–3 sets of 3–6 reps' });
  E('plank_taps', {
    name: 'Plank shoulder taps', type: 'Core', pattern: 'Core', diff: 3, mode: 'time', muscles: { p: ['core', 'shoulders'], s: ['obliques', 'chest', 'triceps'] },
    tempo: HOLD('Slow alternating taps, about one every 2 seconds'), stress: ['wrist', 'shoulder'],
    breathe: 'Breathe steadily; exhale gently on each tap.',
    steps: ['Start in a high plank: hands under shoulders, feet hip-width or wider, body straight.', 'Shift weight slightly and lift one hand to tap the opposite shoulder.', 'Place it back and repeat with the other hand.', 'Keep hips level and still throughout.'],
    cues: ['Hips don’t rock', 'Wider feet = easier'],
    mistakes: ['Swaying hips side to side', 'Rushing the taps', 'Letting hips sag'],
    rec: '2–3 sets of 20–40 s'
  });
  // ================= PULL / UPPER BACK =================
  E('ytw', {
    name: 'Prone Y-T-W raise', type: 'Strength', pattern: 'Pull', diff: 1, muscles: { p: ['upperback', 'reardelts'], s: ['traps', 'lowerback'] },
    tempo: T(1, 1, 1, '1 s lift · 1 s hold · 1 s lower (each letter)'), repMult: 3, stress: ['shoulder'],
    breathe: 'Breathe out as you lift; breathe in as you lower.',
    steps: ['Lie face down, forehead resting on a folded towel, legs straight.', 'Y: arms overhead in a Y, thumbs pointing up. Squeeze your shoulder blades back and down and lift your arms a few centimetres. Lower.', 'T: arms straight out to the sides, thumbs up. Lift and lower the same way.', 'W: elbows bent and tucked towards your ribs, hands near your head. Squeeze your elbows back and lift. Lower.', 'One rep = one Y, one T and one W.'],
    cues: ['Small lift, big squeeze', 'Thumbs up', 'Keep your forehead down – don’t crane your neck'],
    mistakes: ['Lifting the chest to cheat', 'Shrugging up to the ears', 'Swinging the arms'],
    rec: '2–3 sets of 4–8 rounds'
  });
  V('ytw_hold', 'ytw', { name: 'Prone Y-T-W raise with 3-second holds', diff: 2, tempo: T(1, 3, 1, '1 s lift · 3 s hold · 1 s lower (each letter)'), rec: '2–3 sets of 2–4 rounds' });
  E('snow_angel', {
    name: 'Reverse snow angel', type: 'Strength', pattern: 'Pull', diff: 1, muscles: { p: ['upperback', 'reardelts'], s: ['lats', 'traps', 'lowerback'] },
    tempo: T(2, 0, 2, '2 s sweep up · 2 s sweep down'), stress: ['shoulder'],
    breathe: 'Breathe in as your arms sweep overhead; breathe out as they return.',
    steps: ['Lie face down, forehead on a folded towel, arms by your sides, palms down.', 'Lift your hands a few centimetres off the floor and squeeze your shoulder blades together.', 'Keeping arms straight and hovering, sweep them out wide and overhead in a big arc, like a snow angel.', 'Sweep back down to your sides. Keep your hands off the floor the whole time.'],
    cues: ['Hover, don’t touch', 'Shoulders away from ears', 'Go only as far overhead as is comfortable'],
    mistakes: ['Arching the lower back to lift higher', 'Bending the elbows', 'Moving too fast'],
    rec: '2–3 sets of 6–10 reps'
  });
  V('snow_angel_pause', 'snow_angel', { name: 'Reverse snow angel with pauses', diff: 2, tempo: T(2, 1, 2, '2 s up · 1 s pause overhead · 2 s down'), rec: '2–3 sets of 5–10 reps' });
  E('towel_pulldown', {
    name: 'Prone towel pulldown', type: 'Strength', pattern: 'Pull', diff: 1, equip: ['Towel'], muscles: { p: ['lats', 'upperback'], s: ['reardelts', 'biceps', 'lowerback'] },
    tempo: T(2, 1, 1, '1 s pull · 1 s squeeze · 2 s return'), stress: ['shoulder'],
    breathe: 'Breathe out as you pull; breathe in as you reach.',
    steps: ['Lie face down holding a towel overhead, hands wider than shoulders, arms straight.', 'Pull the towel tight as if trying to rip it apart and lift your arms slightly.', 'Pull your elbows down towards your ribs, bringing the towel behind your head.', 'Squeeze, then reach back overhead with control.'],
    cues: ['Keep the towel tight', 'Think “elbows into back pockets”', 'No-bar alternative to hangs and pull-ups'],
    mistakes: ['Letting the towel go slack', 'Lifting the chest high', 'Shrugging'],
    rec: '2–3 sets of 8–12 reps'
  });
  E('dead_hang', {
    name: 'Dead hang', type: 'Pull-up skill', pattern: 'Pull', diff: 2, mode: 'time', equip: ['Pull-up bar'], muscles: { p: ['grip', 'lats'], s: ['forearms', 'shoulders', 'core'] },
    tempo: HOLD('Hold steadily, breathing normally'), stress: ['shoulder', 'elbow', 'wrist'],
    breathe: 'Breathe slowly and steadily – never hold your breath.',
    steps: ['Check the bar is secure (see bar safety). Grip it overhand, hands just wider than shoulders, thumbs wrapped round.', 'With a doorway bar you will need to bend your knees so your feet leave the floor – lift them off gently, don’t jump.', 'Hang with straight arms and relaxed but not collapsed shoulders. Keep a light brace in your stomach.', 'Before your grip gives out, put your feet back down under control.'],
    cues: ['Lower slowly at the end – never drop', 'Stop with a few seconds in reserve'],
    mistakes: ['Jumping or kipping onto the bar', 'Hanging until the grip fails suddenly', 'Swinging'],
    safety: 'Load the bar gradually every session. If your shoulders or elbows hurt (not just tired grip), stop.',
    rec: '2–3 holds of 10–30 s'
  });
  V('hang_supported', 'dead_hang', { name: 'Supported dead hang (feet on floor)', diff: 1, muscles: { p: ['grip'], s: ['lats', 'forearms', 'shoulders'] },
    steps: ['Check the bar is secure. Grip it overhand, hands just wider than shoulders.', 'Keep your feet on the floor and bend your knees so your arms straighten and take part of your weight.', 'Let your legs take as much weight as needed – use less leg support as you get stronger.', 'Hold, then stand up to release.'],
    rec: '2–3 holds of 20–30 s', mistakes: ['Letting the legs do all the work', 'Shrugging shoulders hard', 'Holding your breath'] });
  V('active_hang', 'dead_hang', { name: 'Active hang', diff: 2, muscles: { p: ['lats', 'grip'], s: ['upperback', 'forearms', 'core'] },
    steps: ['Hang from the bar with straight arms (knees bent so your feet are off the floor).', 'Without bending your elbows, pull your shoulders down away from your ears and slightly back – your body will rise a few centimetres.', 'Hold this “active” position.', 'Put your feet down before your grip fails.'],
    cues: ['Shoulders down, chest up', 'Elbows stay straight'], mistakes: ['Bending the elbows', 'Relaxing back into a shrug', 'Swinging'], rec: '2–3 holds of 10–20 s' });
  E('scap_pullup', {
    name: 'Scapular pull-up', type: 'Pull-up skill', pattern: 'Pull', diff: 2, equip: ['Pull-up bar'], muscles: { p: ['lats', 'upperback'], s: ['grip', 'traps', 'core'] },
    tempo: T(2, 1, 1, '1 s up · 1 s hold · 2 s down'), stress: ['shoulder', 'elbow'],
    breathe: 'Breathe out as you pull the shoulders down; breathe in as you return.',
    steps: ['Hang from the bar with straight arms, feet off the floor (knees bent).', 'Keeping elbows straight, pull your shoulder blades down and back so your body rises a few centimetres.', 'Hold for one second.', 'Slowly return to the relaxed hang. That is one rep.'],
    cues: ['It’s a small movement', 'Elbows never bend'],
    mistakes: ['Bending the arms to cheat', 'Jerking or swinging', 'Dropping quickly into the bottom'],
    rec: '2–3 sets of 5–10 reps'
  });
  E('assisted_chinup', {
    name: 'Chair-assisted chin-up', type: 'Pull-up skill', pattern: 'Pull', diff: 3, equip: ['Pull-up bar', 'Sturdy chair or step'], muscles: { p: ['lats', 'biceps'], s: ['upperback', 'grip', 'forearms', 'core'] },
    tempo: T(2, 1, 1, '1 s up · 1 s hold · 2 s down'), stress: ['shoulder', 'elbow'],
    breathe: 'Breathe out as you pull up; breathe in as you lower.',
    steps: ['Place a sturdy, non-folding, non-wheeled chair (or a solid step) directly under the bar on a non-slip floor.', 'Grip the bar underhand (palms facing you), shoulder-width apart. Put one foot on the chair, the other hanging.', 'Pull your chest towards the bar, pushing through the foot on the chair only as much as you need.', 'Get your chin over the bar, then lower slowly to straight arms.'],
    cues: ['Arms do most of the work; the leg just helps', 'Use less leg push as you get stronger', 'If your bar is low enough, keep both feet on the floor behind you instead of using a chair'],
    mistakes: ['Pushing mostly with the leg', 'Using a wobbly or wheeled chair', 'Dropping down fast'],
    safety: 'Chair must be stable and directly beneath you. Step down carefully – never jump off.',
    rec: '2–3 sets of 4–8 reps'
  });
  V('assisted_pullup', 'assisted_chinup', { name: 'Chair-assisted pull-up', diff: 3, muscles: { p: ['lats', 'upperback'], s: ['biceps', 'grip', 'forearms', 'core'] },
    steps: ['Set up a sturdy chair under the bar as for assisted chin-ups.', 'Grip the bar overhand (palms away), a little wider than your shoulders. One foot on the chair.', 'Pull your chest towards the bar, using the leg only as needed.', 'Chin over the bar, then lower slowly.'], rec: '2–3 sets of 3–6 reps' });
  E('flexed_hang', {
    name: 'Flexed-arm hang (top hold)', type: 'Pull-up skill', pattern: 'Pull', diff: 3, mode: 'time', equip: ['Pull-up bar', 'Sturdy chair or step'], muscles: { p: ['lats', 'biceps'], s: ['grip', 'forearms', 'upperback', 'core'] },
    tempo: HOLD('Hold the top position, breathing steadily'), stress: ['shoulder', 'elbow'],
    breathe: 'Short, steady breaths – don’t hold your breath.',
    steps: ['Stand on a sturdy chair under the bar. Grip underhand (palms facing you), shoulder-width apart.', 'Step up so your chin is just above the bar and your elbows are fully bent.', 'Lift your feet off the chair and hold the top position.', 'When you start to sink, put your feet back on the chair or lower slowly to a hang.'],
    cues: ['Chest to bar, shoulders down', 'Squeeze the bar hard'], mistakes: ['Craning the neck to get the chin over', 'Kicking legs', 'Holding until you collapse'],
    safety: 'Use a stable chair; always have a controlled way down.',
    rec: '2–3 holds of 5–15 s'
  });
  V('iso_hold_90', 'flexed_hang', { name: 'Isometric chin-up hold (elbows at 90°)', diff: 4,
    steps: ['From the top of a chin-up (step up from a chair), lower slowly until your elbows are at about 90°.', 'Hold that position as steadily as you can.', 'Lower slowly to a hang or return your feet to the chair.'], rec: '2–3 holds of 5–10 s' });
  E('negative_chinup', {
    name: 'Negative chin-up (slow lowering)', type: 'Pull-up skill', pattern: 'Pull', diff: 4, equip: ['Pull-up bar', 'Sturdy chair or step'], muscles: { p: ['lats', 'biceps'], s: ['upperback', 'grip', 'forearms', 'core'] },
    tempo: T(5, 0, 0, '3–5 s lowering · step back up'), stress: ['shoulder', 'elbow'],
    breathe: 'Breathe out slowly as you lower; breathe in as you reset.',
    steps: ['Stand on a sturdy chair under the bar and grip underhand (palms facing you).', 'Step up to the top position: chin over the bar, elbows fully bent.', 'Lift your feet and lower yourself as slowly and evenly as you can, aiming for 3–5 seconds, until your arms are straight.', 'Put your feet down, step back onto the chair and reset. Rest between reps.'],
    cues: ['Fight gravity the whole way', 'Even speed – no sudden drop at the bottom'],
    mistakes: ['Dropping quickly through the bottom half', 'Jumping up to the top (stress on the bar)', 'Doing too many – negatives cause soreness'],
    safety: 'Negatives are demanding: stick to the prescribed reps, especially at first.',
    rec: '2–3 sets of 2–3 reps'
  });
  V('negative_pullup', 'negative_chinup', { name: 'Negative pull-up (slow lowering)', diff: 4, muscles: { p: ['lats', 'upperback'], s: ['biceps', 'grip', 'forearms', 'core'] }, tempo: T(6, 0, 0, '5–8 s lowering · step back up'),
    steps: ['Stand on a sturdy chair under the bar and grip overhand (palms away), a little wider than your shoulders.', 'Step up so your chin is over the bar.', 'Lift your feet and lower yourself for 5–8 seconds until your arms are straight.', 'Feet down, step up, reset.'], rec: '2–3 sets of 2–3 reps' });
  E('pullup', {
    name: 'Pull-up (unassisted attempt)', type: 'Pull-up skill', pattern: 'Pull', diff: 5, equip: ['Pull-up bar'], muscles: { p: ['lats', 'upperback'], s: ['biceps', 'grip', 'forearms', 'core'] },
    tempo: T(3, 0, 1, 'Pull up · 3 s lowering'), stress: ['shoulder', 'elbow'],
    breathe: 'Breathe out as you pull; breathe in at the top or as you lower.',
    steps: ['Warm up first, including a few scapular pull-ups.', 'Hang with straight arms, overhand grip slightly wider than shoulders, knees bent if needed.', 'Pull your shoulders down, then drive your elbows down towards your ribs to pull your chin over the bar.', 'Lower slowly to straight arms.', 'Attempts only: 1–3 tries with 2–3 minutes’ rest. If you can’t complete it, do a slow negative instead.'],
    cues: ['Chest to the bar', 'No kipping or swinging'],
    mistakes: ['Kicking or swinging (dangerous on doorway bars)', 'Half reps', 'Repeated maximal attempts when tired'],
    rec: '1–3 attempts when fresh'
  });
  // ================= LEGS =================
  E('squat', {
    name: 'Bodyweight squat', type: 'Strength', pattern: 'Squat', diff: 2, muscles: { p: ['quads', 'glutes'], s: ['hamstrings', 'adductors', 'core', 'calves'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['knee', 'hip'],
    breathe: 'Breathe in as you lower; breathe out as you stand.',
    steps: ['Stand with feet shoulder-width apart, toes turned out slightly.', 'Reach your arms forward for balance, brace your stomach.', 'Sit your hips back and down, letting your knees travel forward in line with your toes.', 'Lower until your thighs are about parallel to the floor (or as deep as you can with good form).', 'Push through your whole foot to stand tall.'],
    cues: ['Knees track over toes', 'Heels stay down', 'Chest proud'],
    mistakes: ['Knees caving inwards', 'Heels lifting', 'Rounding the lower back at the bottom', 'Dropping fast'],
    rec: '2–3 sets of 10–15 reps'
  });
  E('box_squat', {
    name: 'Box squat to chair', type: 'Strength', pattern: 'Squat', diff: 1, equip: ['Sturdy chair'], muscles: { p: ['quads', 'glutes'], s: ['hamstrings', 'core'] },
    tempo: T(2, 1, 1, '2 s down · light touch · 1 s up'), stress: ['knee', 'hip'],
    breathe: 'Breathe in as you sit back; breathe out as you stand.',
    steps: ['Stand in front of a sturdy chair, feet shoulder-width apart.', 'Reach your arms forward and sit your hips back slowly.', 'Lightly touch the seat with your bottom – don’t sit down and relax.', 'Drive through your feet to stand tall.'],
    cues: ['Touch and go', 'Use a lower seat to progress'], mistakes: ['Plonking down onto the chair', 'Rocking forward to stand', 'Knees caving in'],
    rec: '2–3 sets of 8–12 reps'
  });
  V('tempo_squat', 'squat', { name: 'Tempo squat (3-second lowering)', diff: 3, tempo: T(3, 1, 1, '3 s down · 1 s pause · 1 s up'), rec: '2–3 sets of 8–12 reps',
    steps: ['Set up as for a bodyweight squat.', 'Lower for a slow count of three.', 'Pause for one second at the bottom, staying tight.', 'Stand up in one second.'] });
  V('pause_squat', 'squat', { name: 'Pause squat (2-second hold)', diff: 3, tempo: T(2, 2, 1, '2 s down · 2 s hold · 1 s up'), rec: '2–3 sets of 8–12 reps',
    steps: ['Set up as for a bodyweight squat.', 'Lower under control to your deepest good position.', 'Hold still for two seconds – don’t bounce.', 'Drive up to standing.'] });
  E('split_squat', {
    name: 'Split squat', type: 'Strength', pattern: 'Lunge', diff: 2, perSide: true, muscles: { p: ['quads', 'glutes'], s: ['hamstrings', 'adductors', 'calves', 'core'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['knee', 'hip'],
    breathe: 'Breathe in as you lower; breathe out as you rise.',
    steps: ['Take a long step forward into a split stance, back heel lifted, feet hip-width apart (like on train tracks, not a tightrope).', 'Keep your torso upright and hands on hips.', 'Lower straight down until your back knee hovers just above the floor.', 'Push through your front foot to rise. Complete all reps, then switch legs.'],
    cues: ['Straight down, straight up', 'Front knee over the middle of the foot'],
    mistakes: ['Stance too narrow (wobbling)', 'Front heel lifting', 'Slamming the back knee down'],
    rec: '2–3 sets of 6–10 per leg'
  });
  V('split_squat_supported', 'split_squat', { name: 'Supported split squat', diff: 1, equip: ['Door frame or wall'],
    steps: ['Stand in a split stance next to or in front of a door frame or wall.', 'Hold it lightly with one hand for balance.', 'Lower straight down until your back knee is just above the floor.', 'Push through the front foot to rise. Complete all reps, then switch legs.'],
    cues: ['Use the support for balance only', 'Shorten the range if needed'], rec: '2–3 sets of 6–10 per leg' });
  E('reverse_lunge', {
    name: 'Reverse lunge', type: 'Strength', pattern: 'Lunge', diff: 3, perSide: true, muscles: { p: ['quads', 'glutes'], s: ['hamstrings', 'adductors', 'calves', 'core'] },
    tempo: T(2, 0, 1, 'Step back · 2 s down · 1 s up'), stress: ['knee', 'hip'],
    breathe: 'Breathe in as you step back and lower; breathe out as you return.',
    steps: ['Stand tall, feet hip-width apart, hands on hips.', 'Step one foot back and lower until both knees are bent and the back knee hovers above the floor.', 'Keep most of your weight on the front foot.', 'Push through the front heel to bring the back foot in and stand tall. Alternate or complete one side at a time.'],
    cues: ['Big step back', 'Front shin fairly upright'], mistakes: ['Short step causing the front knee to shoot forward', 'Leaning heavily forward', 'Losing balance – hold a wall'],
    rec: '2–3 sets of 6–10 per leg'
  });
  V('rfess', 'split_squat', { name: 'Rear-foot-elevated split squat (bottom stair)', diff: 4, equip: ['Stairs'],
    steps: ['Stand with your back to the stairs and place the toes of your back foot on the bottom step.', 'Step the front foot forward so you can lower without your front knee going far past your toes.', 'Lower until your back knee nearly touches the floor.', 'Drive up through the front foot. Complete all reps, then switch.'],
    mistakes: ['Front foot too close to the step', 'Bouncing the back knee', 'Using a high step too soon'], rec: '2–3 sets of 5–8 per leg' });
  E('hip_hinge', {
    name: 'Bodyweight hip hinge (good morning)', type: 'Strength', pattern: 'Hinge', diff: 1, muscles: { p: ['hamstrings', 'glutes'], s: ['lowerback', 'core'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['back'],
    breathe: 'Breathe in as you hinge; breathe out as you stand.',
    steps: ['Stand with feet hip-width apart, knees softly bent.', 'Keeping your back flat, push your hips backwards as if closing a car door with your bottom.', 'Let your chest tip forward until you feel a stretch in the back of your thighs (around 45–60°).', 'Squeeze your glutes to bring your hips forward and stand tall.'],
    cues: ['Hips go back, not down', 'Flat back, long neck'], mistakes: ['Rounding the lower back', 'Bending the knees into a squat', 'Over-arching at the top'],
    rec: '2–3 sets of 10–12 reps'
  });
  E('ham_walkout', {
    name: 'Hamstring walkout', type: 'Strength', pattern: 'Hinge', diff: 2, muscles: { p: ['hamstrings', 'glutes'], s: ['calves', 'core', 'lowerback'] },
    tempo: T(3, 0, 3, '3 s walking out · 3 s walking in'), stress: ['back', 'knee'],
    breathe: 'Breathe steadily throughout; don’t hold your breath.',
    steps: ['Lie on your back, knees bent, feet flat, and lift your hips into a glute bridge.', 'Keeping your hips up, take small steps with your heels away from you until your legs are almost straight.', 'Walk your heels back in with small steps, still keeping hips up.', 'Lower your hips to finish one rep.'],
    cues: ['Small heel steps', 'Hips stay high as long as you can'], mistakes: ['Hips dropping as you walk out', 'Big steps', 'Cramping – shorten the distance and shake it out'],
    rec: '2–3 sets of 5–8 reps'
  });
  E('sl_rdl', {
    name: 'Single-leg Romanian deadlift', type: 'Strength', pattern: 'Hinge', diff: 3, perSide: true, muscles: { p: ['hamstrings', 'glutes'], s: ['gluteMed', 'core', 'lowerback', 'calves'] },
    tempo: T(2, 0, 1, '2 s down · no pause · 1 s up'), stress: ['back', 'ankle'],
    breathe: 'Breathe in as you hinge; breathe out as you stand.',
    steps: ['Stand on one leg with a soft knee.', 'Hinge forward at the hip while the other leg extends straight behind you, like a see-saw.', 'Keep your hips square to the floor and back flat; lower until your body is nearly parallel to the floor or you feel a strong hamstring stretch.', 'Squeeze the standing-leg glute to return upright. Complete all reps, then switch.'],
    cues: ['Hips square – toes of the back foot point down', 'Reach long through the back heel'], mistakes: ['Opening the hips to the side', 'Rounding the back', 'Locking the standing knee'],
    rec: '2–3 sets of 5–8 per leg'
  });
  V('sl_rdl_supported', 'sl_rdl', { name: 'Supported single-leg Romanian deadlift', diff: 2, equip: ['Wall'],
    steps: ['Stand facing a wall about an arm’s length away; rest your fingertips on it.', 'Hinge forward on one leg while the other extends behind you, sliding your hand down the wall for balance.', 'Go as far as you can with a flat back and level hips.', 'Return upright. Complete all reps, then switch.'], rec: '2–3 sets of 6–10 per leg' });
  E('glute_bridge', {
    name: 'Glute bridge', type: 'Strength', pattern: 'Hinge', diff: 1, muscles: { p: ['glutes'], s: ['hamstrings', 'core', 'lowerback'] },
    tempo: T(2, 1, 1, '1 s up · 1 s squeeze · 2 s down'), stress: ['back'],
    breathe: 'Breathe out as you lift; breathe in as you lower.',
    steps: ['Lie on your back, knees bent, feet flat and hip-width apart, heels about a hand-length from your bottom.', 'Arms by your sides, palms down. Brace your stomach.', 'Push through your heels and squeeze your glutes to lift your hips until your body is straight from shoulders to knees.', 'Hold briefly, then lower slowly.'],
    cues: ['Squeeze your bottom, not your lower back', 'Ribs down'], mistakes: ['Over-arching the lower back at the top', 'Pushing through the toes', 'Knees falling in or out'],
    rec: '2–3 sets of 10–15 reps'
  });
  V('pause_bridge', 'glute_bridge', { name: 'Glute bridge with 3-second hold', diff: 2, tempo: T(2, 3, 1, '1 s up · 3 s squeeze · 2 s down'), rec: '2–3 sets of 8–12 reps' });
  V('march_bridge', 'glute_bridge', { name: 'Marching glute bridge', diff: 3, perSide: true, muscles: { p: ['glutes'], s: ['hamstrings', 'core', 'obliques', 'hipflexors'] }, tempo: T(1, 1, 1, '1 s lift · 1 s hold · 1 s lower'),
    steps: ['Lift into a glute bridge and hold it.', 'Keeping your hips level, lift one knee towards your chest.', 'Place the foot back down and lift the other knee.', 'Each lift counts as one rep per side. Lower the hips at the end.'], mistakes: ['Hips dropping or twisting when a foot lifts', 'Rushing'], rec: '2–3 sets of 5–8 per side' });
  V('sl_bridge', 'glute_bridge', { name: 'Single-leg glute bridge', diff: 4, perSide: true, muscles: { p: ['glutes'], s: ['hamstrings', 'core', 'gluteMed'] },
    steps: ['Lie on your back with one foot planted and the other leg straight, lifted to knee height.', 'Push through the planted heel to lift your hips until your body is straight.', 'Keep your hips level – don’t let one side drop.', 'Lower slowly. Complete all reps, then switch.'], mistakes: ['Hips tilting', 'Pushing through the toes', 'Over-arching'], rec: '2–3 sets of 5–8 per side' });
  E('calf_raise', {
    name: 'Standing calf raise', type: 'Strength', pattern: 'Calf', diff: 1, equip: ['Wall'], muscles: { p: ['calves'], s: ['achilles', 'core'] },
    tempo: T(2, 1, 1, '1 s up · 1 s hold · 2 s down'), stress: ['ankle', 'calf'],
    breathe: 'Breathe out as you rise; breathe in as you lower.',
    steps: ['Stand tall with feet hip-width apart, fingertips on a wall for balance.', 'Rise up onto the balls of your feet as high as you can.', 'Pause at the top.', 'Lower your heels slowly to the floor.'],
    cues: ['Weight through the big toe', 'Full height, slow lowering'], mistakes: ['Bouncing', 'Rolling onto the little toes', 'Rushing the lowering'],
    rec: '2–3 sets of 12–15 reps'
  });
  V('calf_raise_slow', 'calf_raise', { name: 'Slow-lowering calf raise', diff: 2, tempo: T(3, 1, 1, '1 s up · 1 s hold · 3 s down'), rec: '2–3 sets of 10–12 reps' });
  V('calf_raise_step', 'calf_raise', { name: 'Calf raise on a step', diff: 3, equip: ['Stairs', 'Wall or banister'],
    steps: ['Stand on the edge of the bottom stair with the balls of your feet on the step and heels hanging off. Hold the banister or wall.', 'Slowly lower your heels below the step level to a comfortable stretch.', 'Rise up as high as you can.', 'Lower slowly again.'], mistakes: ['Dropping into the bottom', 'Bouncing out of the stretch', 'Not holding on'], rec: '2–3 sets of 10–15 reps' });
  V('sl_calf_raise', 'calf_raise_step', { name: 'Single-leg calf raise (step)', diff: 4, perSide: true,
    steps: ['On the bottom stair, hold the banister and stand on one foot with the heel off the edge.', 'Lower the heel slowly, then rise as high as you can.', 'Complete all reps, then switch.'], rec: '2–3 sets of 6–10 per leg' });
  E('tib_raise', {
    name: 'Wall tibialis raise', type: 'Strength', pattern: 'Calf', diff: 1, equip: ['Wall'], muscles: { p: ['tibialis'], s: ['core'] },
    tempo: T(1, 1, 1, '1 s up · 1 s hold · 1 s down'), stress: ['ankle'],
    breathe: 'Breathe normally.',
    steps: ['Lean your back and bottom against a wall, feet about 30 cm in front of it.', 'Keeping your heels down, pull your toes up towards your shins as far as you can.', 'Lower them slowly without slapping the floor.'],
    cues: ['Feet further from the wall = harder'], mistakes: ['Lifting heels', 'Slapping the toes down'], rec: '2 sets of 12–20 reps'
  });
  // ================= CORE =================
  E('deadbug', {
    name: 'Dead bug', type: 'Core', pattern: 'Core', diff: 2, perSide: true, muscles: { p: ['abs', 'core'], s: ['obliques', 'hipflexors'] },
    tempo: T(1.5, 0, 1.5, '1.5 s reach · 1.5 s return'), stress: ['back'],
    breathe: 'Breathe out as you reach away; breathe in as you return.',
    steps: ['Lie on your back with arms pointing to the ceiling and knees bent at 90° over your hips.', 'Press your lower back gently into the floor and brace your stomach.', 'Slowly reach one arm overhead and the opposite leg out long, hovering just above the floor.', 'Return to the start and switch sides. Each side counts as one rep.'],
    cues: ['Lower back stays in contact with the floor', 'Move slowly – speed hides weakness'],
    mistakes: ['Lower back arching off the floor', 'Holding your breath', 'Moving same-side arm and leg'],
    rec: '2–3 sets of 5–10 per side'
  });
  V('deadbug_heel', 'deadbug', { name: 'Dead bug heel taps', diff: 1, steps: ['Lie on your back, arms pointing to the ceiling, knees bent at 90° over your hips.', 'Press your lower back into the floor and brace.', 'Keeping the 90° knee bend, slowly lower one heel to tap the floor.', 'Return and switch legs. Each tap counts as one rep.'], rec: '2–3 sets of 5–10 per side' });
  V('deadbug_hold', 'deadbug', { name: 'Dead bug with 2-second hold', diff: 3, tempo: T(1.5, 2, 1.5, '1.5 s reach · 2 s hold · 1.5 s return'), rec: '2–3 sets of 4–6 per side' });
  E('revcrunch', {
    name: 'Reverse crunch', type: 'Core', pattern: 'Core', diff: 2, muscles: { p: ['abs'], s: ['obliques', 'hipflexors'] },
    tempo: T(2, 0, 1, '1 s curl · 2 s lower'), stress: ['back'],
    breathe: 'Breathe out as you curl your hips up; breathe in as you lower.',
    steps: ['Lie on your back, arms by your sides, knees bent at 90° over your hips.', 'Brace and curl your hips off the floor, bringing your knees towards your chest.', 'Lower your hips slowly back down without letting your feet drop.'],
    cues: ['Think “roll the hips up”, not “swing the legs”', 'Small, controlled movement'], mistakes: ['Swinging the legs for momentum', 'Pushing hard through the hands', 'Letting the feet drop to the floor'],
    rec: '2–3 sets of 6–12 reps'
  });
  V('revcrunch_slow', 'revcrunch', { name: 'Slow reverse crunch (3-second lowering)', diff: 3, tempo: T(3, 0, 1, '1 s curl · 3 s lower'), rec: '2–3 sets of 5–10 reps' });
  E('plank', {
    name: 'Forearm plank', type: 'Core', pattern: 'Core', diff: 2, mode: 'time', muscles: { p: ['core', 'abs'], s: ['shoulders', 'glutes', 'obliques'] },
    tempo: HOLD('Hold steadily, breathing normally'), stress: ['shoulder', 'back'],
    breathe: 'Breathe steadily through your nose and mouth; keep breathing while braced.',
    steps: ['Forearms on the floor, elbows under shoulders, hands relaxed.', 'Step your feet back, toes tucked, so your body is straight from head to heels.', 'Squeeze your glutes, brace your stomach and push the floor away slightly.', 'Hold, then lower your knees to finish.'],
    cues: ['Straight line', 'Squeeze bottom, ribs down', 'Stop when your hips start to sag'],
    mistakes: ['Hips sagging (lower back strain)', 'Bottom piking up', 'Holding your breath', 'Holding past good form'],
    rec: '2–3 holds of 20–45 s'
  });
  V('knee_plank', 'plank', { name: 'Kneeling forearm plank', diff: 1, stress: ['shoulder', 'knee'], steps: ['Forearms on the floor, elbows under shoulders, knees on the floor.', 'Walk your knees back until your knees, hips and head are in a straight line.', 'Squeeze your glutes and brace.', 'Hold, breathing steadily.'], rec: '2–3 holds of 20–45 s' });
  E('side_plank', {
    name: 'Side plank', type: 'Core', pattern: 'Core', diff: 3, mode: 'time', perSide: true, muscles: { p: ['obliques', 'core'], s: ['gluteMed', 'shoulders'] },
    tempo: HOLD('Hold steadily on each side'), stress: ['shoulder'],
    breathe: 'Breathe steadily; don’t hold your breath.',
    steps: ['Lie on your side with your elbow under your shoulder and legs straight, feet stacked (or one in front of the other for balance).', 'Lift your hips so your body is straight from head to feet.', 'Rest your top hand on your hip.', 'Hold, then lower and switch sides.'],
    cues: ['Hips high and forward', 'Push the floor away with the bottom forearm'], mistakes: ['Hips sagging or rolling back', 'Elbow not under shoulder', 'Holding your breath'],
    rec: '2–3 holds of 15–30 s per side'
  });
  V('knee_side_plank', 'side_plank', { name: 'Kneeling side plank', diff: 1, stress: ['shoulder', 'knee'],
    steps: ['Lie on your side with your elbow under your shoulder and knees bent behind you.', 'Lift your hips so knees, hips and head are in line.', 'Hold, breathing steadily, then switch sides.'], rec: '2–3 holds of 15–30 s per side' });
  V('side_plank_lift', 'side_plank', { name: 'Side plank with top-leg raise', diff: 4, muscles: { p: ['obliques', 'gluteMed'], s: ['core', 'shoulders'] },
    steps: ['Set up a side plank with hips lifted.', 'Raise your top leg a little and hold it there.', 'Keep your hips high throughout.', 'Lower and switch sides.'], rec: '2–3 holds of 10–20 s per side' });
  E('birddog', {
    name: 'Bird dog', type: 'Core', pattern: 'Core', diff: 1, perSide: true, muscles: { p: ['core', 'lowerback'], s: ['glutes', 'shoulders', 'abs'] },
    tempo: T(1, 1, 1, '1 s reach · 1 s hold · 1 s return'), stress: ['wrist', 'knee'],
    breathe: 'Breathe out as you reach; breathe in as you return.',
    steps: ['Kneel on all fours, hands under shoulders and knees under hips. Flat back.', 'Brace your stomach as if a cup of tea is balanced on your lower back.', 'Slowly reach one arm forward and the opposite leg back until both are level with your body.', 'Return under control and switch sides. Each side counts as one rep.'],
    cues: ['No twisting at the hips', 'Reach long rather than high'], mistakes: ['Arching the back by kicking the leg high', 'Rushing', 'Shifting weight sideways'],
    rec: '2–3 sets of 5–8 per side'
  });
  V('birddog_hold', 'birddog', { name: 'Bird dog with 3-second hold', diff: 2, tempo: T(1, 3, 1, '1 s reach · 3 s hold · 1 s return'), rec: '2–3 sets of 4–6 per side' });
  E('hip_abduction', {
    name: 'Side-lying leg raise (hip abduction)', type: 'Strength', pattern: 'Core', diff: 1, perSide: true, muscles: { p: ['gluteMed'], s: ['glutes', 'obliques'] },
    tempo: T(1, 1, 1, '1 s up · 1 s hold · 1 s down'), stress: ['hip'],
    breathe: 'Breathe out as you lift; breathe in as you lower.',
    steps: ['Lie on your side with legs straight and stacked, head resting on your lower arm.', 'Roll your top hip slightly forward and point your toes forward (not up).', 'Lift the top leg to about 30–40°, leading with the heel.', 'Lower slowly. Complete all reps, then switch sides.'],
    cues: ['Toes forward, heel leads', 'Small range is fine – feel the side of the hip'], mistakes: ['Rolling backwards', 'Turning the toes up (uses hip flexors instead)', 'Swinging the leg'],
    rec: '2–3 sets of 8–15 per side'
  });
  V('hip_abduction_hold', 'hip_abduction', { name: 'Side-lying leg raise with 2-second hold', diff: 2, tempo: T(1, 2, 1, '1 s up · 2 s hold · 1 s down'), rec: '2–3 sets of 5–8 per side' });
  // ================= WARM-UP =================
  E('march', { name: 'March on the spot', type: 'Warm-up', pattern: 'Mobility', diff: 1, mode: 'time', muscles: { p: ['hipflexors', 'calves'], s: ['shoulders', 'core'] }, tempo: HOLD('Brisk, rhythmic marching'),
    breathe: 'Breathe naturally and let your breathing pick up.', steps: ['Stand tall and march on the spot, lifting each knee towards hip height.', 'Swing the opposite arm forwards as each knee lifts.', 'Build up gently to a brisk pace.'], cues: ['Light on your feet', 'Tall posture'], mistakes: ['Slouching', 'Stamping'], rec: '45–60 s' });
  E('arm_circles', { name: 'Arm circles', type: 'Warm-up', pattern: 'Mobility', diff: 1, mode: 'time', muscles: { p: ['shoulders'], s: ['upperback', 'traps'] }, tempo: HOLD('Small to medium circles, both directions'), stress: [],
    breathe: 'Breathe naturally.', steps: ['Stand tall with arms straight out to the sides.', 'Make small forward circles, gradually getting bigger.', 'Switch to backward circles.'], cues: ['Relaxed shoulders', 'Comfortable range only'], mistakes: ['Shrugging', 'Huge fast swings'], rec: '30 s (15 s each way)' });
  E('cat_cow', { name: 'Cat–cow', type: 'Warm-up', pattern: 'Mobility', diff: 1, muscles: { p: ['lowerback', 'upperback'], s: ['abs', 'neck'] }, tempo: T(2, 0, 2, '2 s each way'), stress: ['wrist', 'knee'],
    breathe: 'Breathe in as you lift the chest (cow); breathe out as you round the back (cat).', steps: ['Kneel on all fours, hands under shoulders, knees under hips.', 'Cow: let your stomach drop, lift your chest and look slightly up.', 'Cat: push the floor away and round your back towards the ceiling, tucking your chin.', 'Flow slowly between the two.'], cues: ['Move one vertebra at a time', 'Pain-free range'], mistakes: ['Rushing', 'Forcing the end positions'], rec: '6–8 slow reps' });
  E('leg_swings', { name: 'Leg swings (front to back)', type: 'Warm-up', pattern: 'Mobility', diff: 1, perSide: true, muscles: { p: ['hamstrings', 'hipflexors'], s: ['glutes', 'core'] }, tempo: T(1, 0, 1, 'Smooth, controlled swings'), stress: ['hip'],
    breathe: 'Breathe naturally.', steps: ['Stand side-on to a wall and hold it with one hand.', 'Swing the outside leg forwards and backwards like a pendulum.', 'Start small and gradually increase the range. Switch legs.'], cues: ['Tall torso', 'Let the leg swing, don’t kick'], mistakes: ['Leaning back', 'Forcing the range'], rec: '6–10 per leg' });
  E('ankle_rocks', { name: 'Knee-to-wall ankle rocks', type: 'Warm-up', pattern: 'Mobility', diff: 1, perSide: true, equip: ['Wall'], muscles: { p: ['calves', 'achilles'], s: ['tibialis'] }, tempo: T(1, 1, 1, '1 s in · 1 s hold · 1 s out'), stress: ['ankle'],
    breathe: 'Breathe naturally.', steps: ['Face a wall in a short split stance, front toes about 10 cm from the wall, hands on the wall.', 'Keeping your front heel down, bend the front knee towards the wall.', 'Return and repeat, then switch legs.'], cues: ['Heel stays planted', 'Knee in line with the second toe'], mistakes: ['Heel lifting', 'Knee collapsing inwards'], rec: '8–10 per leg' });
  E('wall_scap_pushup', { name: 'Wall scapular push-up', type: 'Warm-up', pattern: 'Push', diff: 1, equip: ['Wall'], muscles: { p: ['serratus', 'upperback'], s: ['shoulders', 'chest'] }, tempo: T(1, 0, 1, 'Slow and controlled'), stress: ['shoulder'],
    breathe: 'Breathe naturally.', steps: ['Lean on a wall as for a wall push-up with straight arms.', 'Keeping elbows straight, let your chest sink towards the wall as your shoulder blades squeeze together.', 'Push the wall away so your shoulder blades spread apart and your upper back rounds slightly.'], cues: ['Arms stay straight – the movement comes from the shoulder blades'], mistakes: ['Bending the elbows', 'Shrugging'], rec: '8–10 reps' });
  // ================= STRETCH / MOBILITY =================
  const S = (o) => Object.assign({ type: 'Stretch', pattern: 'Mobility', diff: 1, mode: 'time', tempo: HOLD('Hold gently – mild stretch, never pain'), breathe: 'Breathe slowly; relax a little further on each breath out.' }, o);
  E('calf_stretch', S({ name: 'Wall calf stretch', perSide: true, equip: ['Wall'], muscles: { p: ['calves', 'achilles'], s: [] }, stress: [],
    steps: ['Stand facing a wall with your hands on it.', 'Step one foot back, keeping that leg straight and the heel down; bend the front knee.', 'Lean towards the wall until you feel a stretch in the back calf.', 'Then bend the back knee slightly (heel still down) to stretch the lower calf (soleus). Switch sides.'], cues: ['Back toes point forwards'], mistakes: ['Heel lifting', 'Bouncing'], rec: '20–30 s per side' }));
  E('quad_stretch', S({ name: 'Standing quad stretch', perSide: true, equip: ['Wall'], muscles: { p: ['quads', 'hipflexors'], s: [] }, stress: ['knee'],
    steps: ['Stand tall holding a wall for balance.', 'Bend one knee and hold that ankle (or your trouser leg / a towel) behind you.', 'Bring your heel towards your bottom, knees together, and gently tuck your pelvis under.', 'Hold, then switch.'], cues: ['Knees side by side'], mistakes: ['Arching the back', 'Yanking the foot'], rec: '20–30 s per side' }));
  E('ham_stretch', S({ name: 'Lying hamstring stretch (towel)', perSide: true, equip: ['Towel'], muscles: { p: ['hamstrings'], s: ['calves'] }, stress: [],
    steps: ['Lie on your back and loop a towel around the ball of one foot.', 'Keeping that leg straight (a slight knee bend is fine), use the towel to raise it until you feel a stretch in the back of the thigh.', 'Keep the other leg relaxed on the floor.', 'Hold, then switch.'], cues: ['Relax the shoulders'], mistakes: ['Pulling too hard', 'Lifting the hips'], rec: '20–30 s per side' }));
  E('hipflexor_stretch', S({ name: 'Kneeling hip flexor stretch', perSide: true, muscles: { p: ['hipflexors'], s: ['quads'] }, stress: ['knee'],
    steps: ['Kneel on one knee (on a folded towel) with the other foot flat in front, both knees at about 90°.', 'Stand tall and tuck your pelvis under by squeezing the glute of the kneeling leg.', 'Shift gently forwards until you feel a stretch at the front of the hip.', 'Hold, then switch.'], cues: ['Squeeze the back glute'], mistakes: ['Arching the lower back', 'Leaning forward'], rec: '20–30 s per side' }));
  E('knee_hug', S({ name: 'Knee-to-chest stretch', perSide: true, muscles: { p: ['glutes', 'lowerback'], s: ['hamstrings'] }, stress: [],
    steps: ['Lie on your back with legs straight.', 'Hug one knee towards your chest with both hands below the knee.', 'Keep the other leg relaxed.', 'Hold, then switch.'], cues: ['Relax your neck'], mistakes: ['Pulling the head up', 'Lifting the other leg off the floor', 'Pulling on the kneecap instead of below the knee'], rec: '20–30 s per side' }));
  E('childs_pose', S({ name: 'Child’s pose', type: 'Stretch', muscles: { p: ['lats', 'lowerback'], s: ['glutes', 'shoulders'] }, stress: ['knee'],
    steps: ['Kneel and sit back towards your heels (knees can be apart).', 'Walk your hands forward and lower your chest towards the floor.', 'Reach your arms long and rest your forehead down if comfortable.', 'Breathe into your back.'], cues: ['Use a cushion under your bottom or forehead if needed'], mistakes: ['Forcing the hips to the heels', 'Holding your breath', 'Pushing through knee discomfort – widen the knees or use a cushion'], rec: '30–60 s' }));
  E('doorway_chest', S({ name: 'Doorway chest stretch', equip: ['Doorway'], muscles: { p: ['chest'], s: ['shoulders'] }, stress: ['shoulder'],
    steps: ['Stand in a doorway with your forearms on the frame, elbows at shoulder height.', 'Step one foot through the doorway.', 'Lean gently forward until you feel a stretch across the front of your chest.', 'Hold; use one arm at a time if preferred.'], cues: ['Gentle stretch only'], mistakes: ['Elbows too high (shoulder pinch)', 'Arching the lower back'], rec: '20–30 s' }));
  E('cross_shoulder', S({ name: 'Cross-body shoulder stretch', perSide: true, muscles: { p: ['reardelts', 'shoulders'], s: ['upperback'] }, stress: ['shoulder'],
    steps: ['Stand tall and bring one arm across your chest.', 'Use the other hand to hold above the elbow and gently draw it closer.', 'Keep your shoulder down, away from your ear.', 'Hold, then switch.'], cues: ['Shoulder down'], mistakes: ['Twisting the body', 'Pressing on the elbow joint itself'], rec: '20–30 s per side' }));
  E('wrist_stretch', S({ name: 'Kneeling wrist stretch', muscles: { p: ['forearms'], s: ['grip'] }, stress: ['wrist'],
    steps: ['Kneel on all fours.', 'Turn your hands so your fingers point back towards your knees, palms flat.', 'Gently lean back until you feel a stretch in your forearms.', 'Then flip your hands palms-up and repeat gently.'], cues: ['Very gentle – wrists dislike force'], mistakes: ['Leaning too far', 'Lifting the palms off the floor', 'Bouncing into the stretch'], rec: '20–30 s each way' }));
  E('breathing', S({ name: 'Relaxed belly breathing', type: 'Recovery', muscles: { p: ['core'], s: ['abs'] }, tempo: HOLD('In for 4 s, out for 6 s'), stress: [],
    breathe: 'In through the nose for about 4 seconds, out slowly for about 6 seconds.', steps: ['Lie on your back with knees bent and feet flat.', 'One hand on your chest, one on your belly.', 'Breathe in through your nose so your belly hand rises more than your chest hand.', 'Breathe out slowly through your mouth. Repeat calmly.'], cues: ['Let your shoulders relax'], mistakes: ['Forcing big breaths', 'Lifting the chest'], rec: '1–2 minutes' }));

  // attach illustrations
  const ILL = root.ILL || {};
  Object.keys(X).forEach((id) => { const e = X[id]; const ill = ILL[id] || ILL[e.base]; if (ill) { e.ill = Object.assign({}, ill); e.ill.ms = e.muscles; } });

  root.EX = X; root.MUSCLES = MUSCLES; root.MUSCLE_GROUPS = GROUPS;
  if (typeof module !== 'undefined' && module.exports) module.exports = { EX: X, MUSCLES, GROUPS };
})(typeof window !== 'undefined' ? window : globalThis);
