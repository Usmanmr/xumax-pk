// The two core apps: one landing page each. Facts come from the MaxCampusManager specification and the MaxHospitalManager
// feature list; both are in development, so nothing here may claim to be live.
module.exports = ({ by, pv, ico, cart, arrow, st, mods, wa }) => {
  const list = (a, c = 'ticks') => `<ul class="${c}">${a.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  const groups = (g) => `<div class="fx">${g.map(([t, s, r]) => `<section><div><h3>${t}</h3><p>${s}</p></div><dl>${r.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>`).join('')}</div>`;
  const hero = (k, core, h1, lead, alt, proof) => `<section class="hero ${core}" data-hero>
<div class="stage"><img class="poster" src="/img/hero-${core}.webp" width="1400" height="1148" alt="${alt}" fetchpriority="high"><canvas id="world" aria-hidden="true"></canvas><div class="pins" aria-hidden="true"></div></div>
<div class="wrap hero-t"><p class="who-am">${cart(by[k], 'sm')}<span><b>${by[k].name}</b>${st(by[k])}</span></p>
<h1>${h1}</h1><p class="lead">${lead}</p>
<p class="cta"><a class="btn lg" data-demo-link href="${wa(`Hi xuMax, I would like a demo of ${by[k].name}.`)}" target="_blank" rel="noopener">Book a demo on WhatsApp ${arrow}</a></p><p class="proof">${proof}</p></div>
<div class="wrap dockw"><div class="dock" role="group" aria-label="Modules to add"><p class="dock-t"><b>Add a module</b>They plug straight into ${by[k].code}.</p>
${mods.map(([m]) => `<button type="button" class="plug" data-mod="${m}" aria-pressed="false" style="${pv(by[m])}"><span class="sock">${ico(m)}</span><span><b>${by[m].role}</b><small>${by[m].code}</small></span><em></em></button>`).join('\n')}
</div></div></section>`;
  const modules = (k, i, intro) => `<section class="sec tint" id="modules"><div class="wrap"><div class="sh"><h2>Modules that plug straight in</h2><p>${intro}</p></div>
<div class="plugs">${mods.map((m) => `<article style="${pv(by[m[0]])}">${cart(by[m[0]], 'md')}<h3><a href="/products/${m[0]}/">${by[m[0]].name}</a></h3><p>${m[i]}</p><p class="state">${{ mvm: 'Built, and runs on its own today.', mwm: 'Live, and runs on its own today.', mrm: 'Planned. Help us shape it.' }[m[0]]}</p><button type="button" class="add" data-mod="${m[0]}" aria-pressed="false"><span class="on">Added to your request</span><span class="off">Add to my request</span></button></article>`).join('')}</div></div></section>`;

  /* ------------------------------------------------------------ MaxCampusManager */
  const mcm = {
    title: 'MaxCampusManager: campus management for colleges and universities | xuMax.pk',
    desc: 'MaxCampusManager keeps students, sections, groups, ward rotations and attendance for every campus on one record, with a warning before a student falls below 75%.',
    faq: [
      ['Is MaxCampusManager ready to use?', 'It is in development, with a medical college, a nursing college and a university in Faisalabad. In a demo we show it on your own classes and tell you plainly what works today.'],
      ['Can each college keep its data separate?', 'Yes. Every campus has its own students, staff, terms and rules. Only your group’s head office can see across all of them.'],
      ['Can we bring our existing student lists?', 'Yes. Students and staff import from Excel, and possible duplicates are shown to you before anything is saved.'],
      ['What if the internet goes down during a class?', 'Attendance is designed to be marked offline on the phone and sent when the connection returns.'],
      ['Can attendance be changed after a class?', 'A teacher can edit it until it locks, 24 hours after the class unless you choose another window. After that a change needs a reason and an approval, and both stay on record.'],
      ['What about fees, exams and a student portal?', 'They come after the core. First the timetable, student portal, leave and message alerts, then exams and fees.']
    ],
    body: (demo) => `<div class="core-p" data-core="campus" style="${pv(by.mcm)}">
${hero('mcm', 'campus', 'Every student, class and campus on one record', 'MaxCampusManager admits your students, runs their sections, groups and ward rotations, and takes attendance from the teacher’s phone.', 'A model college on a board, with three sockets for modules and MaxBot the robot beside it', 'Being built with a medical college, a nursing college and a university in Faisalabad.')}

<section class="sec" id="attendance"><div class="wrap"><div class="sh"><h2>Hear about a student at 80%, while 75% is still safe</h2><p>The teacher starts with everyone present and taps the exceptions. Try it. These are sample students, and the percentages are worked out as you go.</p></div>
${demo.attendance}
<div class="facts"><div><h3>Made for one hand</h3><p>Our design target is a class of 150 marked on a phone in under a minute, with or without a signal.</p></div><div><h3>Every kind of class</h3><p>Lectures, tutorials, labs, small groups, skills lab and ward rotations, counted by sessions or by contact hours.</p></div><div><h3>Nothing changes quietly</h3><p>Attendance locks after 24 hours. Later changes need a reason and an approval.</p></div></div>
</div></section>

<section class="sec tint" id="admission"><div class="wrap duet"><div class="sh"><h2>Admit a student once, with the file complete</h2><p>Each admission moves through four stages. Nobody gets a roll number while a document is missing, and a number is never used twice.</p>${list(['Admission, guardian and previous education on one form', 'Original seen, verified by whom, and on what date', 'Possible duplicates caught before saving', 'Excel import for the batches you already have'])}</div>
${demo.admission}</div></section>

<section class="sec" id="groups"><div class="wrap"><div class="sh"><h2>Three groups in three labs at nine, and no clash</h2><p>First year splits into groups that study different subjects at the same hour, then rotate. Move a group and the planner checks the teacher and the room.</p></div>
${demo.groups}
<div class="rot"><div><h3>The same for the wards</h3><p>Clinical groups rotate through hospital departments. Each posting has a supervisor, a ward and its own attendance, so a short one can be repeated.</p></div>
<table><caption class="sr">Sample ward rotation board for fourth year</caption><thead><tr><th scope="col">Year 4</th><th scope="col">Weeks 1 to 4</th><th scope="col">Weeks 5 to 8</th><th scope="col">Weeks 9 to 12</th><th scope="col">Weeks 13 to 16</th></tr></thead><tbody>${['A', 'B', 'C', 'D'].map((g, i) => `<tr><th scope="row">Group ${g}</th>${[0, 1, 2, 3].map((w) => { const d = (i + w) % 4; return `<td class="r${d}">${['Medicine', 'Surgery', 'Gynaecology', 'Paediatrics'][d]}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
</div></section>

<section class="sec night-s" id="campuses"><div class="wrap"><div class="sh"><h2>Three colleges, three sets of rules, one head office</h2><p>A medical college runs in years and a university in semesters. Each campus keeps its own structure and its own data.</p></div>
${demo.campuses}</div></section>

<section class="sec" id="report"><div class="wrap duet flip-d"><div class="sh"><h2>The day’s report writes itself</h2><p>This one has been filling in while you used the page. Every report opens on screen and goes out as PDF or Excel.</p>${list(['Daily campus summary', 'Section register', 'Student attendance card', 'Shortage list', 'Teacher activity and unmarked classes', 'Correction log', 'Rotation completion', 'Group overview for head office'], 'ticks two-c')}</div>
${demo.report}</div></section>

<section class="sec tint" id="everything"><div class="wrap"><div class="sh"><h2>Everything in the core</h2><p>This is what MaxCampusManager covers by itself, before any module is added.</p></div>
${groups([
      ['People', 'Student and staff records that start complete.', [['Student file', 'Personal details, guardians, previous education, documents and photo.'], ['Staff register', 'Teaching, clinical, support, technical and administrative staff, with designations.'], ['PMDC expiry', 'A warning 60 days before a doctor’s registration runs out.'], ['Departments and heads', 'Who leads each department now, and who did before.']]],
      ['Teaching', 'Built around how your programmes are organised.', [['Programmes and batches', 'Annual years or semesters, promoted together at the end of the session.'], ['Sections', 'Split a batch by roll number, alphabet or equal size in one step.'], ['Blocks and modules', 'Each class is tagged with the curriculum block running on that date.'], ['Calendar', 'Holidays and exam blocks for every campus.']]],
      ['Attendance', 'From the lecture hall to the ward.', [['Five marks', 'Present, absent, late, excused and medical, counted by your rules.'], ['Two warnings', 'At risk from 80%, shortage below 75%. You set both.'], ['Corrections', 'Asked for by the teacher, approved by the head, kept in the log.'], ['Every level', 'Percentages by class, course, module, block, rotation and year.']]],
      ['Control', 'Management sees it all, and so does the record.', [['Separate campuses', 'Add a new campus in settings, without new software.'], ['Audit log', 'Who changed what, and when, searchable.'], ['Nothing is lost', 'Accounts are switched off, never deleted.'], ['Setup checklist', 'Shows sections without teachers and students without a section.']]]
    ])}</div></section>

<section class="sec" id="roles"><div class="wrap two"><h2>Everyone opens the screen they need</h2><dl class="roles">
<div><dt>Teacher</dt><dd>Today’s classes, take attendance, ask for a correction.</dd></div><div><dt>Clinical supervisor</dt><dd>This week’s rotation groups and their ward attendance.</dd></div><div><dt>Head of department</dt><dd>Staff, classes and rotations in the department, and corrections to approve.</dd></div><div><dt>Campus admin</dt><dd>Admissions, sections, groups, calendar, settings and reports.</dd></div><div><dt>Principal</dt><dd>The whole campus, to read and not to edit.</dd></div><div><dt>Head office</dt><dd>Every campus side by side.</dd></div></dl></div></section>

${modules('mcm', 1, 'MaxCampusManager is complete without them. Each module is made to use the same students, staff and sign in, and joining them up is our next step.')}`
  };

  /* ------------------------------------------------------------ MaxHospitalManager */
  const mhm = {
    title: 'MaxHospitalManager: hospital management from OPD to discharge | xuMax.pk',
    desc: 'MaxHospitalManager follows every patient from reception to discharge: OPD tokens, admissions, a live bed board, theatre bookings, pharmacy stock and automatic reports.',
    faq: [
      ['Is MaxHospitalManager ready to use?', 'It is in development with a hospital in Faisalabad. Message us and we will walk you through it with your own departments and forms, and tell you plainly what works today.'],
      ['Do we have to change how our hospital works?', 'No. It is set up around your registration flow, your ward names and your report formats.'],
      ['Can it replace our paper registers?', 'That is the aim. Registration, admissions, bed status and stock move to screens your staff can use in seconds.'],
      ['Can we run more than one site?', 'Tell us how your sites share patients, staff and stores, and we will plan it with you in the demo.'],
      ['Will it send messages to patients?', 'WhatsApp and SMS are planned where they help, such as telling a patient the token is close.'],
      ['We also run a medical or nursing college.', 'MaxCampusManager is the separate system for that. Groups that run both can have the two planned together.']
    ],
    body: (demo) => `<div class="core-p" data-core="hospital" style="${pv(by.mhm)}">
${hero('mhm', 'hospital', 'See the whole hospital without calling the ward', 'MaxHospitalManager follows each patient from reception to discharge, and keeps beds, theatre lists and pharmacy stock up to date as it happens.', 'A model hospital at night on a board, with three sockets for modules and MaxBot the robot beside it', 'Being built from real hospital operations in Faisalabad.')}

<section class="sec" id="opd"><div class="wrap"><div class="sh"><h2>Register once, then the token does the work</h2><p>Reception takes the details one time and picks the doctor’s room. Give a token, call the next patient, and admit someone if they need a bed.</p></div>
${demo.opd}</div></section>

<section class="sec tint" id="beds"><div class="wrap"><div class="sh"><h2>Every bed, live, on every ward</h2><p>Patients you admitted in the OPD are waiting here. Tap an occupied bed to discharge, tap again when it is clean, and the next patient can have it.</p></div>
${demo.ward}
<div class="facts"><div><h3>Admission</h3><p>The ward gets the patient’s record, not a slip of paper.</p></div><div><h3>Transfer</h3><p>Moving between wards takes the history along and frees the old bed.</p></div><div><h3>Discharge</h3><p>Housekeeping is told at once, and reception sees the bed when it is clean.</p></div></div>
</div></section>

<section class="sec night-s" id="theatre"><div class="wrap"><div class="sh"><h2>Book a theatre case, and the store knows what it will use</h2><p>Choose an operation, then tap a free hour. The clash check and the stock count happen together.</p></div>
${demo.theatre}</div></section>

<section class="sec" id="report"><div class="wrap duet flip-d"><div class="sh"><h2>No more month end in Excel</h2><p>This sample report changed with every patient, bed and case you handled above. Yours would arrive by itself, daily, weekly and monthly.</p>${list(['OPD patients by doctor and department', 'Admissions, transfers and discharges', 'Occupancy by ward and floor', 'Theatre cases and what they used', 'Pharmacy and store stock'])}</div>
${demo.report}</div></section>

<section class="sec tint" id="replaces"><div class="wrap two"><h2>What comes off the wall</h2><dl class="swap">
<div><dt>A register at reception, one on each ward, one in the pharmacy</dt><dd>One patient record they all open</dd></div><div><dt>Ringing round the floors for a free bed</dt><dd>A board that shows occupied, free and being cleaned</dd></div><div><dt>A theatre list on a whiteboard that changes every hour</dt><dd>Bookings with the equipment and consumables attached</dd></div><div><dt>Finding out stock has finished when someone needs it</dt><dd>A warning when it reaches the level you set</dd></div><div><dt>Month end reports built by hand</dt><dd>Reports that are already there</dd></div></dl></div></section>

<section class="sec" id="everything"><div class="wrap"><div class="sh"><h2>Everything in the core</h2><p>This is what MaxHospitalManager covers by itself, before any module is added.</p></div>
${groups([
      ['Front desk and OPD', 'The patient’s first five minutes.', [['Registration', 'Details taken once and used everywhere after that.'], ['Doctor’s room', 'Each patient is sent to the right room with a token.'], ['Token queue', 'Who is inside, who is next and who is waiting, for every room.'], ['OPD notes', 'Saved to the patient, ready for the next visit.']]],
      ['Wards', 'From admission to an empty, clean bed.', [['Admission', 'Straight from the OPD or the front desk.'], ['Bed board', 'Every ward, room and bed on every floor.'], ['Transfers', 'Between wards, with the history attached.'], ['Discharge and cleaning', 'A bed is free only after it has been cleaned.']]],
      ['Theatre and stores', 'Planned together, because they run out together.', [['OT schedule', 'Every theatre and every hour, with clashes refused.'], ['Equipment and consumables', 'Listed with the booking.'], ['Pharmacy stock', 'Levels for every medicine, with a low stock warning.'], ['General store', 'The same count for everything that is not a medicine.']]],
      ['Management', 'The numbers, without asking for them.', [['Automatic reports', 'OPD, IPD, occupancy and stock: daily, weekly, monthly.'], ['Live totals', 'Occupancy now, not last night.'], ['Messages', 'WhatsApp and SMS to patients and staff where they help.'], ['Your formats', 'Set up around the forms and reports you already use.']]]
    ])}</div></section>

${modules('mhm', 2, 'MaxHospitalManager is complete without them. Each module is made to use the same staff list, wards and sign in, and joining them up is our next step.')}`
  };
  return { mcm, mhm };
};
