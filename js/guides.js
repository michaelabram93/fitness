/* Guidance content (written for this program; sources listed in REFERENCES). */
(function (root) {
  'use strict';
  const ev = '<span class="tag ev">Evidence-based</span>', est = '<span class="tag est">Estimate</span>', uk = '<span class="tag uk">UK / NHS guidance</span>';
  const R = (n) => `<sup class="ref">[${n}]</sup>`;
  const G = [];
  const add = (id, title, icon, group, html) => G.push({ id, title, icon, group, html });

  add('screening', 'Before you start: health check', '🩺', 'Start safely', `
<p>${uk} The NHS advises speaking to a GP before starting if you have not exercised for some time or have medical conditions or concerns${R(3)}. As you have been inactive for two years, a quick check is sensible – especially if you answer <b>yes</b> to any question below (based on the PAR-Q+ and ACSM pre-participation screening${R(14)}${R(17)}).</p>
<ol class="checklist">
<li>Has a doctor ever said you have a heart condition or high blood pressure?</li>
<li>Do you get chest pain at rest, during daily activities or during exercise?</li>
<li>Have you lost your balance because of dizziness, or lost consciousness, in the last 12 months?</li>
<li>Have you been diagnosed with another chronic condition (e.g. diabetes, kidney disease)?</li>
<li>Are you taking prescribed medication for a chronic condition?</li>
<li>Do you have a bone, joint or soft-tissue problem that could be made worse by exercise?</li>
<li>Has a doctor said you should only do medically supervised activity?</li></ol>
<p>The app records your answers only on your phone. If any answer is yes, get medical advice before starting.</p>
<h4>Stop immediately and seek help if you experience</h4>
<ul><li>Chest pain, pressure or tightness, or pain spreading to the arm, jaw or neck – <b>call 999</b> if it does not settle within a few minutes.</li>
<li>Unusual breathlessness, palpitations, dizziness, fainting or feeling confused.</li>
<li>Sudden sharp pain, a pop, swelling or pain that makes you limp.</li></ul>`);

  add('bar', 'Pull-up bar safety check', '🪝', 'Start safely', `
<p>Doorway bars are only as safe as the door frame and how they are fitted. Heavier users can be close to some bars’ weight limit, so compare the rating with your own body weight{{kgParen}}.</p>
<ol><li><b>Check the rating</b> on the bar or manual – it should comfortably exceed your body weight.</li>
<li><b>Check the frame</b>: solid wood, no cracks, loose trim or flaking plaster where the bar presses. Pressure-mounted (telescopic) bars need a sound, square frame.</li>
<li><b>Fit it exactly as the instructions say</b>, with any protective pads in place.</li>
<li><b>Test every session</b>: with your feet still on the floor, pull down firmly, then gradually take more weight before lifting your feet.</li>
<li><b>No kipping, swinging, jumping onto the bar or dropping off it.</b> Leverage-style bars can lift out of the frame with dynamic movements.</li>
<li><b>Clear space</b> below and around you; use a non-slip floor; dry hands.</li>
<li><b>Chairs</b>: only use a sturdy, non-folding, non-wheeled chair or solid step, directly under the bar. Step down carefully – never jump.</li></ol>
<p>Stop if the bar shifts, creaks unusually or the frame moves. You can switch bar exercises off in Settings – the app substitutes towel pulldowns and upper-back work.</p>`);

  add('rir', 'How hard should it feel? (RIR & effort)', '🎚️', 'Training basics', `
<p>${ev} You do not need to train to failure to build muscle and strength; finishing sets a few reps short of failure gives similar results with less fatigue${R(21)}${R(22)}${R(11)}.</p>
<p><b>Reps in reserve (RIR)</b> = how many more good reps you could have done when you stop${R(23)}${R(24)}.</p>
<table class="tbl"><tr><th>RIR</th><th>Feels like</th><th>Effort (0–10)</th></tr>
<tr><td>4+</td><td>Easy – could do many more</td><td>5–6</td></tr><tr><td>3</td><td>Comfortable, controlled</td><td>7</td></tr>
<tr><td>2</td><td>Challenging, form still perfect</td><td>8</td></tr><tr><td>1</td><td>Very hard, one more possible</td><td>9</td></tr><tr><td>0</td><td>Failure – avoid in this program</td><td>10</td></tr></table>
<p>Targets: weeks 1–2 RIR 3–4 · weeks 3–4 RIR 2–3 · weeks 5–7 RIR 1–2 · week 8 RIR 2–3. When logging a set, tap <b>Easy</b> (3+ left), <b>Good</b> (1–2 left) or <b>Max</b> (0 left). The app uses this to suggest easier or harder variations.</p>
<p><b>Running effort</b>: run intervals should feel about 4–6 out of 10 – you can talk in short sentences (the “talk test”)${R(38)}${R(4)}. Walk intervals should be brisk but recovering.</p>`);

  add('overload', 'How the program progresses', '📈', 'Training basics', `
<p>${ev} Progressive overload means gradually asking a little more of your body. With bodyweight training this comes from more reps, more sets, slower tempo (more time under tension), longer holds, greater range of motion and harder variations${R(28)}${R(27)}${R(11)}.</p>
<ul><li>Only one thing changes at a time: reps rise in week 2, a third round is added in week 3, harder variations are offered from week 5, and week 8 is a lighter taper.</li>
<li>Harder variations are <b>offered, not forced</b>: the app suggests a progression only when your logged sets show you are ready, and you can accept or decline.</li>
<li>Each muscle group is trained 2–3 times a week, in line with evidence that training a muscle at least twice weekly works well${R(19)}${R(11)}. Weekly sets per muscle start modest and rise towards about 10, the range linked with greater muscle growth${R(18)}${R(11)}.</li>
<li>Push-ups can build chest and triceps strength and size comparable to bench pressing when effort is matched${R(25)}${R(26)}.</li><li>Pulling work is matched or exceeds pushing: hangs, scapular pull-ups, chin-up progressions, Y-T-Ws, snow angels and towel pulldowns.</li></ul>`);

  add('pullupguide', 'Your pull-up progression', '🏋️', 'Training basics', `
<p>A first unassisted pull-up is a big goal when you are returning after two years off{{kgAnd}}. Many people get there in 2–4 months; it is <b>not guaranteed</b> in 60 days, and this plan does not rush you ${est}.</p>
<table class="tbl"><tr><th>Level</th><th>Exercise</th><th>Move on when you can…</th></tr>
<tr><td>1</td><td>Supported dead hang (feet on floor)</td><td>Hold 3 × 30 s comfortably</td></tr>
<tr><td>2</td><td>Dead hang</td><td>Hold 30 s with controlled shoulders</td></tr>
<tr><td>3</td><td>Active hang / scapular pull-ups</td><td>Do 3 × 8 slow scapular pull-ups with a 1 s hold</td></tr>
<tr><td>4</td><td>Chair-assisted chin-ups</td><td>Do 3 × 6 with only light help from the leg</td></tr>
<tr><td>5</td><td>Flexed-arm hang (top hold)</td><td>Hold 3 × 10 s, chin above bar</td></tr>
<tr><td>6</td><td>Negative chin-ups</td><td>Do 3 × 3 at 5 s each, even speed all the way</td></tr>
<tr><td>7</td><td>Negative pull-ups</td><td>Do 3 × 3 at 6–8 s each</td></tr>
<tr><td>8</td><td>Pull-up attempts</td><td>1–3 fresh attempts once a week</td></tr></table>
<p>Chin-ups (palms facing you) are usually easier than pull-ups, so they come first. Negatives cause more soreness than other exercises – keep to 2–3 reps per set at first. Body-fat loss also makes pull-ups easier: every kilogram lost is a kilogram you don’t have to lift.</p>`);

  add('c25k', 'Couch to 5K in 60 days', '🏃', 'Running', `
<p>${uk} The official NHS Couch to 5K plan is nine weeks of three runs a week with a rest day between runs, starting with 1-minute runs and building to 30 minutes of continuous running${R(1)}${R(2)}. Each run starts with a 5-minute warm-up walk and ends with a 5-minute cool-down walk${R(1)}.</p>
<p><b>How it fits your 60 days:</b> your first run is on Saturday 2 January, then Monday, Thursday and Saturday every week. That is exactly the NHS pace – nothing is squeezed – and it brings you to the first 30-minute run on Saturday 27 February and a second on Monday 1 March. Your Couch to 5K graduation run (Week 9 Run 3) falls on Thursday 4 March in the follow-on plan.</p>
<p><b>30 minutes is not the same as 5 km.</b> At an easy beginner pace of about 7–8 minutes per km, 30 minutes covers roughly 3.8–4.3 km ${est}. A continuous 5 km will usually take 35–40 minutes, so the follow-on “5K bridge” adds about 3 minutes a week to one run until you cover 5 km. If on 1 March you have completed the 28- and 30-minute runs comfortably (effort 6/10 or less, no pain), the app lets you keep going towards 5 km at the end of the run – otherwise 5 km becomes a March goal. That is the responsible way to do it.</p>
<p>If a run doesn’t go to plan, repeat it – the NHS explicitly says repeating runs or weeks is fine${R(1)}. The app never doubles up missed runs; it simply carries on from where you are.</p>`);

  add('pace', 'Pace, breathing & effort', '🫁', 'Running', `
<ul><li><b>Go slower than you think.</b> Beginner runs should be conversational: you can speak in short sentences. If you can’t, slow down – a slow jog is still running.</li>
<li><b>Effort</b>: about 4–6 out of 10 during runs. The NHS emphasises time, not speed${R(1)}.</li>
<li><b>Breathing</b>: relaxed, rhythmic breathing through nose and mouth. A pattern such as breathing in for 3 steps and out for 2 can help settle you as runs get longer${R(1)}.</li>
<li><b>Posture</b>: head up, shoulders relaxed, gentle forward lean from the ankles, arms swinging forwards and back (not across your body).</li>
<li><b>Steps</b>: short, quick, light steps landing under your body. Slightly shorter, quicker steps reduce load on knees and hips${R(37)}.</li></ul>`);

  add('winter', 'Running in a Northern Ireland winter', '🌧️', 'Running', `
<p>January and February in Northern Ireland mean short days, rain, wind and occasional ice. The app shows approximate daylight hours for Belfast on the run screen to help you plan.</p>
<ul><li><b>Be seen in the dark</b>: make sure you can see and be seen – wear the brightest or most reflective clothing you have and choose well-lit routes${R(1)}. Stick to pavements; where there is none, face oncoming traffic.</li>
<li><b>Layers</b>: a moisture-wicking base layer, a light windproof or waterproof top, gloves and a hat. Avoid heavy cotton – it stays wet and cold. Dress as if it were 10 °C warmer than it is; you’ll heat up within 10 minutes.</li>
<li><b>Rain & wind</b>: a cap keeps rain off your face. Start into the wind so it’s behind you on the way home. Change out of wet clothes promptly after the run.</li>
<li><b>Ice & frost</b>: don’t run on ice. Shorten your stride on slippery ground, choose gritted main roads’ pavements, or use the indoor low-impact option instead.</li>
<li><b>Cold air</b>: a buff over your mouth warms the air if your chest feels tight. Do the 2-minute warm-up indoors.</li>
<li><b>Safety</b>: tell someone your route, carry your phone, keep one earphone out or volume low, and avoid isolated paths after dark.</li>
<li><b>Routes</b>: flat, well-lit loops of 1–2 km near home are ideal – you’re never far from your door. Parks and seafront paths are great in daylight at weekends.</li></ul>`);

  add('indoor', 'Indoor & low-impact alternatives', '🏠', 'Running', `
<p>Use these when outdoor running is unsafe (ice, storms, very dark and no safe lit route) or if your shins, knees or Achilles need a break.</p>
<ul><li><b>Marching intervals</b>: follow the same run/walk timer, but replace each <i>run</i> with brisk high-knee marching and arm drive, and each <i>walk</i> with easy marching.</li>
<li><b>Stair stepping</b>: step up and down on the bottom stair at a steady rhythm during “run” intervals, holding the banister, switching the lead leg every minute.</li>
<li><b>Brisk walk</b>: if it’s safe outside but you’re sore, walk the whole session briskly.</li></ul>
<p>These keep your heart and lungs training, but they don’t build the impact tolerance running needs, so the app records them without moving you on to the next Couch to 5K run. Repeat that run outdoors next time.</p>`);

  add('footwear', 'Footwear, technique & routes', '👟', 'Running', `
<ul><li><b>Shoes</b>: wear the most comfortable, supportive trainers you already own. Research suggests choosing shoes primarily by comfort${R(36)}. If your trainers are worn out or hurt, proper running shoes are the one purchase genuinely worth considering – but it is your choice.</li>
<li><b>Technique</b>: tall posture, relaxed shoulders, quick light steps, land with your foot roughly under your body, arms relaxed at about 90°.</li>
<li><b>Routes</b>: choose flat, even, well-lit pavements for the first weeks. Avoid steep hills until about week 5. Loop routes near home make it easy to finish if needed.</li></ul>`);

  add('runinjury', 'Avoiding beginner running injuries', '🦵', 'Running', `
<p>${ev} New runners have a higher injury rate than experienced runners${R(33)}, and big jumps in running volume increase the risk of some injuries${R(34)}. Couch to 5K’s gradual build plus your strength work (calf raises, split squats, hip and core exercises) helps – exercise programs that include strength training reduce sports injuries${R(29)}.</p>
<table class="tbl"><tr><th>Area</th><th>Watch for</th><th>What to do</th></tr>
<tr><td>Shins</td><td>Aching along the inner shin bone</td><td>Softer surfaces, repeat the week, tibialis raises; see a professional if pain is sharp in one spot</td></tr>
<tr><td>Knees</td><td>Pain around or behind the kneecap on stairs or squats</td><td>Shorter, quicker steps, reduce squat depth, keep hip and quad work</td></tr>
<tr><td>Achilles / calves</td><td>Morning stiffness, pain at the back of the heel, tight calves</td><td>Reduce running, keep calf raises (slow lowering), avoid hills</td></tr>
<tr><td>Feet</td><td>Heel pain first thing in the morning</td><td>Calf stretches, supportive shoes, reduce volume</td></tr>
<tr><td>Hips / outer knee</td><td>Pain on the outside of the hip or knee</td><td>Hip abduction work, flatter routes, shorter steps</td></tr></table>
<p><b>Pain rule</b>${ev}: mild discomfort up to about 3 out of 10 that settles by the next morning is generally acceptable; sharp pain, pain above 3/10, limping, or pain that is worse the next morning means stop that activity and modify${R(39)}.</p>`);

  add('fatigue', 'Combining running and calisthenics', '⚖️', 'Running', `
<p>${ev} For beginners, running and strength training work well together; concurrent training does not compromise muscle growth or maximal strength in most studies, especially when running volume is moderate${R(30)}${R(31)}.</p>
<ul><li>On <b>combined days</b> (Monday and Saturday) run first while your legs are fresh, then do the strength workout – or split them (run in the morning, workout in the evening). Studies suggest strength-first gives slightly better leg-strength gains with little difference otherwise${R(32)}; running first is chosen here for running quality and safety on dark, wet streets.</li>
<li>The heavier leg workouts (A and C) are followed by a recovery day or rest day, so your legs are fresh for the next run.</li>
<li>Wednesday’s workout (B) is lighter on the legs because Thursday is a run.</li>
<li>If your legs feel heavy on easy runs for more than a few days, take an extra rest day or accept the app’s “lighter week” suggestion.</li></ul>`);

  add('repeat', 'When to repeat a run or a week', '🔁', 'Running', `
<ul><li>Repeat a <b>run</b> if you couldn’t complete the run intervals (walking briefly is fine), effort was 9–10/10, or something hurt.</li>
<li>Repeat a <b>week</b> if two runs in that week felt very hard, after illness, or after missing a week or more.</li>
<li>Go back a week if you have missed 7+ days of running.</li>
<li>Don’t skip ahead because a run felt easy – tendons and bones adapt more slowly than your heart and lungs.</li></ul>`);

  add('nutrition', 'Nutrition for fat loss & muscle', '🥗', 'Nutrition', `
<p>${uk} A safe and sustainable rate of weight loss is about 0.5–1 kg (1–2 lb) a week${R(7)}, typically from eating around 500–600 kcal a day less than you need${R(54)}. For someone also building muscle and learning to run, a slightly smaller deficit (about 300–500 kcal a day, or 0.5–0.75% of body weight per week) tends to protect training quality and muscle better${R(45)}${R(44)} ${ev}.</p>
<h4>Your numbers</h4><p>Use the calculator above: it estimates your maintenance calories with the Mifflin–St Jeor equation${R(46)} from your age, height, weight and activity level, then suggests a moderate target. These are <b>estimates</b> ${est} – adjust by watching your weekly average weight for 2–3 weeks.</p>
<h4>Protein</h4><p>${ev} About 1.6 g of protein per kg of body weight per day maximises muscle gain from resistance training for most people, with little extra benefit beyond about 2.2 g/kg${R(41)}${R(42)}. {{proteinSentence}} 1.2–1.6 g/kg is a practical range while carrying extra body fat. Higher protein during a calorie deficit helps preserve lean mass${R(43)}. Spread it over 3–4 meals of 30–40 g: eggs, Greek yoghurt, cottage cheese, chicken, fish, lean mince, beans, lentils, tofu, milk.</p>
<h4>The plate</h4><p>${uk} Base meals on the Eatwell Guide: plenty of vegetables and fruit (at least 5 a day), higher-fibre starchy foods, protein foods and some dairy, with less food high in fat, salt and sugar${R(5)}. Fibre and protein keep you fuller for longer.</p>
<h4>Before and after exercise</h4><ul><li>${uk} A light, carbohydrate-based snack 1–2 hours before a run, such as a banana or toast${R(1)}.</li><li>After training, a normal meal with protein and carbohydrate within a couple of hours is enough – the “anabolic window” is wider than once thought${R(47)}.</li></ul>
<h4>Hydration</h4><p>${uk} Aim for 6–8 glasses of fluid a day (water, lower-fat milk, tea and coffee count), more around exercise; pale yellow urine is a good sign${R(5)}${R(6)}.</p>
<h4>Managing hunger</h4><ul><li>Protein and vegetables at every meal; plan one or two snacks rather than grazing.</li><li>Cut liquid calories first (sugary drinks, alcohol). The UK low-risk drinking guideline is no more than 14 units a week, spread over 3 or more days${R(9)}.</li><li>Aim for about 30 g of fibre a day (wholegrains, beans, vegetables, fruit)${R(10)} – it helps fullness.</li><li>Sleep 7–9 hours – poor sleep and high stress are linked with weight gain${R(7)}.</li><li>No foods are banned: aim for 80–90% nutritious choices and enjoy the rest.</li></ul>
<h4>What not to do</h4><p>No crash diets, meal-skipping marathons or very-low-calorie diets (under 800 kcal a day need medical supervision). Under-eating hurts runs, strength and recovery and makes muscle loss more likely${R(45)}.</p>`);

  add('weighing', 'Weighing yourself & normal fluctuations', '⚖️', 'Nutrition', `
<ul><li>Weigh first thing in the morning, after the toilet, before food or drink, in similar clothing – 3 to 7 times a week. Watch the <b>7-day average</b>, not single days.</li>
<li>Day-to-day swings of 0.5–2 kg are normal: stored carbohydrate (glycogen) holds water (roughly 3 g per g)${R(48)}, salty meals, gut contents and new-training inflammation all move the scale.</li>
<li><b>Why your weight may not change at first</b>${ev}: new training causes temporary fluid retention in muscles, muscles store more glycogen, and beginners can gain some muscle while losing fat (“recomposition”)${R(44)}. Your waist, photos, strength and running are better guides early on.</li>
<li>Measure your waist every 1–2 weeks. NICE advises keeping your waist to less than half your height${R(8)}{{waistTarget}}.</li></ul>
<h4>Realistic expectations ${est}</h4>
<p>With a moderate deficit and good consistency, a fat-loss trend of about 0.25–0.75 kg a week is realistic – roughly 2–6 kg over the 60 days – along with a few centimetres off your waist, clearly better push-up, plank, hang and running numbers, and modest visible muscle gain. These are estimates, not guarantees: genetics, sleep, stress, adherence and starting point all matter.</p>`);

  add('recovery', 'Recovery essentials', '😴', 'Recovery', `
<ul><li><b>Rest days are training</b>: adaptations happen while you recover. Friday and Sunday are full rest days; Tuesday is an easy mobility day. Rest days never break your streak in this app.</li>
<li><b>Sleep</b> ${ev}: aim for 7–9 hours; adults should get at least 7${R(50)}${R(7)}. Poor sleep reduces performance and recovery${R(49)}.</li>
<li><b>Hydration and protein</b> every day, not only on training days.</li>
<li><b>Active recovery</b>: the 12-minute mobility flow and an easy 20–30 minute walk help you feel less stiff without adding fatigue.</li>
<li><b>Muscle soreness (DOMS)</b>: normal for 24–72 hours after new exercises, especially negatives and lunges. Gentle movement, sleep and time help; no special treatment is required${R(51)}${R(52)}. If soreness is 7/10 or worse, use easier variations or rest.</li></ul>
<h4>Signs you need extra recovery</h4><ul><li>Soreness still 7/10+ after 72 hours or getting worse</li><li>Resting heart rate 7+ beats above your normal for several mornings</li><li>Unusual tiredness, irritability, poor sleep or low motivation</li><li>Performance dropping two sessions in a row</li><li>Getting ill</li></ul>
<p>Then: take an extra rest day, accept the “lighter week” suggestion, or repeat the week.</p>`);

  add('injury', 'Injury prevention & warning signs', '🛡️', 'Recovery', `
<p><b>Signs of poor technique</b>: pain in joints rather than muscles, hips sagging in planks or push-ups, knees caving in on squats, lower-back strain on hinges, shrugging on hangs, and reps getting faster and shorter. Drop to the easier variation and slow down.</p>
<table class="tbl"><tr><th>Area</th><th>Protect it by</th></tr>
<tr><td>Knees</td><td>Knees tracking over toes, controlled depth, split squats & hip work, gradual running</td></tr>
<tr><td>Ankles</td><td>Even, lit routes; ankle rocks; calf raises</td></tr>
<tr><td>Calves & Achilles</td><td>Slow-lowering calf raises, gradual running, avoid hills early</td></tr>
<tr><td>Hips</td><td>Hip abduction, glute bridges, hip flexor stretches after sitting</td></tr>
<tr><td>Lower back</td><td>Brace in planks and push-ups, flat back on hinges, stop if bridges cause back pain</td></tr>
<tr><td>Shoulders</td><td>Elbows at 45° in push-ups, active shoulders on hangs, Y-T-W and snow angels</td></tr>
<tr><td>Elbows</td><td>Build hang and negative volume slowly; stop if the inner/outer elbow aches</td></tr>
<tr><td>Wrists</td><td>Wrist warm-up; incline push-ups to reduce load; make fists if flat palms hurt</td></tr></table>
<h4>See a GP or physiotherapist if</h4><ul><li>Pain persists for more than 1–2 weeks despite rest or easier training</li><li>Swelling, bruising, a joint that locks, gives way or can’t take weight</li><li>Pain at night or at rest, numbness, tingling or weakness</li><li>Pain in one precise spot on a bone (possible stress injury)</li></ul>
<p>Use Settings → <b>Injury or limitation</b> to tell the app about a problem area; it will swap affected exercises and runs for safer alternatives.</p>`);

  add('missed', 'Missed sessions, repeats & the adaptive coach', '🧭', 'Training basics', `
<ul><li><b>Missed run</b>: never doubled up – your next run day simply continues from the run you were due.</li>
<li><b>Missed strength workout</b>: move it to another day only if it won’t sit next to another strength day; otherwise skip it. The app shows only safe days.</li>
<li><b>Missed a week or more</b>: repeat the previous week’s targets (the coach will suggest this).</li>
<li><b>Adaptive suggestions</b>: after each session the coach checks your logged reps, how hard sets felt, soreness, sleep, pain reports and missed sessions. It explains each suggestion – easier or harder variation, fewer rounds, extra rest, repeating a run – and you choose to accept or decline. Your original plan is always kept for comparison on the Plan screen.</li></ul>`);

  add('followon', 'Follow-on plan (from 2 March 2027)', '🚀', 'After day 60', `
<h4>Weeks 9–13 (2 March – 4 April): “Strength & 5K”</h4>
<ul><li><b>Same weekly rhythm</b>: Mon run + Workout A, Tue mobility, Wed Workout B, Thu run, Fri rest, Sat run + Workout C, Sun rest.</li>
<li><b>Running</b>: Couch to 5K graduation run on Thursday 4 March, then the 5K bridge: two easy 30-minute runs plus one longer run that grows about 3 minutes a week (33 → 36 → 39 → 42 minutes) until you cover 5 km. Then try a parkrun – free, weekly 5 km events with several in Northern Ireland${R(1)}.</li>
<li><b>Strength</b>: keep progressing each exercise when the app says you are ready. Add a third round to Circuit 2 if sessions still fit your 30 minutes. Take a lighter week every 4–6 weeks.</li>
<li><b>Pull-ups</b>: continue negatives and weekly fresh attempts; once you get one, practise singles across sessions (e.g. 3–5 single reps with full rest).</li>
<li><b>Re-test</b> every 8 weeks with the same assessment to keep comparisons fair.</li></ul>
<p>The app keeps working after 1 March: the calendar and coach continue with this plan, and all your history stays on your phone.</p>`);

  add('about', 'About this app, privacy & limits', 'ℹ️', 'App', `
<h4>Why a web app (PWA) rather than Power Apps?</h4>
<ul><li><b>No licence or work account</b>: Power Apps needs a Microsoft work/school account, and saving data typically uses Dataverse or SharePoint – your personal health data would live in your workplace environment and depend on your employment.</li>
<li><b>Private by design</b>: this app stores everything on your phone (browser storage). Nothing is sent anywhere – no accounts, no analytics, no location, no third-party services.</li>
<li><b>Free and long-lasting</b>: it’s a set of static files you can host free (e.g. GitHub Pages) and add to your home screen. It works offline after the first load and keeps working after 1 March.</li></ul>
<h4>Known limitations</h4>
<ul><li><b>Locked screen</b>: phones pause web apps when the screen locks. Timers stay accurate (they use the real clock and catch up instantly), but spoken cues can’t play while locked. Use <b>Keep screen awake</b>, or turn on <b>Lock-screen audio guide</b> which plays the whole run as one audio track with beeps (works on most phones; on some iPhones audio may still pause). The free NHS Couch to 5K app is a good companion if you want voice coaching with the screen off.</li>
<li><b>Vibration</b> works on Android but not on iPhone (Apple does not allow it in web apps).</li>
<li><b>Storage</b>: data stays on this phone only. Install to your home screen (iPhone can clear data for websites not used for weeks unless installed) and use <b>Back up</b> weekly – save the file to your personal OneDrive, iCloud or email it to yourself.</li>
<li><b>Health</b>: this app gives general fitness guidance, not medical advice.</li></ul>`);

  const REFS = [
    'NHS Better Health. Couch to 5K running plan. nhs.uk/better-health/get-active/get-running-with-couch-to-5k/couch-to-5k-running-plan (accessed 31 Dec 2026).',
    'NHS Better Health. Get running with Couch to 5K. nhs.uk/better-health/get-active/get-running-with-couch-to-5k (accessed 31 Dec 2026).',
    'NHS. Physical activity guidelines for adults aged 19 to 64. nhs.uk/live-well/exercise/physical-activity-guidelines-for-adults-aged-19-to-64 (reviewed May 2024).',
    'UK Chief Medical Officers. UK Chief Medical Officers’ physical activity guidelines (2019; evidence updated July 2026). GOV.UK.',
    'NHS. The Eatwell Guide. nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/the-eatwell-guide.',
    'NHS. Water, drinks and hydration. nhs.uk/live-well/eat-well/food-guidelines-and-food-labels/water-drinks-nutrition.',
    'NHS inform (Public Health Scotland). Tips for losing weight safely (updated Oct 2026).',
    'NICE. Overweight and obesity management (NG246), 2025, incl. waist-to-height ratio recommendations; NICE news 8 Apr 2022.',
    'UK Chief Medical Officers. Low risk drinking guidelines (2016).',
    'SACN. Carbohydrates and Health (2015).',
    'Currier BS, et al. ACSM Position Stand: Resistance training prescription for muscle function, hypertrophy, and physical performance in healthy adults: an overview of reviews. Med Sci Sports Exerc. 2026;58(4):851-872.',
    'American College of Sports Medicine. Progression models in resistance training for healthy adults. Med Sci Sports Exerc. 2009;41(3):687-708.',
    'Garber CE, et al. Quantity and quality of exercise for developing and maintaining cardiorespiratory, musculoskeletal, and neuromotor fitness in apparently healthy adults. Med Sci Sports Exerc. 2011;43(7):1334-1359.',
    'Riebe D, et al. Updating ACSM’s recommendations for exercise preparticipation health screening. Med Sci Sports Exerc. 2015;47(11):2473-2479.',
    'Donnelly JE, et al. Appropriate physical activity intervention strategies for weight loss and prevention of weight regain for adults. Med Sci Sports Exerc. 2009;41(2):459-471.',
    'Haff GG, Triplett NT (eds). NSCA – Essentials of Strength Training and Conditioning, 4th ed. Human Kinetics; 2016.',
    'Warburton DER, et al. The Physical Activity Readiness Questionnaire for Everyone (PAR-Q+) and ePARmed-X+. Health Fit J Can. 2011;4(2):3-23.',
    'Schoenfeld BJ, Ogborn D, Krieger JW. Dose-response relationship between weekly resistance training volume and increases in muscle mass. J Sports Sci. 2017;35(11):1073-1082.',
    'Schoenfeld BJ, Ogborn D, Krieger JW. Effects of resistance training frequency on measures of muscle hypertrophy. Sports Med. 2016;46(11):1689-1697.',
    'Schoenfeld BJ, Grgic J, Ogborn D, Krieger JW. Strength and hypertrophy adaptations between low- vs. high-load resistance training. J Strength Cond Res. 2017;31(12):3508-3523.',
    'Grgic J, Schoenfeld BJ, Orazem J, Sabol F. Effects of resistance training performed to repetition failure or non-failure on muscular strength and hypertrophy. J Sport Health Sci. 2022;11(2):202-211.',
    'Refalo MC, et al. Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy. Sports Med. 2023;53(3):649-665.',
    'Helms ER, et al. Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training. Strength Cond J. 2016;38(4):42-49.',
    'Zourdos MC, et al. Novel resistance training-specific rating of perceived exertion scale measuring repetitions in reserve. J Strength Cond Res. 2016;30(1):267-275.',
    'Kikuchi N, Nakazato K. Low-load bench press and push-up induce similar muscle hypertrophy and strength gain. J Exerc Sci Fit. 2017;15(1):37-42.',
    'Calatayud J, et al. Bench press and push-up at comparable levels of muscle activity results in similar strength gains. J Strength Cond Res. 2015;29(1):246-253.',
    'Plotkin D, et al. Progressive overload without progressing load? The effects of load or repetition progression on muscular adaptations. PeerJ. 2022;10:e14142.',
    'Kraemer WJ, Ratamess NA. Fundamentals of resistance training: progression and exercise prescription. Med Sci Sports Exerc. 2004;36(4):674-688.',
    'Lauersen JB, Bertelsen DM, Andersen LB. The effectiveness of exercise interventions to prevent sports injuries. Br J Sports Med. 2014;48(11):871-877.',
    'Wilson JM, et al. Concurrent training: a meta-analysis examining interference of aerobic and resistance exercises. J Strength Cond Res. 2012;26(8):2293-2307.',
    'Schumann M, et al. Compatibility of concurrent aerobic and strength training for skeletal muscle size and function: an updated systematic review and meta-analysis. Sports Med. 2022;52(3):601-612.',
    'Murlasits Z, Kneffel Z, Thalib L. The physiological effects of concurrent strength and endurance training sequence. J Sports Sci. 2018;36(11):1212-1219.',
    'Videbæk S, et al. Incidence of running-related injuries per 1000 h of running in different types of runners. Sports Med. 2015;45(7):1017-1026.',
    'Nielsen RO, et al. Excessive progression in weekly running distance and risk of running-related injuries. J Orthop Sports Phys Ther. 2014;44(10):739-747.',
    'Buist I, et al. No effect of a graded training program on the number of running-related injuries in novice runners. Am J Sports Med. 2008;36(1):33-39.',
    'Nigg BM, et al. Running shoes and running injuries: mythbusting and a proposal for two new paradigms. Br J Sports Med. 2015;49(20):1290-1294.',
    'Heiderscheit BC, et al. Effects of step rate manipulation on joint mechanics during running. Med Sci Sports Exerc. 2011;43(2):296-302.',
    'Foster C, et al. The talk test as a marker of exercise training intensity. J Cardiopulm Rehabil Prev. 2008;28(1):24-30.',
    'Silbernagel KG, et al. Continued sports activity, using a pain-monitoring model, during rehabilitation in patients with Achilles tendinopathy. Am J Sports Med. 2007;35(6):897-906.',
    'Borg GA. Psychophysical bases of perceived exertion. Med Sci Sports Exerc. 1982;14(5):377-381.',
    'Morton RW, et al. A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength. Br J Sports Med. 2018;52(6):376-384.',
    'Jäger R, et al. International Society of Sports Nutrition position stand: protein and exercise. J Int Soc Sports Nutr. 2017;14:20.',
    'Longland TM, et al. Higher compared with lower dietary protein during an energy deficit combined with intense exercise promotes greater lean mass gain and fat mass loss. Am J Clin Nutr. 2016;103(3):738-746.',
    'Barakat C, et al. Body recomposition: can trained individuals build muscle and lose fat at the same time? Strength Cond J. 2020;42(5):7-21.',
    'Garthe I, et al. Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes. Int J Sport Nutr Exerc Metab. 2011;21(2):97-104.',
    'Mifflin MD, et al. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.',
    'Aragon AA, Schoenfeld BJ. Nutrient timing revisited: is there a post-exercise anabolic window? J Int Soc Sports Nutr. 2013;10:5.',
    'Kreitzman SN, Coxon AY, Szaz KF. Glycogen storage: illusions of easy weight loss, excessive weight regain, and distortions in estimates of body composition. Am J Clin Nutr. 1992;56(1 Suppl):292S-293S.',
    'Fullagar HH, et al. Sleep and athletic performance. Sports Med. 2015;45(2):161-186.',
    'Watson NF, et al. Recommended amount of sleep for a healthy adult: a joint consensus statement of the AASM and SRS. Sleep. 2015;38(6):843-844.',
    'Cheung K, Hume P, Maxwell L. Delayed onset muscle soreness: treatment strategies and performance factors. Sports Med. 2003;33(2):145-164.',
    'Dupuy O, et al. An evidence-based approach for choosing post-exercise recovery techniques to reduce markers of muscle damage, soreness, fatigue, and inflammation. Front Physiol. 2018;9:403.',
    'Fradkin AJ, Zazryn TR, Smoliga JM. Effects of warming-up on physical performance: a systematic review with meta-analysis. J Strength Cond Res. 2010;24(1):140-148.',
    'MyHealth London (NHS). What can I do to lose weight? myhealthlondon.nhs.uk (safe rate 0.5–1 kg a week; about 600 kcal a day less than needed).'
  ];
  add('refs', 'References', '📚', 'App', `<p>Recommendations marked ${ev} or ${uk} come from the sources below; items marked ${est} are estimates for planning, not guarantees.</p><ol class="refs">${REFS.map((r) => '<li>' + r + '</li>').join('')}</ol>`);

  root.GUIDES = G; root.REFERENCES = REFS;
  if (typeof module !== 'undefined' && module.exports) module.exports = { GUIDES: G, REFERENCES: REFS };
})(typeof window !== 'undefined' ? window : globalThis);
